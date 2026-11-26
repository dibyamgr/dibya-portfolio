import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { adminToken } from '@/lib/request';
import { listMessages, listSubscribers, listVisits, storeKind, type Visit } from '@/lib/store';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Base station', robots: { index: false, follow: false } };

function top<T extends string>(rows: Visit[], key: (v: Visit) => T, n = 8) {
  const m = new Map<string, number>();
  for (const r of rows) { const k = key(r) || '(none)'; m.set(k, (m.get(k) || 0) + 1); }
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}
const flag = (cc: string) => (cc && cc.length === 2 ? String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 127397 + c.charCodeAt(0))) : '🌐');
const ago = (t: number) => { const s = (Date.now() - t) / 1000; return s < 60 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min ago` : s < 86400 ? `${Math.round(s / 3600)} h ago` : `${Math.round(s / 86400)} d ago`; };

function List({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = rows[0]?.[1] || 1;
  return (
    <div className="panel">
      <div className="mono dim" style={{ fontSize: 10 }}>{title}</div>
      <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
        {rows.length === 0 && <div className="dim" style={{ fontSize: 14 }}>No data yet.</div>}
        {rows.map(([k, v]) => (
          <div key={k}><div style={{ display: 'flex', fontSize: 14 }}><span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{k}</span><b>{v}</b></div>
            <div className="bar" style={{ width: `${(v / max) * 100}%`, marginTop: 5 }} /></div>
        ))}
      </div>
    </div>
  );
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const jar = await cookies();
  const authed = !!process.env.ADMIN_PASSWORD && jar.get('admin')?.value === adminToken();
  const { e } = await searchParams;

  if (!authed) {
    return (
      <div className="page" style={{ display: 'grid', placeItems: 'center' }}>
        <form action="/api/admin/login" method="post" className="panel" style={{ width: 'min(420px, 92vw)', display: 'grid', gap: 16 }}>
          <div className="eyebrow">Base station</div>
          <h1 className="serif" style={{ margin: 0, fontSize: 40, fontWeight: 400 }}>Who came by?</h1>
          {!process.env.ADMIN_PASSWORD && <p className="dim" style={{ margin: 0, fontSize: 14 }}>Set ADMIN_PASSWORD (8+ characters) in your environment to enable this page.</p>}
          <div className="field"><label htmlFor="pw" style={{ color: 'var(--dim)' }}>Password</label><input id="pw" name="password" type="password" required autoComplete="current-password" style={{ color: 'var(--ink)' }} /></div>
          {e && <p className="form-note err" style={{ margin: 0 }}>{e === 'slow' ? 'Too many tries. Wait 15 minutes.' : 'That password didn’t match.'}</p>}
          <button className="btn primary" type="submit">Enter</button>
        </form>
      </div>
    );
  }

  const [visits, messages, subs] = await Promise.all([listVisits(), listMessages(), listSubscribers()]);
  const now = Date.now();
  const within = (d: number) => visits.filter((v) => now - v.t < d * 86400000);
  const d1 = within(1), d7 = within(7), d30 = within(30);
  const uniq = (rows: Visit[]) => new Set(rows.map((r) => r.vid)).size;
  // visits per day, last 14 days
  const days = Array.from({ length: 14 }, (_, i) => {
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - (13 - i));
    const end = start.getTime() + 86400000;
    return { label: start.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }), n: visits.filter((v) => v.t >= start.getTime() && v.t < end).length };
  });
  const dmax = Math.max(1, ...days.map((d) => d.n));

  return (
    <div className="page">
      <div className="wrap">
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <div className="eyebrow">Base station · storage: {storeKind}</div>
            <h1 className="h2">Who came by</h1>
          </div>
          <form action="/api/admin/logout" method="post"><button className="btn ghost small">Sign out</button></form>
        </div>
        <div className="admin-grid">
          <div className="stat"><span className="mono dim" style={{ fontSize: 9.5 }}>Today</span><b>{d1.length}</b><span className="dim" style={{ fontSize: 13 }}>{uniq(d1)} visitors</span></div>
          <div className="stat"><span className="mono dim" style={{ fontSize: 9.5 }}>7 days</span><b>{d7.length}</b><span className="dim" style={{ fontSize: 13 }}>{uniq(d7)} visitors</span></div>
          <div className="stat"><span className="mono dim" style={{ fontSize: 9.5 }}>30 days</span><b>{d30.length}</b><span className="dim" style={{ fontSize: 13 }}>{uniq(d30)} visitors</span></div>
          <div className="stat"><span className="mono dim" style={{ fontSize: 9.5 }}>Inbox · subscribers</span><b>{messages.length}</b><span className="dim" style={{ fontSize: 13 }}>{subs.length} subscribers</span></div>
        </div>
        <div className="panel" style={{ marginTop: 14 }}>
          <div className="mono dim" style={{ fontSize: 10 }}>Page views · last 14 days</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 140, marginTop: 16 }}>
            {days.map((d) => (
              <div key={d.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }} title={`${d.label}: ${d.n}`}>
                <div style={{ width: '100%', height: `${(d.n / dmax) * 110}px`, minHeight: 2, borderRadius: 6, background: 'linear-gradient(var(--sky), var(--navy))' }} />
                <span className="mono dim" style={{ fontSize: 8, letterSpacing: 0 }}>{d.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="admin-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
          <List title="Top pages · 30 days" rows={top(d30, (v) => v.path)} />
          <List title="Countries · 30 days" rows={top(d30, (v) => `${flag(v.country)} ${v.country}`)} />
          <List title="Referrers · 30 days" rows={top(d30, (v) => v.referrer || 'Direct')} />
          <List title="Devices · 30 days" rows={top(d30, (v) => `${v.device} · ${v.os} · ${v.browser}`)} />
        </div>

        <h2 className="serif" style={{ fontWeight: 400, fontSize: 36, margin: '50px 0 0' }}>Signals received</h2>
        <div className="panel" style={{ marginTop: 14, overflowX: 'auto' }}>
          <table className="table">
            <thead><tr><th>When</th><th>From</th><th>Reason</th><th>Message</th><th>Email sent</th></tr></thead>
            <tbody>
              {messages.length === 0 && <tr><td colSpan={5} className="dim">No messages yet.</td></tr>}
              {messages.map((m) => (
                <tr key={m.t}><td style={{ whiteSpace: 'nowrap' }}>{ago(m.t)}</td><td>{m.name}<br /><a className="hi" href={`mailto:${m.email}`}>{m.email}</a> {flag(m.country)}</td><td>{m.reason}</td><td style={{ maxWidth: 420, whiteSpace: 'pre-wrap' }}>{m.message}</td><td>{m.delivered ? '✓' : '✗'}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="serif" style={{ fontWeight: 400, fontSize: 36, margin: '50px 0 0' }}>Recent visits</h2>
        <div className="panel" style={{ marginTop: 14, overflowX: 'auto' }}>
          <table className="table">
            <thead><tr><th>When</th><th>Page</th><th>Where</th><th>Device</th><th>Came from</th><th>Visitor</th></tr></thead>
            <tbody>
              {visits.length === 0 && <tr><td colSpan={6} className="dim">No visits recorded yet.</td></tr>}
              {visits.slice(0, 150).map((v, i) => (
                <tr key={`${v.t}-${i}`}><td style={{ whiteSpace: 'nowrap' }}>{ago(v.t)}</td><td>{v.path}</td><td>{flag(v.country)} {[v.city, v.region, v.country].filter(Boolean).join(', ') || 'Unknown'}</td><td>{v.device} · {v.os} · {v.browser}</td><td>{v.referrer || 'Direct'}</td><td className="mono dim" style={{ fontSize: 10, letterSpacing: 0 }}>{v.vid.slice(0, 6)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="dim" style={{ fontSize: 13, marginTop: 18 }}>Locations come from your host’s edge headers (city level on Vercel). Raw IP addresses are never stored; visitors are counted with a random first-party cookie.</p>
      </div>
    </div>
  );
}
