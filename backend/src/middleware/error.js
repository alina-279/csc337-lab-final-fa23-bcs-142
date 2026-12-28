import { ZodError } from 'zod';
import { logger } from '../logger.js';

export class HttpError extends Error {
  constructor(status, body) {
    super(typeof body === 'string' ? body : body.error ?? 'error');
    this.status = status;
    this.body = typeof body === 'string' ? { error: body } : body;
  }
}

export function notFound(req, res) {
  res.status(404).json({ error: 'not_found', path: req.originalUrl });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof ZodError) {
    return res.status(400).json({ error: 'validation_failed', issues: err.issues });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json(err.body);
  }
  logger.error({ err }, 'unhandled error');
  res.status(500).json({ error: 'internal_error' });
}
