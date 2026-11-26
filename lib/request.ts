import 'server-only';
import crypto from 'node:crypto';

/** Location from the host's edge headers (Vercel, Cloudflare). No IP lookups, no third parties. */
export function geo(h: Headers) {
  const dec = (v: string | null) => { try { return v ? decodeURIComponent(v) : ''; } catch { return v ?? ''; } };
  return {
    country: h.get('x-vercel-ip-country') || h.get('cf-ipcountry') || '',
    region: dec(h.get('x-vercel-ip-country-region')),
    city: dec(h.get('x-vercel-ip-city') || h.get('cf-ipcity')),
  };
}

export function clientIp(h: Headers) {
  return (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
}

/** One-way hash so raw IPs are never stored. */
export function hashIp(ip: string) {
  return crypto.createHash('sha256').update(`${process.env.ANALYTICS_SALT || 'change-me'}:${ip}`).digest('hex').slice(0, 16);
}

export function parseUA(ua: string) {
  const bot = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|axios/i.test(ua);
  const browser = /edg\//i.test(ua) ? 'Edge' : /opr\//i.test(ua) ? 'Opera' : /chrome|crios/i.test(ua) ? 'Chrome' : /firefox|fxios/i.test(ua) ? 'Firefox' : /safari/i.test(ua) ? 'Safari' : 'Other';
  const os = /iphone|ipad|ios/i.test(ua) ? 'iOS' : /android/i.test(ua) ? 'Android' : /mac os/i.test(ua) ? 'macOS' : /windows/i.test(ua) ? 'Windows' : /linux/i.test(ua) ? 'Linux' : 'Other';
  const device = /ipad|tablet/i.test(ua) ? 'Tablet' : /mobi|iphone|android/i.test(ua) ? 'Mobile' : 'Desktop';
  return { bot, browser, os, device };
}

export function adminToken() {
  const pass = process.env.ADMIN_PASSWORD || '';
  return crypto.createHmac('sha256', pass || 'unset').update('admin-session-v1').digest('hex');
}
