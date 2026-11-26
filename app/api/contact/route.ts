import { NextResponse } from 'next/server';
import { z } from 'zod';
import { addMessage, limited } from '@/lib/store';
import { esc, sendMail } from '@/lib/mail';
import { clientIp, geo, hashIp } from '@/lib/request';

const schema = z.object({
  name: z.string().trim().min(1, 'Please add your name.').max(120),
  email: z.string().trim().email('That email doesn’t look right.').max(200),
  message: z.string().trim().min(5, 'Say a little more?').max(4000),
  reason: z.string().trim().max(60).optional().default(''),
  company: z.string().optional(), // honeypot
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid form.' }, { status: 400 });
  const d = parsed.data;
  if (d.company) return NextResponse.json({ ok: true }); // a bot filled the hidden field: pretend success

  const ip = hashIp(clientIp(req.headers));
  if (await limited(`contact:${ip}`, 5, 3600)) return NextResponse.json({ error: 'Too many messages from here. Try again in an hour.' }, { status: 429 });

  const g = geo(req.headers);
  const where = [g.city, g.region, g.country].filter(Boolean).join(', ') || 'unknown location';
  const mail = await sendMail({
    subject: `New signal from ${d.name}${d.reason ? ` · ${d.reason}` : ''}`,
    replyTo: d.email,
    text: `${d.name} <${d.email}>\nReason: ${d.reason}\nFrom: ${where}\n\n${d.message}`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:560px">
      <p style="color:#5e6f8a;font-size:12px;letter-spacing:.12em;text-transform:uppercase">New signal · ${esc(d.reason)}</p>
      <h2 style="margin:0 0 4px">${esc(d.name)}</h2>
      <p style="margin:0 0 16px"><a href="mailto:${esc(d.email)}">${esc(d.email)}</a> · ${esc(where)}</p>
      <div style="white-space:pre-wrap;padding:16px;border-radius:12px;background:#f1f4fb">${esc(d.message)}</div>
      <p style="color:#5e6f8a;font-size:12px">Reply to this email to answer directly.</p></div>`,
  });
  await addMessage({ t: Date.now(), name: d.name, email: d.email, reason: d.reason, message: d.message, country: g.country, delivered: mail.ok }).catch(() => {});
  if (!mail.ok) console.error('[contact] email not sent:', mail.error);
  return NextResponse.json({ ok: true, delivered: mail.ok });
}
