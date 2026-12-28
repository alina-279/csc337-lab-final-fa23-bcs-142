// Cache-aside helpers for the equipment hot path.
// Keys are versioned so a schema change can wipe everything by bumping the prefix.
import crypto from 'node:crypto';
import { redis } from './redis.js';

const V = 'v1';

const KEY_LIST = (query) => `eq:list:${V}:${hashQuery(query)}`;
const KEY_ITEM = (id)    => `eq:item:${V}:${id}`;
const KEY_AVAIL = (id)   => `eq:avail:${V}:${id}`;

const TTL_LIST  = Number(process.env.CACHE_TTL_LIST  ?? 60);
const TTL_ITEM  = Number(process.env.CACHE_TTL_ITEM  ?? 120);
const TTL_AVAIL = Number(process.env.CACHE_TTL_AVAIL ?? 10);

function hashQuery(query) {
  const canonical = JSON.stringify(
    Object.fromEntries(Object.entries(query).sort(([a], [b]) => a.localeCompare(b)))
  );
  return crypto.createHash('sha1').update(canonical).digest('hex').slice(0, 16);
}

export async function getList(query) {
  const hit = await redis.get(KEY_LIST(query));
  return hit ? JSON.parse(hit) : null;
}

export async function setList(query, payload) {
  await redis.set(KEY_LIST(query), JSON.stringify(payload), { EX: TTL_LIST });
}

export async function getItem(id) {
  const hit = await redis.get(KEY_ITEM(id));
  return hit ? JSON.parse(hit) : null;
}

export async function setItem(id, payload) {
  await redis.set(KEY_ITEM(id), JSON.stringify(payload), { EX: TTL_ITEM });
}

// Compact "just the availableNow number" cache, used by the list page refresh
export async function getAvail(id) {
  const hit = await redis.get(KEY_AVAIL(id));
  return hit === null ? null : Number(hit);
}
export async function setAvail(id, n) {
  await redis.set(KEY_AVAIL(id), String(n), { EX: TTL_AVAIL });
}

// Called from any write path that could move availableNow
export async function invalidateEquipment(id) {
  await redis.del(KEY_ITEM(id), KEY_AVAIL(id));
  await invalidateLists();
}

export async function invalidateLists() {
  // list keys are query-hashed so we SCAN and drop in batches
  for await (const keys of redis.scanIterator({ MATCH: `eq:list:${V}:*`, COUNT: 500 })) {
    if (keys.length) await redis.unlink(keys);
  }
}
