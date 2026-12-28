import { pool } from '../db.js';
import { HttpError } from '../middleware/error.js';
import * as cache from '../cache.js';

const SELECT_EQ = `
  SELECT e.id,
         e.name,
         e.category,
         e.description,
         e.total_quantity   AS "totalQuantity",
         e.location,
         e.image_url        AS "imageUrl",
         e.created_by       AS "createdBy",
         e.created_at       AS "createdAt",
         e.updated_at       AS "updatedAt",
         v.available_now    AS "availableNow"
    FROM lab_equipment e
    LEFT JOIN v_equipment_availability v ON v.equipment_id = e.id
`;

export async function listEquipment(query) {
  // Cache lookup
  const cached = await cache.getList(query);
  if (cached) return { ...cached, cache: 'hit' };

  const page  = Math.max(1, Number(query.page)  || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const offset = (page - 1) * limit;

  const params = [];
  const where = [];
  if (query.category) { params.push(query.category); where.push(`e.category = $${params.length}`); }
  if (query.search)   { params.push(`%${query.search}%`); where.push(`e.name ILIKE $${params.length}`); }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const totalRes = await pool.query(
    `SELECT COUNT(*)::int AS c FROM lab_equipment e ${whereSql}`,
    params
  );

  const rowsRes = await pool.query(
    `${SELECT_EQ} ${whereSql} ORDER BY e.name LIMIT ${limit} OFFSET ${offset}`,
    params
  );

  const payload = { items: rowsRes.rows, page, limit, total: totalRes.rows[0].c };
  await cache.setList(query, payload);
  return { ...payload, cache: 'miss' };
}

export async function getEquipment(id) {
  const cached = await cache.getItem(id);
  if (cached) return { ...cached, cache: 'hit' };

  const { rows } = await pool.query(`${SELECT_EQ} WHERE e.id = $1`, [id]);
  if (!rows[0]) throw new HttpError(404, 'not_found');
  await cache.setItem(id, rows[0]);
  return { ...rows[0], cache: 'miss' };
}

export async function createEquipment(body, userId) {
  const { rows } = await pool.query(
    `INSERT INTO lab_equipment (name, category, description, total_quantity, location, image_url, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING id`,
    [body.name, body.category, body.description ?? null, body.totalQuantity,
     body.location ?? null, body.imageUrl ?? null, userId]
  );
  const id = rows[0].id;
  await cache.invalidateLists();
  return getEquipment(id);
}

export async function updateEquipment(id, body) {
  const fields = [];
  const params = [];
  const push = (col, val) => { if (val !== undefined) { params.push(val); fields.push(`${col} = $${params.length}`); } };

  push('name',           body.name);
  push('category',       body.category);
  push('description',    body.description);
  push('total_quantity', body.totalQuantity);
  push('location',       body.location);
  push('image_url',      body.imageUrl);

  if (!fields.length) return getEquipment(id);

  params.push(id);
  const sql = `UPDATE lab_equipment SET ${fields.join(', ')}, updated_at = now() WHERE id = $${params.length} RETURNING id`;
  const { rowCount } = await pool.query(sql, params);
  if (!rowCount) throw new HttpError(404, 'not_found');

  await cache.invalidateEquipment(id);
  return getEquipment(id);
}

export async function deleteEquipment(id) {
  const active = await pool.query(
    `SELECT 1 FROM loans WHERE equipment_id = $1 AND status IN ('pending','confirmed') LIMIT 1`,
    [id]
  );
  if (active.rowCount) {
    throw new HttpError(409, { error: 'equipment_has_active_loans' });
  }
  const { rowCount } = await pool.query(`DELETE FROM lab_equipment WHERE id = $1`, [id]);
  if (!rowCount) throw new HttpError(404, 'not_found');
  await cache.invalidateEquipment(id);
}
