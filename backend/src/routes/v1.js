// /api/v1: the contract from the lab final paper, on top of the midterm services.
//   resource = lab equipment, booking = loan
import { Router } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { pool } from '../db.js';
import { sign, requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import { HttpError } from '../middleware/error.js';
import * as equipmentSvc from '../services/equipment.service.js';
import * as loanSvc from '../services/loan.service.js';

export const v1 = Router();

const isUuid = (value) => z.string().uuid().safeParse(value).success;
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

// ---------- mapping ----------
const toResource = (e) => ({
  id: e.id,
  name: e.name,
  category: e.category,
  description: e.description,
  location: e.location,
  totalUnits: e.totalQuantity,
  availableUnits: Number(e.availableNow),
});

const toBooking = (l, resourceName, studentName) => ({
  id: l.id,
  resourceId: l.equipmentId,
  resourceName,
  ...(studentName ? { studentName } : {}),
  quantity: l.quantity,
  startTime: l.startTime,
  endTime: l.endTime,
  status: l.status,
  notes: l.notes,
  createdAt: l.requestedAt,
});

const toMeta = ({ page, limit, total }) => ({
  page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)),
});

async function namesById(sql, ids) {
  const { rows } = await pool.query(sql, [[...new Set(ids)]]);
  return new Map(rows.map((r) => [r.id, r.name]));
}
const equipmentNames = (ids) => namesById(`SELECT id, name FROM lab_equipment WHERE id = ANY($1::uuid[])`, ids);
const studentNames   = (ids) => namesById(`SELECT id, full_name AS name FROM users WHERE id = ANY($1::uuid[])`, ids);

// ---------- auth ----------
const LoginBody = z.object({ username: z.string().min(1), password: z.string().min(1) });

v1.post('/auth/login', wrap(async (req, res) => {
  const body = LoginBody.parse(req.body);
  const { rows } = await pool.query(
    `SELECT id, username, full_name, role, password_hash FROM users WHERE username = $1`,
    [body.username]
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(body.password, user.password_hash))) {
    throw new HttpError(401, { error: 'invalid_credentials', message: 'Wrong username or password.' });
  }
  res.json({
    accessToken: sign({ userId: user.id, role: user.role }),
    user: { id: user.id, username: user.username, name: user.full_name, role: user.role },
  });
}));

// ---------- resources (public) ----------
v1.get('/resources', wrap(async (req, res) => {
  const { page, limit, q } = req.query;
  const result = await equipmentSvc.listEquipment({
    page: Math.trunc(Number(page)) || 1,
    limit: Math.trunc(Number(limit)) || 10,
    ...(typeof q === 'string' && q.trim() ? { search: q.trim() } : {}),
  });
  res.json({ data: result.items.map(toResource), meta: toMeta(result) });
}));

const resourceNotFound = () => new HttpError(404, { error: 'not_found', message: 'Equipment not found.' });

v1.get('/resources/:id', wrap(async (req, res) => {
  if (!isUuid(req.params.id)) throw resourceNotFound();
  res.json(toResource(await equipmentSvc.getEquipment(req.params.id)));
}));

// ---------- bookings ----------
const CreateBooking = z.object({
  resourceId: z.string().uuid(),
  quantity:   z.number().int().positive(),
  startTime:  z.string().datetime(),
  endTime:    z.string().datetime(),
  notes:      z.string().max(500).optional(),
}).refine((b) => new Date(b.endTime) > new Date(b.startTime), {
  path: ['endTime'], message: 'The return time must be after the start time.',
}).refine((b) => new Date(b.startTime).getTime() > Date.now() - 60_000, {
  path: ['startTime'], message: 'The start time cannot be in the past.',
});

v1.post('/bookings', requireAuth, requireRole('student'), wrap(async (req, res) => {
  const { resourceId, ...rest } = CreateBooking.parse(req.body);
  const name = (await equipmentNames([resourceId])).get(resourceId);
  if (!name) throw resourceNotFound();
  try {
    const loan = await loanSvc.createLoan(req.user.id, { ...rest, equipmentId: resourceId });
    res.status(201).json(toBooking(loan, name));
  } catch (err) {
    if (err instanceof HttpError && err.body.error === 'not_enough_units_left') {
      const free = err.body.availableInWindow;
      const left = free === 0 ? 'No units are' : free === 1 ? 'Only 1 unit is' : `Only ${free} units are`;
      err.body.message = `Not enough units left. ${left} free for ${name} in that time, and you asked for ${err.body.requested}.`;
    }
    throw err;
  }
}));

v1.get('/bookings/mine', requireAuth, requireRole('student'), wrap(async (req, res) => {
  const { page, limit } = req.query;
  const result = await loanSvc.listMine(req.user.id, { page, limit });
  const names = await equipmentNames(result.items.map((l) => l.equipmentId));
  res.json({ data: result.items.map((l) => toBooking(l, names.get(l.equipmentId))), meta: toMeta(result) });
}));

// Not in the paper's table: the /staff page needs a list to act on.
v1.get('/bookings', requireAuth, requireRole('staff'), wrap(async (req, res) => {
  const { page, limit } = req.query;
  const result = await loanSvc.listLoans({ page, limit });
  const [names, students] = await Promise.all([
    equipmentNames(result.items.map((l) => l.equipmentId)),
    studentNames(result.items.map((l) => l.studentId)),
  ]);
  res.json({
    data: result.items.map((l) => toBooking(l, names.get(l.equipmentId), students.get(l.studentId))),
    meta: toMeta(result),
  });
}));

// Forward only: pending -> confirmed -> completed. Either open state may end in cancelled.
const StatusBody = z.object({ status: z.enum(['confirmed', 'completed', 'cancelled']) });
const transitions = {
  confirmed: loanSvc.confirmLoan,
  completed: loanSvc.completeLoan,
  cancelled: loanSvc.cancelLoan,
};

v1.patch('/bookings/:id/status', requireAuth, requireRole('staff'), wrap(async (req, res) => {
  if (!isUuid(req.params.id)) throw new HttpError(404, { error: 'not_found', message: 'Booking not found.' });
  const { status } = StatusBody.parse(req.body);
  try {
    const loan = await transitions[status](req.params.id, req.user);
    const names = await equipmentNames([loan.equipmentId]);
    res.json(toBooking(loan, names.get(loan.equipmentId)));
  } catch (err) {
    if (err instanceof HttpError && err.body.error === 'invalid_transition') {
      err.body.message = `A ${err.body.from} booking cannot be changed to ${err.body.to}.`;
    }
    throw err;
  }
}));

// ---------- v1 errors: 422 for invalid input, and always a readable message ----------
v1.use((err, _req, _res, next) => {
  if (err instanceof z.ZodError) {
    return next(new HttpError(422, {
      error: 'validation_failed',
      message: err.issues.map((i) => i.message).join(' '),
      issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    }));
  }
  next(err);
});
