import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { adminToken, clientIp, hashIp } from '@/lib/request';
import { limited } from '@/lib/store';

export async function POST(req: Request) {
  const form = await req.formData();
  const pass = String(form.get('password') || '');
  const url = new URL('/admin', req.url);
  if (await limited(`admin:${hashIp(clientIp(req.headers))}`, 10, 900)) return NextResponse.redirect(new URL('/admin?e=slow', req.url), 303);
  const real = process.env.ADMIN_PASSWORD || '';
  const ok = real.length >= 8 && pass.length === real.length && crypto.timingSafeEqual(Buffer.from(pass), Buffer.from(real));
  if (!ok) return NextResponse.redirect(new URL('/admin?e=1', req.url), 303);
  const res = NextResponse.redirect(url, 303);
  res.cookies.set('admin', adminToken(), { httpOnly: true, sameSite: 'strict', secure: true, maxAge: 60 * 60 * 24 * 7, path: '/' });
  return res;
}
