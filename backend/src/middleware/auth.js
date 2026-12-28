import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-me';

export function sign({ userId, role }) {
  const ttl = Number(process.env.JWT_TTL_HOURS ?? 24);
  return jwt.sign({ sub: userId, role }, SECRET, { expiresIn: `${ttl}h` });
}

export function verify(token) {
  return jwt.verify(token, SECRET);
}

// Express middleware — attaches req.user = { id, role }
export function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'missing_token' });
  try {
    const { sub, role } = verify(token);
    req.user = { id: sub, role };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'invalid_token' });
  }
}
