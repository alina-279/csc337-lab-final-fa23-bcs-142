import { pool, withTx } from '../db.js';
import { HttpError } from '../middleware/error.js';
import * as cache from '../cache.js';
import { emitAvailabilityChanged, emitLoanStatusChanged } from '../events.js';

const SELECT_LOAN = `
  SELECT id,
         equipment_id      AS "equipmentId",
         student_id        AS "studentId",
         quantity,
         start_time        AS "startTime",
         end_time          AS "endTime",
         status,
         requested_at      AS "requestedAt",
         confirmed_at      AS "confirmedAt",
         confirmed_by      AS "confirmedBy",
         completed_at      AS "completedAt",
         actual_return_at  AS "actualReturnAt",
         cancelled_at      AS "cancelledAt",
         cancelled_by      AS "cancelledBy",
         notes
    FROM loans
`;

// ---------- reads ----------
export async function getLoan(id) {
  const { rows } = await pool.query(`${SELECT_LOAN} WHERE id = $1`, [id]);
  return rows[0] ?? null;
}

export async function listMine(studentId, query) {
  return listLoans({ ...query, studentId });
}

export async function listLoans(query) {
  const page  = Math.max(1, Number(query.page)  || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const offset = (page - 1) * limit;

  const where = [];
  const params = [];
  if (query.status)      { params.push(query.status);      where.push(`status = $${params.length}`); }
  if (query.studentId)   { params.push(query.studentId);   where.push(`student_id = $${params.length}`); }
  if (query.equipmentId) { params.push(query.equipmentId); where.push(`equipment_id = $${params.length}`); }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const totalRes = await pool.query(`SELECT COUNT(*)::int AS c FROM loans ${whereSql}`, params);
  const rowsRes  = await pool.query(
    `${SELECT_LOAN} ${whereSql} ORDER BY requested_at DESC LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  return { items: rowsRes.rows, page, limit, total: totalRes.rows[0].c };
}

// ---------- create (student) ----------
// Returns the new loan with status = pending; throws 409 if capacity rule fails.
export async function createLoan(studentId, body) {
  const loan = await withTx(async (client) => {
    // Lock the equipment row — serialises concurrent requests for the same equipment
    const eq = await client.query(
      `SELECT id, total_quantity FROM lab_equipment WHERE id = $1 FOR UPDATE`,
      [body.equipmentId]
    );
    if (!eq.rowCount) throw new HttpError(404, 'equipment_not_found');
    const total = eq.rows[0].total_quantity;

    // Reserved units in overlapping window (excluding cancelled/completed)
    const overlap = await client.query(
      `SELECT COALESCE(SUM(quantity), 0)::int AS reserved
         FROM loans
        WHERE equipment_id = $1
          AND status IN ('pending','confirmed')
          AND tstzrange(start_time, end_time, '[)')
           && tstzrange($2::timestamptz, $3::timestamptz, '[)')`,
      [body.equipmentId, body.startTime, body.endTime]
    );
    const free = total - overlap.rows[0].reserved;
    if (free < body.quantity) {
      throw new HttpError(409, {
        error: 'not_enough_units_left',
        equipmentId: body.equipmentId,
        requested: body.quantity,
        availableInWindow: Math.max(0, free),
      });
    }

    const ins = await client.query(
      `INSERT INTO loans (equipment_id, student_id, quantity, start_time, end_time, notes, status)
       VALUES ($1,$2,$3,$4,$5,$6,'pending')
       RETURNING *`,
      [body.equipmentId, studentId, body.quantity, body.startTime, body.endTime, body.notes ?? null]
    );
    return ins.rows[0];
  });

  // outside the transaction: cache bust + events
  await cache.invalidateEquipment(loan.equipment_id);
  emitLoanStatusChanged(loan, null, 'pending');
  await emitAvailabilityFor(loan.equipment_id, 'loan_pending');
  return mapLoan(loan);
}

// ---------- transitions ----------
export async function cancelLoan(id, actor) {
  const loan = await withTx(async (client) => {
    const cur = await lockLoan(client, id);
    if (!cur) throw new HttpError(404, 'not_found');
    if (cur.status === 'completed' || cur.status === 'cancelled') {
      throw new HttpError(409, { error: 'invalid_transition', from: cur.status, to: 'cancelled' });
    }
    const upd = await client.query(
      `UPDATE loans SET status='cancelled', cancelled_at=now(), cancelled_by=$2
        WHERE id=$1 RETURNING *`,
      [id, actor.id]
    );
    return { from: cur.status, row: upd.rows[0] };
  });
  await cache.invalidateEquipment(loan.row.equipment_id);
  emitLoanStatusChanged(loan.row, loan.from, 'cancelled');
  await emitAvailabilityFor(loan.row.equipment_id, 'loan_cancelled');
  return mapLoan(loan.row);
}

export async function confirmLoan(id, staff) {
  const loan = await withTx(async (client) => {
    const cur = await lockLoan(client, id);
    if (!cur) throw new HttpError(404, 'not_found');
    if (cur.status !== 'pending') {
      throw new HttpError(409, { error: 'invalid_transition', from: cur.status, to: 'confirmed' });
    }

    // Re-check capacity at confirm time — excluding this loan itself
    const eq = await client.query(
      `SELECT total_quantity FROM lab_equipment WHERE id = $1 FOR UPDATE`,
      [cur.equipment_id]
    );
    const total = eq.rows[0].total_quantity;

    const overlap = await client.query(
      `SELECT COALESCE(SUM(quantity), 0)::int AS reserved
         FROM loans
        WHERE equipment_id = $1
          AND status IN ('pending','confirmed')
          AND id <> $2
          AND tstzrange(start_time, end_time, '[)')
           && tstzrange($3::timestamptz, $4::timestamptz, '[)')`,
      [cur.equipment_id, id, cur.start_time, cur.end_time]
    );
    const free = total - overlap.rows[0].reserved;
    if (free < cur.quantity) {
      throw new HttpError(409, {
        error: 'not_enough_units_left',
        equipmentId: cur.equipment_id,
        requested: cur.quantity,
        availableInWindow: Math.max(0, free),
      });
    }

    const upd = await client.query(
      `UPDATE loans SET status='confirmed', confirmed_at=now(), confirmed_by=$2
        WHERE id=$1 RETURNING *`,
      [id, staff.id]
    );
    return { from: cur.status, row: upd.rows[0] };
  });
  await cache.invalidateEquipment(loan.row.equipment_id);
  emitLoanStatusChanged(loan.row, loan.from, 'confirmed');
  await emitAvailabilityFor(loan.row.equipment_id, 'loan_confirmed');
  return mapLoan(loan.row);
}

export async function completeLoan(id, actor, body) {
  const loan = await withTx(async (client) => {
    const cur = await lockLoan(client, id);
    if (!cur) throw new HttpError(404, 'not_found');
    if (cur.status !== 'confirmed') {
      throw new HttpError(409, { error: 'invalid_transition', from: cur.status, to: 'completed' });
    }
    const upd = await client.query(
      `UPDATE loans
          SET status='completed', completed_at=now(), actual_return_at=COALESCE($2, now())
        WHERE id=$1 RETURNING *`,
      [id, body?.actualReturnAt ?? null]
    );
    return { from: cur.status, row: upd.rows[0] };
  });
  await cache.invalidateEquipment(loan.row.equipment_id);
  emitLoanStatusChanged(loan.row, loan.from, 'completed');
  await emitAvailabilityFor(loan.row.equipment_id, 'loan_completed');
  return mapLoan(loan.row);
}

// ---------- helpers ----------
async function lockLoan(client, id) {
  const r = await client.query(`SELECT * FROM loans WHERE id = $1 FOR UPDATE`, [id]);
  return r.rows[0] ?? null;
}

async function emitAvailabilityFor(equipmentId, reason) {
  const { rows } = await pool.query(
    `SELECT e.total_quantity AS "totalQuantity", v.available_now AS "availableNow"
       FROM lab_equipment e
       JOIN v_equipment_availability v ON v.equipment_id = e.id
      WHERE e.id = $1`,
    [equipmentId]
  );
  if (!rows[0]) return;
  emitAvailabilityChanged(equipmentId, { ...rows[0], reason });
}

function mapLoan(row) {
  return {
    id: row.id,
    equipmentId: row.equipment_id,
    studentId: row.student_id,
    quantity: row.quantity,
    startTime: row.start_time,
    endTime: row.end_time,
    status: row.status,
    requestedAt: row.requested_at,
    confirmedAt: row.confirmed_at,
    confirmedBy: row.confirmed_by,
    completedAt: row.completed_at,
    actualReturnAt: row.actual_return_at,
    cancelledAt: row.cancelled_at,
    cancelledBy: row.cancelled_by,
    notes: row.notes,
  };
}
