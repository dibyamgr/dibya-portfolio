import 'server-only';
import { Resend } from 'resend';
import nodemailer from 'nodemailer';

// Sends to CONTACT_TO_EMAIL (your personal inbox).
// Option A: RESEND_API_KEY (+ CONTACT_FROM_EMAIL on a verified domain, or the default onboarding sender).
// Option B: SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS (for example a Gmail app password).
type Mail = { subject: string; text: string; html: string; replyTo?: string };

export async function sendMail(m: Mail): Promise<{ ok: boolean; via: string; error?: string }> {
  const to = process.env.CONTACT_TO_EMAIL;
  if (!to) return { ok: false, via: 'none', error: 'CONTACT_TO_EMAIL is not set' };
  const from = process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>';
  try {
    if (process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error } = await resend.emails.send({ from, to, subject: m.subject, text: m.text, html: m.html, replyTo: m.replyTo });
      if (error) return { ok: false, via: 'resend', error: error.message };
      return { ok: true, via: 'resend' };
    }
    if (process.env.SMTP_HOST) {
      const t = nodemailer.createTransport({
        host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 465), secure: Number(process.env.SMTP_PORT || 465) === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await t.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject: m.subject, text: m.text, html: m.html, replyTo: m.replyTo });
      return { ok: true, via: 'smtp' };
    }
    return { ok: false, via: 'none', error: 'No mail provider configured' };
  } catch (e) {
    return { ok: false, via: 'error', error: (e as Error).message };
  }
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
