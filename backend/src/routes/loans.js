import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { requireRole, requireOwnerOrStaff, isStaff } from '../middleware/rbac.js';
import * as svc from '../services/loan.service.js';
import { HttpError } from '../middleware/error.js';

export const loans = Router();

const CreateLoan = z.object({
  equipmentId: z.string().uuid(),
  quantity:    z.number().int().positive(),
  startTime:   z.string().datetime(),
  endTime:     z.string().datetime(),
  notes:       z.string().max(2000).optional(),
}).refine((b) => new Date(b.endTime) > new Date(b.startTime), {
  path: ['endTime'],
  message: 'endTime must be after startTime',
});

const Complete = z.object({
  actualReturnAt: z.string().datetime().optional(),
}).optional();

// Student's own loans
loans.get('/mine', requireAuth, async (req, res, next) => {
  try { res.json(await svc.listMine(req.user.id, req.query)); }
  catch (err) { next(err); }
});

// Staff/admin: list all loans (rule 3)
loans.get('/', requireAuth, requireRole('staff', 'admin'), async (req, res, next) => {
  try { res.json(await svc.listLoans(req.query)); }
  catch (err) { next(err); }
});

// Create (student, or anyone treated as caller)
loans.post('/', requireAuth, async (req, res, next) => {
  try {
    const body = CreateLoan.parse(req.body);
    const created = await svc.createLoan(req.user.id, body);
    res.status(201).json(created);
  } catch (err) { next(err); }
});

// Get one — owner or staff
const ownerFromParam = async (req) => {
  const loan = await svc.getLoan(req.params.id);
  return loan ? loan.studentId : null;
};

loans.get('/:id', requireAuth, requireOwnerOrStaff(ownerFromParam), async (req, res, next) => {
  try {
    const loan = await svc.getLoan(req.params.id);
    if (!loan) throw new HttpError(404, 'not_found');
    res.json(loan);
  } catch (err) { next(err); }
});

// Cancel — owner or staff
loans.patch('/:id/cancel', requireAuth, requireOwnerOrStaff(ownerFromParam), async (req, res, next) => {
  try { res.json(await svc.cancelLoan(req.params.id, req.user)); }
  catch (err) { next(err); }
});

// Confirm — staff/admin only
loans.patch('/:id/confirm', requireAuth, requireRole('staff', 'admin'), async (req, res, next) => {
  try { res.json(await svc.confirmLoan(req.params.id, req.user)); }
  catch (err) { next(err); }
});

// Complete — staff/admin only
loans.patch('/:id/complete', requireAuth, requireRole('staff', 'admin'), async (req, res, next) => {
  try {
    const body = Complete.parse(req.body);
    res.json(await svc.completeLoan(req.params.id, req.user, body));
  } catch (err) { next(err); }
});
