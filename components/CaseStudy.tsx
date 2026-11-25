'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/** A browser frame around the live demo. The demo only loads when you ask for it, so the page stays fast. */
export function LiveDemo({ url, title }: { url: string; title: string }) {
  const [on, setOn] = useState(false);
  let host = url;
  try { host = new URL(url).host; } catch {}
  return (
    <div className="browser">
      <div className="browser-bar">
        <span className="dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="browser-url"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>{host}</span>
        <a className="browser-open" href={url} target="_blank" rel="noreferrer" aria-label={`Open ${title} in a new tab`}>↗</a>
      </div>
      <div className="browser-body">
        {on ? (
          <iframe src={url} title={`${title} live demo`} loading="lazy" allow="clipboard-write" />
        ) : (
          <button type="button" className="browser-start" onClick={() => setOn(true)}>
            <span className="play-ring" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg></span>
            <span className="bs-t">Try it right here</span>
            <span className="bs-s">Loads the live demo inside this page · or open it in a new tab ↗</span>
          </button>
        )}
      </div>
    </div>
  );
}

/** A step-by-step walkthrough. It plays itself once it scrolls into view; click any step to jump. */
export function Flow({ steps, label }: { steps: { title: string; text: string; where?: string }[]; label: string }) {
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(true);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!auto || !seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setTimeout(() => setAt((a) => (a + 1) % steps.length), 3600);
    return () => clearTimeout(id);
  }, [at, auto, seen, steps.length]);

  const s = steps[at];
  return (
    <div className="flow" ref={ref} aria-label={label}>
      <ol className="flow-steps" style={{ ['--p' as string]: steps.length > 1 ? at / (steps.length - 1) : 1 }}>
        {steps.map((st, i) => (
          <li key={st.title}>
            <button type="button" className={`${i === at ? 'on' : ''} ${i < at ? 'done' : ''}`} aria-current={i === at ? 'step' : undefined}
              onClick={() => { setAt(i); setAuto(false); }}>
              <span className="fs-n">{String(i + 1).padStart(2, '0')}</span>
              <span className="fs-t">{st.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="flow-detail" key={at} aria-live="polite">
        <div className="label">Step {at + 1} of {steps.length}</div>
        <h3>{s.title}</h3>
        <p>{s.text}</p>
        {s.where && <code className="flow-where">{s.where}</code>}
        <div className="flow-nav">
          <button type="button" onClick={() => { setAt((at - 1 + steps.length) % steps.length); setAuto(false); }} aria-label="Previous step">←</button>
          <button type="button" onClick={() => setAuto((a) => !a)} className="flow-auto">{auto ? 'Pause' : 'Play'}</button>
          <button type="button" onClick={() => { setAt((at + 1) % steps.length); setAuto(false); }} aria-label="Next step">→</button>
        </div>
        {auto && seen && <span className="flow-timer" key={`t${at}`} aria-hidden="true" />}
      </div>
    </div>
  );
}

/** Sticky "on this page" index that lights up the section you’re reading. */
export function Toc({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-30% 0px -60% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);
  const go = (id: string) => {
    const el = document.getElementById(id); if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -90, duration: 1.2 }); else el.scrollIntoView({ behavior: 'smooth' });
  };
  return (
    <nav className="toc" aria-label="On this page">
      <div className="label">On this page</div>
      <ol>
        {items.map((i) => (
          <li key={i.id}><a href={`#${i.id}`} className={active === i.id ? 'on' : ''} onClick={(e) => { e.preventDefault(); go(i.id); }}>{i.label}</a></li>
        ))}
      </ol>
    </nav>
  );
}

/** An architecture image that opens full-screen when clicked; scroll or pinch to read the small print. */
export function Diagram({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    if (!open) return;
    window.__lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(3, z + 0.25));
      if (e.key === '-') setZoom((z) => Math.max(1, z - 0.25));
    };
    window.addEventListener('keydown', k);
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev; window.__lenis?.start(); };
  }, [open]);
  return (
    <>
      <figure className="diagram">
        <button type="button" className="diagram-btn" onClick={() => { setZoom(1); setOpen(true); }} aria-label="Open the architecture diagram full screen">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} loading="lazy" />
          <span className="diagram-zoom" aria-hidden="true">⤢ View full size</span>
        </button>
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
      {open && createPortal(
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={caption ?? 'Architecture diagram'} onClick={() => setOpen(false)} data-lenis-prevent>
          <div className="lightbox-bar" onClick={(e) => e.stopPropagation()}>
            <span className="label">{caption ?? 'Architecture'}</span>
            <span style={{ flex: 1 }} />
            <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.25))} aria-label="Zoom out" disabled={zoom <= 1}>−</button>
            <span className="lightbox-z">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom((z) => Math.min(3, z + 0.25))} aria-label="Zoom in" disabled={zoom >= 3}>+</button>
            <a href={src} download aria-label="Download the diagram">↓</a>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close">✕</button>
          </div>
          <div className="lightbox-stage" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} style={{ width: `${zoom * 100}%` }} />
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
