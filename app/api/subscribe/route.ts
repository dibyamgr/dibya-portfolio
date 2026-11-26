import { NextResponse } from 'next/server';
import { z } from 'zod';
import { addSubscriber, limited } from '@/lib/store';
import { sendMail, esc } from '@/lib/mail';
import { clientIp, hashIp } from '@/lib/request';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const r = z.object({ email: z.string().trim().email().max(200) }).safeParse(body);
  if (!r.success) return NextResponse.json({ error: 'Invalid email.' }, { status: 400 });
  if (await limited(`sub:${hashIp(clientIp(req.headers))}`, 5, 3600)) return NextResponse.json({ error: 'Slow down a little.' }, { status: 429 });
  const added = await addSubscriber(r.data.email);
  if (added) await sendMail({ subject: 'New blog subscriber', text: r.data.email, html: `<p>New subscriber: ${esc(r.data.email)}</p>` }).catch(() => {});
  return NextResponse.json({ ok: true });
}
