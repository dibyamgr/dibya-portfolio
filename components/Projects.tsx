'use client';
import Link from 'next/link';
import { useState } from 'react';
import { areas, projects, type Area, type Project } from '@/lib/data';

export const GitHubIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);

function track(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget, r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
  el.style.setProperty('--rx', `${(((e.clientY - r.top) / r.height - 0.5) * -5).toFixed(2)}deg`);
  el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2)}deg`);
}
const reset = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };

function Card({ p, i }: { p: Project; i: number }) {
  return (
    <article className={`pcard ${p.featured ? 'feat' : ''}`} onPointerMove={track} onPointerLeave={reset} style={{ animationDelay: `${i * 60}ms` }}>
      <div className="pcard-top">
        <span className="pnum">{String(i + 1).padStart(2, '0')}</span>
        <span className="peak">{p.peak} · {p.eyebrow}</span>
        {p.status && <span className="status">{p.status}</span>}
      </div>
      {p.company && (
        <div className="pbadges">
          <span className="pbadge company" title={`Built at ${p.company.name}`}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>{p.company.name}</span>
          {p.company.private && <span className="pbadge private"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>Private code</span>}
        </div>
      )}
      <h3><Link href={`/projects/${p.slug}`} className="stretched">{p.title}</Link></h3>
      <p>{p.text}</p>
      <div className="ptags">{p.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>
      <div className="pactions">
        <span className="pbtn case">Case study <span aria-hidden="true">→</span></span>
        {p.code && <a className="pbtn code" href={p.code} target="_blank" rel="noreferrer"><GitHubIcon /> Code</a>}
        {p.report && <a className="pbtn" href={p.report.href} download>↓ Report</a>}
        {p.demo && p.demo !== '#' && <a className="pbtn" href={p.demo} target="_blank" rel="noreferrer">Live ↗</a>}
      </div>
    </article>
  );
}

export default function ProjectsBoard({ limit }: { limit?: number }) {
  const [f, setF] = useState<Area | 'all'>('all');
  const list = projects.filter((p) => f === 'all' || p.areas.includes(f));
  const shown = limit ? list.slice(0, limit) : list;
  return (
    <>
      <div className="filters" role="tablist" aria-label="Filter projects">
        {areas.map((a) => (
          <button key={a.id} role="tab" aria-selected={f === a.id} className={`filter ${f === a.id ? 'on' : ''}`} onClick={() => setF(a.id)}>{a.label}</button>
        ))}
      </div>
      <div key={f} className="pgrid">
        {shown.map((p) => <Card key={p.slug} p={p} i={projects.indexOf(p)} />)}
      </div>
      {limit && list.length > limit && (
        <div style={{ marginTop: 28 }}><Link href="/projects" className="pill-btn">See all {list.length} projects →</Link></div>
      )}
    </>
  );
}
