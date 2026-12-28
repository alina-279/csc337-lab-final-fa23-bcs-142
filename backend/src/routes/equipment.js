import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import * as svc from '../services/equipment.service.js';
import * as loans from '../services/loan.service.js';

export const equipment = Router();

const Create = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  description: z.string().optional(),
  totalQuantity: z.number().int().positive(),
  location: z.string().optional(),
  imageUrl: z.string().url().optional(),
});
const Update = Create.partial();

// Any authenticated role may read
equipment.get('/', requireAuth, async (req, res, next) => {
  try { res.json(await svc.listEquipment(req.query)); }
  catch (err) { next(err); }
});

equipment.get('/:id', requireAuth, async (req, res, next) => {
  try { res.json(await svc.getEquipment(req.params.id)); }
  catch (err) { next(err); }
});

// Staff/admin: full CRUD
equipment.post('/', requireAuth, requireRole('staff', 'admin'), async (req, res, next) => {
  try {
    const body = Create.parse(req.body);
    const created = await svc.createEquipment(body, req.user.id);
    res.status(201).json(created);
  } catch (err) { next(err); }
});

equipment.put('/:id', requireAuth, requireRole('staff', 'admin'), async (req, res, next) => {
  try {
    const body = Update.parse(req.body);
    res.json(await svc.updateEquipment(req.params.id, body));
  } catch (err) { next(err); }
});

equipment.delete('/:id', requireAuth, requireRole('staff', 'admin'), async (req, res, next) => {
  try {
    await svc.deleteEquipment(req.params.id);
    res.status(204).end();
  } catch (err) { next(err); }
});

// Nested staff-only read: loans for one equipment (rule 3)
equipment.get('/:id/loans', requireAuth, requireRole('staff', 'admin'), async (req, res, next) => {
  try { res.json(await loans.listLoans({ ...req.query, equipmentId: req.params.id })); }
  catch (err) { next(err); }
});
