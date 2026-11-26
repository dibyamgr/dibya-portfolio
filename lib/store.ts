import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Redis } from '@upstash/redis';

// Storage for visits, messages and subscribers.
// Production: set UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (free tier is plenty).
// Local dev without them: a JSON file in .data/ (not suitable for serverless hosting).

export type Visit = {
  t: number; path: string; vid: string; country: string; region: string; city: string;
  referrer: string; browser: string; os: string; device: string; lang: string; screen: string;
};
export type Message = { t: number; name: string; email: string; reason: string; message: string; country: string; delivered: boolean };

const MAX_VISITS = 20000;
const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  ? new Redis({ url: process.env.UPSTASH_REDIS_REST_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN })
  : null;

const file = path.join(process.cwd(), '.data', 'db.json');
type Db = { visits: Visit[]; messages: Message[]; subscribers: { email: string; t: number }[] };
async function load(): Promise<Db> {
  try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch { return { visits: [], messages: [], subscribers: [] }; }
}
async function save(db: Db) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(db));
}

export const storeKind = redis ? 'upstash' : 'file';

export async function addVisit(v: Visit) {
  if (redis) { await redis.lpush('visits', JSON.stringify(v)); await redis.ltrim('visits', 0, MAX_VISITS - 1); return; }
  const db = await load(); db.visits.unshift(v); db.visits = db.visits.slice(0, MAX_VISITS); await save(db);
}
export async function listVisits(limit = MAX_VISITS): Promise<Visit[]> {
  if (redis) { const rows = await redis.lrange<Visit | string>('visits', 0, limit - 1); return rows.map((r) => (typeof r === 'string' ? JSON.parse(r) : r)); }
  return (await load()).visits.slice(0, limit);
}
export async function addMessage(m: Message) {
  if (redis) { await redis.lpush('messages', JSON.stringify(m)); return; }
  const db = await load(); db.messages.unshift(m); await save(db);
}
export async function listMessages(limit = 200): Promise<Message[]> {
  if (redis) { const rows = await redis.lrange<Message | string>('messages', 0, limit - 1); return rows.map((r) => (typeof r === 'string' ? JSON.parse(r) : r)); }
  return (await load()).messages.slice(0, limit);
}
export async function addSubscriber(email: string) {
  if (redis) { return (await redis.sadd('subscribers', email.toLowerCase())) === 1; }
  const db = await load();
  if (db.subscribers.some((s) => s.email === email.toLowerCase())) return false;
  db.subscribers.push({ email: email.toLowerCase(), t: Date.now() }); await save(db); return true;
}
export async function listSubscribers(): Promise<string[]> {
  if (redis) return (await redis.smembers('subscribers')) as string[];
  return (await load()).subscribers.map((s) => s.email);
}

/** Simple fixed-window rate limit. Returns true when the caller is over the limit. */
const memHits = new Map<string, { n: number; reset: number }>();
export async function limited(key: string, max: number, windowSec: number) {
  if (redis) {
    const k = `rl:${key}`;
    const n = await redis.incr(k);
    if (n === 1) await redis.expire(k, windowSec);
    return n > max;
  }
  const now = Date.now();
  const h = memHits.get(key);
  if (!h || h.reset < now) { memHits.set(key, { n: 1, reset: now + windowSec * 1000 }); return false; }
  h.n += 1;
  return h.n > max;
}
