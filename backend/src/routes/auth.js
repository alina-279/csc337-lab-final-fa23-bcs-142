import { Router } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { pool } from '../db.js';
import { sign, requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';

export const auth = Router();

const LoginBody = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

auth.post('/login', async (req, res, next) => {
  try {
    const body = LoginBody.parse(req.body);
    const { rows } = await pool.query(
      `SELECT id, email, full_name, role, password_hash FROM users WHERE email = $1`,
      [body.email]
    );
    const user = rows[0];
    if (!user) throw new HttpError(401, 'invalid_credentials');
    const ok = await bcrypt.compare(body.password, user.password_hash);
    if (!ok) throw new HttpError(401, 'invalid_credentials');

    const token = sign({ userId: user.id, role: user.role });
    res.json({
      token,
      user: { id: user.id, email: user.email, fullName: user.full_name, role: user.role },
    });
  } catch (err) { next(err); }
});

auth.get('/me', requireAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, email, full_name AS "fullName", role FROM users WHERE id = $1`,
      [req.user.id]
    );
    if (!rows[0]) throw new HttpError(404, 'not_found');
    res.json(rows[0]);
  } catch (err) { next(err); }
});
