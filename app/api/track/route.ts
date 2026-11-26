import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { addVisit } from '@/lib/store';
import { geo, parseUA } from '@/lib/request';

export async function POST(req: Request) {
  const ua = req.headers.get('user-agent') || '';
  const u = parseUA(ua);
  if (u.bot) return new NextResponse(null, { status: 204 });
  const body = (await req.json().catch(() => ({}))) as { path?: string; referrer?: string; lang?: string; screen?: string };
  const cookie = req.headers.get('cookie') || '';
  let vid = /(?:^|;\s*)vid=([a-f0-9]{16})/.exec(cookie)?.[1];
  const fresh = !vid;
  if (!vid) vid = crypto.randomBytes(8).toString('hex');
  let ref = '';
  try { const r = new URL(body.referrer || ''); if (r.host !== req.headers.get('host')) ref = r.host; } catch {}
  const g = geo(req.headers);
  await addVisit({
    t: Date.now(), path: String(body.path || '/').slice(0, 200), vid, ...g, referrer: ref,
    browser: u.browser, os: u.os, device: u.device, lang: String(body.lang || '').slice(0, 20), screen: String(body.screen || '').slice(0, 20),
  }).catch((e) => console.error('[track]', e));
  const res = new NextResponse(null, { status: 204 });
  if (fresh) res.cookies.set('vid', vid, { httpOnly: true, sameSite: 'lax', secure: true, maxAge: 60 * 60 * 24 * 365, path: '/' });
  return res;
}
