import 'dotenv/config';
import { createClient } from 'redis';

// Redis is optional. Without REDIS_URL (the Vercel deployment) every cache read is a miss
// and the API reads straight from Postgres.
export const redisEnabled = Boolean(process.env.REDIS_URL);

const noopRedis = {
  get: async () => null,
  set: async () => null,
  del: async () => 0,
  scanIterator: async function* () {},
};

export const redis = redisEnabled ? createClient({ url: process.env.REDIS_URL }) : noopRedis;
export const redisPub = redisEnabled ? redis.duplicate() : null;  // Socket.IO adapter needs its own pub/sub pair
export const redisSub = redisEnabled ? redis.duplicate() : null;

export async function connectRedis() {
  if (!redisEnabled) return;
  await Promise.all([redis.connect(), redisPub.connect(), redisSub.connect()]);
}

export async function disconnectRedis() {
  if (!redisEnabled) return;
  await Promise.all([redis.quit(), redisPub.quit(), redisSub.quit()]);
}
