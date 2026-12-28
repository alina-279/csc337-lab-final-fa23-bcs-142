// The Express app on its own, with no listener, so it can run behind
// src/server.js (local, with Socket.IO) or api/index.js (Vercel function).
import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';

import { pool } from './db.js';
import { logger } from './logger.js';
import { errorHandler, notFound } from './middleware/error.js';
import { auth }       from './routes/auth.js';
import { equipment }  from './routes/equipment.js';
import { loans }      from './routes/loans.js';
import { v1 }         from './routes/v1.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Reuse the caller's correlation ID so frontend and API log lines can be joined.
app.use(pinoHttp({
  logger,
  genReqId: (req, res) => {
    const incoming = req.headers['x-correlation-id'];
    const id = /^[\w.-]{1,128}$/.test(incoming ?? '') ? incoming : crypto.randomUUID();
    res.setHeader('x-correlation-id', id);
    return id;
  },
  customProps: (req) => ({ correlationId: req.id }),
  redact: ['req.headers.authorization', 'req.headers.cookie'],
}));

app.use(express.static(path.resolve(__dirname, '..', 'public')));

app.get('/healthz', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch (err) {
    req.log.error({ err }, 'database unreachable');
    res.status(503).json({ ok: false });
  }
});

// Midterm routes
app.use('/api/auth',      auth);
app.use('/api/equipment', equipment);
app.use('/api/loans',     loans);

// Lab final contract
app.use('/api/v1', v1);

app.use(notFound);
app.use(errorHandler);
