// Role and ownership gates. Staff and admin bypass ownership on loans.
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'missing_token' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'forbidden', required: roles });
    }
    next();
  };
}

export function isStaff(user) {
  return user && (user.role === 'staff' || user.role === 'admin');
}

// Resource-level ownership check used in loan routes
export function requireOwnerOrStaff(getOwnerId) {
  return async (req, res, next) => {
    try {
      if (isStaff(req.user)) return next();
      const ownerId = await getOwnerId(req);
      if (ownerId == null) return res.status(404).json({ error: 'not_found' });
      if (ownerId !== req.user.id) return res.status(403).json({ error: 'forbidden' });
      next();
    } catch (err) {
      next(err);
    }
  };
}
