'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { camps, type Camp } from '@/lib/data';
import { onTick, voyage } from '@/lib/voyage';
import { useSound, useSoundScene } from './Sound';
import { scrollToId, scrollToY } from './SmoothScroll';
import CampModal from './CampModal';
import CompanyLink from './CompanyLink';

// The 3D mountain lives in the fixed world behind the page (components/world).
// This section only provides scroll length, the camp card and the pins the
// world positions over each camp every frame.
const KEYS = camps.length + 2; // establishing shot, the camps, the summit

export default function Climb() {
  const sec = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [read, setRead] = useState<number[]>([]);
  const [open, setOpen] = useState<Camp | null>(null);
  const [quiet, setQuiet] = useState(false);
  const { chime } = useSound();
  useSoundScene(sec, 'climb');

  useEffect(() => {
    try { setRead(JSON.parse(localStorage.getItem('camps-read') || '[]')); } catch {}
  }, []);
  const markRead = (n: number) => setRead((r) => {
    if (r.includes(n)) return r;
    const next = [...r, n];
    try { localStorage.setItem('camps-read', JSON.stringify(next)); } catch {}
    return next;
  });

  // which camp the camera is resting at (same maths as the world's camera)
  useEffect(() => {
    let last = -1;
    return onTick(() => {
      const el = sec.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      const idx = Math.max(0, Math.min(camps.length - 1, Math.round(p * (KEYS - 1)) - 1));
      if (idx !== last) { last = idx; setActive(idx); }
    });
  }, []);

  useEffect(() => { chime(active); }, [active, chime]);

  const jump = (i: number) => {
    const el = sec.current!;
    const vh = window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + ((i + 1) / (KEYS - 1)) * (el.offsetHeight - vh));
  };

  const c = camps[active];

  return (
    <section id="climb" className="climb" ref={sec} aria-label="Experience">
      <div className="climb-sticky">
        <div className="pin-layer" ref={(n) => { voyage.pinLayer = n; }}>
          {camps.map((cp, i) => (
            <button key={i} type="button" ref={(n) => { voyage.pins[i] = n; }}
              className={`camp-pin ${i === active ? 'now' : i < active || read.includes(i) ? 'read' : ''}`}
              onClick={() => (i === active ? (setOpen(cp), markRead(i)) : jump(i))} aria-label={`${cp.camp}: ${cp.company}`}>
              <span className="dot"><i>{i < active || read.includes(i) ? '✓' : i + 1}</i></span><span className="name">{cp.company}</span>
            </button>
          ))}
          <button type="button" className="camp-pin summit" ref={(n) => { voyage.summitPin = n; }} onClick={() => scrollToId('signal')}>
            <span className="dot"><i>↑</i></span><span className="name">Summit · 8,849 m · your team?</span>
          </button>
          <div className="climber" ref={(n) => { voyage.climber = n; }}>
            <button type="button" className="climber-btn" onClick={() => setQuiet((q) => !q)} aria-label="What is Dibya thinking?">
              <Image src="/images/avatar.webp" alt={`Dibya and Pappu resting at ${c.camp}`} width={180} height={198} />
            </button>
            {!quiet && <div className="bubble" key={active} role="status"><span>{c.quote}</span></div>}
          </div>
        </div>

        <div className="climb-ui">
          <div className="climb-head">
            <div className="label">Experience · Mount Everest · 8,849 m</div>
            <h2 className="climb-h">Climbing my own <em>Everest</em></h2>
          </div>
          <article className="voyage-card camp-card" aria-live="polite">
            <div className="inner" key={active}>
              <div className="v-eyebrow">{c.camp} · {c.altitude} · {c.n} of {camps.length}</div>
              <div className="camp-top">
                <div className="num">{String(c.n).padStart(2, '0')}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 className="camp-title">{c.company}</h3>
                  <div className="camp-role">{c.role} · {c.where}</div>
                  <CompanyLink href={c.site} company={c.company} size="sm" />
                  <div className="camp-when">{c.when}</div>
                </div>
              </div>
              <p className="camp-lead">{c.lead}</p>
              <ul>{c.highlights.slice(0, 2).map((h) => <li key={h}>{h}</li>)}</ul>
              {c.metrics.length > 0 && (
                <div className="metrics">
                  {c.metrics.map((m) => (
                    <div key={m.l}><b>{m.v}</b><span>{m.l}</span></div>
                  ))}
                </div>
              )}
              <div className="stackrow">{c.stack.slice(0, 6).map((s) => <span key={s} className="tag">{s}</span>)}</div>
              <div className="camp-foot">
                <div className="logdots" aria-label={`${Math.max(active, read.length)} of ${camps.length} camps read`}>
                  {camps.map((_, i) => (
                    <button type="button" key={i} onClick={() => jump(i)} aria-label={`Go to ${camps[i].camp}`}
                      className={i === active ? 'now' : i < active || read.includes(i) ? 'read' : ''}>{i + 1}</button>
                  ))}
                </div>
                <span style={{ flex: 1 }} />
                <button type="button" className="pill-btn small" onClick={() => { setOpen(c); markRead(active); }}>Read more</button>
                <Link href={`/experience/${c.slug}`} className="pill-btn small ghost">Log ↗</Link>
              </div>
            </div>
          </article>
          <div className="climb-hint">{active < camps.length - 1 ? `Keep scrolling to reach ${camps[active + 1].camp}` : 'The summit? That’s the next team I join.'}</div>
        </div>
      </div>
      {open && <CampModal camp={open} onClose={() => setOpen(null)} onNav={(n) => { setOpen(camps[n]); markRead(n); }} />}
    </section>
  );
}
