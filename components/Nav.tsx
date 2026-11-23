'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { chapters, site } from '@/lib/data';
import { onTick } from '@/lib/voyage';
import { scrollToId } from './SmoothScroll';
import Radio from './Radio';

/** The logo: my avatar inside a compass bezel. The needle follows your cursor; click to sail home. */
export function CompassMark({ size = 46 }: { size?: number }) {
  const needle = useRef<SVGGElement>(null);
  const ring = useRef<SVGGElement>(null);
  const host = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let tx = 0, a = 0, id = 0, spin = 0;
    const move = (e: PointerEvent) => {
      const r = host.current?.getBoundingClientRect(); if (!r) return;
      tx = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI + 90;
    };
    const loop = () => {
      let d = ((tx - a + 540) % 360) - 180;
      a += d * 0.08;
      spin += 0.04;
      needle.current?.setAttribute('transform', `rotate(${a.toFixed(2)} 50 50)`);
      ring.current?.setAttribute('transform', `rotate(${(-spin).toFixed(2)} 50 50)`);
      id = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move, { passive: true });
    id = requestAnimationFrame(loop);
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(id); };
  }, []);
  return (
    <span className="cmark" ref={host} style={{ width: size, height: size }} aria-hidden="true">
      <span className="cmark-face"><Image src="/images/avatar.webp" alt="" width={size * 2} height={size * 2} priority /></span>
      <svg viewBox="0 0 100 100" className="cmark-ring">
        <g ref={ring}>
          {Array.from({ length: 36 }, (_, i) => {
            const r = (i * 10 * Math.PI) / 180, long = i % 9 === 0;
            return <line key={i} x1={Math.round((50 + Math.sin(r) * (long ? 40 : 43)) * 100) / 100} y1={Math.round((50 - Math.cos(r) * (long ? 40 : 43)) * 100) / 100} x2={Math.round((50 + Math.sin(r) * 47) * 100) / 100} y2={Math.round((50 - Math.cos(r) * 47) * 100) / 100} strokeWidth={long ? 2 : 1} />;
          })}
        </g>
        <circle cx="50" cy="50" r="48" fill="none" strokeWidth="1.5" />
        <g ref={needle}><path d="M50 2 L55 12 L45 12 Z" className="tip" /></g>
      </svg>
    </span>
  );
}

const SunMoon = ({ day }: { day: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className={`sunmoon ${day ? 'day' : ''}`}>
    <mask id="sm-mask"><rect width="24" height="24" fill="#fff" /><circle className="bite" cx={day ? 30 : 17} cy={day ? -6 : 7} r="6" fill="#000" /></mask>
    <circle cx="12" cy="12" r={day ? 4.6 : 8} fill="currentColor" mask="url(#sm-mask)" className="disc" />
    <g className="rays" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      {Array.from({ length: 8 }, (_, i) => { const r = (i * Math.PI) / 4; return <line key={i} x1={12 + Math.cos(r) * 7.6} y1={12 + Math.sin(r) * 7.6} x2={12 + Math.cos(r) * 10} y2={12 + Math.sin(r) * 10} />; })}
    </g>
  </svg>
);

export default function Nav() {
  const path = usePathname();
  const home = path === '/';
  const [active, setActive] = useState('top');
  const [day, setDay] = useState(false);
  const [menu, setMenu] = useState(false);
  const linksRef = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const hover = useRef<HTMLElement | null>(null);

  useEffect(() => { setDay(document.documentElement.dataset.theme === 'day'); }, []);
  useEffect(() => { setMenu(false); }, [path]);

  // active chapter: whichever section crosses the middle of the screen (read every frame, so jumps count too)
  useEffect(() => {
    if (!home) return;
    let last = '', frame = 0;
    let els: { id: string; el: HTMLElement }[] = [];
    return onTick(() => {
      if (frame++ % 20 === 0) els = chapters.map((c) => ({ id: c.id, el: document.getElementById(c.id)! })).filter((x) => x.el);
      const mid = window.innerHeight * 0.5;
      let cur = 'top';
      for (const { id, el } of els) if (el.getBoundingClientRect().top <= mid) cur = id;
      if (cur !== last) { last = cur; setActive(cur); }
    });
  }, [home]);

  // the pill slides to the hovered link, then back to the active one
  const movePill = (el: HTMLElement | null) => {
    const p = pill.current, box = linksRef.current;
    if (!p || !box) return;
    if (!el) { p.style.opacity = '0'; return; }
    const r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    p.style.opacity = '1';
    p.style.transform = `translateX(${r.left - b.left}px)`;
    p.style.width = `${r.width}px`;
  };
  useEffect(() => {
    if (hover.current) return;
    movePill(home ? linksRef.current?.querySelector<HTMLElement>('.nav-link.on') ?? null : null);
  }, [active, home]);

  const flip = () => {
    const next = day ? 'night' : 'day';
    // tell the radio now, while the click still counts as a gesture (browsers need one to play music)
    window.dispatchEvent(new CustomEvent('theme:change', { detail: { theme: next } }));
    const apply = () => {
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch {}
      setDay(!day);
    };
    const d = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (d.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) d.startViewTransition(apply);
    else apply();
  };

  const go = (e: React.MouseEvent, id: string) => {
    setMenu(false);
    if (home && scrollToId(id)) e.preventDefault();
  };

  return (
    <header className="nav">
      <Link href="/" className="brand" aria-label={`${site.short}, home`} onClick={(e) => go(e, 'top')}>
        <CompassMark />
        <span className="brand-text">
          <span className="brand-name">{site.short}</span>
          <span className="brand-sub">{site.formerRole} → {site.role}</span>
        </span>
      </Link>
      <nav className="nav-links" aria-label="Chapters" ref={linksRef}
        onPointerLeave={() => { hover.current = null; movePill(home ? linksRef.current?.querySelector<HTMLElement>('.nav-link.on') ?? null : null); }}>
        <span className="nav-pill" ref={pill} aria-hidden="true" />
        {chapters.slice(1).map((c) => (
          <Link key={c.id} href={`/#${c.id}`} onClick={(e) => go(e, c.id)} aria-current={home && active === c.id ? 'true' : undefined}
            onPointerEnter={(e) => { hover.current = e.currentTarget; movePill(e.currentTarget); }}
            className={`nav-link ${home && active === c.id ? 'on' : ''}`}>
            <span className="nl-n">{c.n}</span><span className="nl-t" data-t={c.label}>{c.label}</span>
          </Link>
        ))}
      </nav>
      <span className="nav-spacer" />
      <Radio />
      <button type="button" className="icon-btn theme-btn" onClick={flip} aria-label={day ? 'Switch to night' : 'Switch to day'} title={day ? 'Night' : 'Day'}>
        <SunMoon day={day} />
      </button>
      <a href={site.resume} className="pill-btn small solid resume-btn">Résumé
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 4v12M6 10l6 6 6-6M5 20h14" /></svg>
      </a>
      <button type="button" className="icon-btn menu-btn" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu((m) => !m)}>
        <span className={`burger ${menu ? 'x' : ''}`}><i /><i /></span>
      </button>
      {menu && (
        <div className="mobile-menu">
          {chapters.slice(1).map((c, i) => (
            <Link key={c.id} href={`/#${c.id}`} onClick={(e) => go(e, c.id)} style={{ ['--i' as string]: i }} className={home && active === c.id ? 'on' : ''}>
              <small>{c.n}</small>{c.label}
            </Link>
          ))}
          <a href={site.resume} style={{ ['--i' as string]: chapters.length }}>Résumé ↓</a>
        </div>
      )}
    </header>
  );
}
