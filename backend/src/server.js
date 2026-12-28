import 'dotenv/config';
import http from 'node:http';

import { Server as IoServer } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';

import { connectRedis, disconnectRedis, redisPub, redisSub, redisEnabled } from './redis.js';
import { app } from './app.js';
import { pool } from './db.js';
import { logger } from './logger.js';
import { verify } from './middleware/auth.js';
import { bindIo } from './events.js';
import { isStaff } from './middleware/rbac.js';


// ---------- HTTP + WebSocket ----------
const httpServer = http.createServer(app);
const io = new IoServer(httpServer, { cors: { origin: '*' } });

// Authenticate every socket by JWT in handshake.auth.token (or ?token=)
io.use((socket, next) => {
  const token = socket.handshake.auth?.token ?? socket.handshake.query?.token;
  if (!token) return next(new Error('missing_token'));
  try {
    const { sub, role } = verify(token);
    socket.data.user = { id: sub, role };
    next();
  } catch (err) {
    next(new Error('invalid_token'));
  }
});

io.on('connection', (socket) => {
  const user = socket.data.user;
  // Auto-join the student's private room (only yourself)
  socket.join(`user:${user.id}`);
  // Staff/admin also join the loans:all firehose
  if (isStaff(user)) socket.join('loans:all');

  // Clients subscribe to equipment rooms they're viewing
  socket.on('subscribe:equipment', (equipmentId) => {
    if (typeof equipmentId === 'string') socket.join(`equipment:${equipmentId}`);
  });
  socket.on('unsubscribe:equipment', (equipmentId) => {
    if (typeof equipmentId === 'string') socket.leave(`equipment:${equipmentId}`);
  });

  socket.emit('hello', { userId: user.id, role: user.role });
});

bindIo(io);

// ---------- startup ----------
const PORT = Number(process.env.PORT ?? 4000);

async function start() {
  await connectRedis();
  // Hook Socket.IO into Redis pub/sub so events fan out across app instances
  if (redisEnabled) io.adapter(createAdapter(redisPub, redisSub));
  httpServer.listen(PORT, () => {
    logger.info({ port: PORT }, 'cui-booking listening');
  });
}

async function shutdown(signal) {
  logger.info({ signal }, 'shutting down');
  httpServer.close();
  await pool.end().catch(() => {});
  await disconnectRedis().catch(() => {});
  process.exit(0);
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start().catch((err) => {
  logger.error({ err }, 'failed to start');
  process.exit(1);
});
