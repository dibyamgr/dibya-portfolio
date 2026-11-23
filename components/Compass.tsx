'use client';
import { useEffect, useRef, useState } from 'react';
import { site } from '@/lib/data';
import { STOPS, TOTAL_KM, locate, measure, onTick, type Range } from '@/lib/voyage';
import { scrollToId } from './SmoothScroll';

const RING = STOPS.filter((s) => s.label);
const STEP = 360 / RING.length;
const angleOf = (id: string) => {
  const i = RING.findIndex((s) => s.id === id);
  return i < 0 ? null : -135 + i * STEP;
};
const r2 = (n: number) => Math.round(n * 100) / 100;
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

const HINTS: Record<string, string> = {
  top: 'Where I am today',
  climb: 'Five camps up my own Everest',
  skills: 'What’s in my pack',
  built: 'Things I’ve built, with case studies',
  basecamp: 'Side quests and hardware',
  kind: 'Postcards from teammates',
  learning: 'Degrees and certificates',
  dispatches: 'Notes from the trail',
  signal: 'Send me a signal',
};

/** Bottom-right HUD: where we are, how far we’ve come, and a guide that takes you anywhere. */
export default function Compass() {
  const [here, setHere] = useState(0);
  const [open, setOpen] = useState(false);
  const km = useRef<HTMLSpanElement>(null);
  const needle = useRef<SVGGElement>(null);
  const spin = useRef(0);

  useEffect(() => {
    let ranges: Range[] = [], frame = 0, cur = -1, rot = angleOf('top') ?? 0;
    return onTick((time, y) => {
      if (frame++ % 30 === 0) ranges = measure();
      if (!ranges.length) return;
      const w = locate(ranges, y);
      const a = ranges[w.i].stop, b = ranges[w.j].stop;
      const stopIdx = STOPS.indexOf(w.mix > 0.5 ? b : a);
      if (stopIdx !== cur) { cur = stopIdx; setHere(stopIdx); }
      let d = a.km + (b.km - a.km) * w.mix;
      if (a.id === 'climb' && w.i === w.j) d = 160 * w.local;
      if (a.id === 'climb' && w.i !== w.j) d = 160 + (b.km - 160) * w.mix;
      if (km.current) km.current.textContent = fmt(d);
      const target = (angleOf(STOPS[stopIdx].id) ?? angleOf('signal') ?? rot) + spin.current;
      rot += (target - rot) * 0.06;
      const wobble = Math.sin(time / 900) * 2.5;
      needle.current?.setAttribute('transform', `rotate(${(rot + wobble).toFixed(2)} 100 100)`);
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!(e.target as Element).closest('.compass-hud')) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', away);
    window.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); window.removeEventListener('keydown', esc); };
  }, [open]);

  const stop = STOPS[here];
  const ringIdx = RING.findIndex((s) => s.id === (stop.id === 'goodbye' ? 'signal' : stop.id));
  const next = RING[ringIdx + 1];
  const go = (id: string) => { setOpen(false); scrollToId(id); };
  const toggle = () => { spin.current += 360; setOpen((o) => !o); };

  return (
    <aside className={`compass-hud ${open ? 'open' : ''}`} aria-label="Voyage guide">
      {open && (
        <div className="guide" role="dialog" aria-label="Where to next?" data-lenis-prevent>
          <div className="label">You are at · {stop.place}</div>
          <div className="guide-title">Where to next?</div>
          {next && (
            <button type="button" className="guide-next" onClick={() => go(next.id)}>
              <span><small>Next stop</small>{next.label}<em>{HINTS[next.id]}</em></span><span aria-hidden="true">↓</span>
            </button>
          )}
          <ol className="guide-list">
            {RING.map((s, i) => (
              <li key={s.id}>
                <button type="button" className={s.id === stop.id ? 'on' : ''} onClick={() => go(s.id)} style={{ ['--i' as string]: i }}>
                  <span className="dot" /><span className="t">{s.label}</span><span className="h">{HINTS[s.id]}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="guide-links">
            <a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a href={site.github} target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href={site.resume}>Résumé ↓</a>
            <button type="button" onClick={() => go('signal')}>Say hello →</button>
          </div>
        </div>
      )}
      <div className="hud-text">
        <div className="place">{stop.place}</div>
        <div className="coords">{stop.coords}</div>
        <div className="km"><span ref={km}>{fmt(stop.km)}</span> / {fmt(TOTAL_KM)} km</div>
        <div className="hud-hint">{open ? 'Pick a stop' : 'Tap the compass to explore'}</div>
      </div>
      <svg width="190" height="190" viewBox="-30 -30 260 260" className="dial">
        <defs>
          <radialGradient id="dialG" cx=".5" cy=".42" r=".6"><stop offset="0" stopColor="#25303d" /><stop offset="1" stopColor="#10151c" /></radialGradient>
        </defs>
        <g className="dial-face" onClick={toggle} role="button" tabIndex={0} aria-label="Open the voyage guide" aria-expanded={open}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } }}>
          <circle cx="100" cy="100" r="92" fill="url(#dialG)" fillOpacity=".88" stroke="#ffffff" strokeOpacity=".12" />
          <circle className="pulse" cx="100" cy="100" r="92" fill="none" />
          <g stroke="#f1f3f4" strokeOpacity=".55">
            {Array.from({ length: 72 }, (_, i) => {
              const a = (i * 5 * Math.PI) / 180, long = i % 9 === 0;
              const ri = long ? 74 : 79, ro = 84;
              return <line key={i} x1={r2(100 + Math.sin(a) * ri)} y1={r2(100 - Math.cos(a) * ri)} x2={r2(100 + Math.sin(a) * ro)} y2={r2(100 - Math.cos(a) * ro)} strokeOpacity={long ? 0.7 : 0.28} />;
            })}
          </g>
          {[['N', 0], ['E', 90], ['S', 180], ['W', 270]].map(([l, a]) => {
            const r = ((a as number) * Math.PI) / 180;
            return <text key={l} x={r2(100 + Math.sin(r) * 60)} y={r2(100 - Math.cos(r) * 60 + 3.5)} textAnchor="middle" className={`cardinal ${l === 'N' ? 'n' : ''}`}>{l}</text>;
          })}
          <g ref={needle}>
            <path d="M100 100 L95 104 L100 24 L105 104 Z" className="needle-n" />
            <path d="M100 100 L95 96 L100 176 L105 96 Z" fill="#c9d2dc" fillOpacity=".5" />
          </g>
          <circle cx="100" cy="100" r="6" fill="#10151c" stroke="#f1f3f4" strokeWidth="1.4" />
        </g>
        {RING.map((s) => {
          const deg = angleOf(s.id) ?? 0;
          const a = (deg * Math.PI) / 180;
          const on = stop.id === s.id || (stop.id === 'goodbye' && s.id === 'signal');
          const x = r2(100 + Math.sin(a) * 92), y = r2(100 - Math.cos(a) * 92);
          const lx = r2(100 + Math.sin(a) * 112), ly = r2(100 - Math.cos(a) * 112);
          const flip = deg > 90 || deg < -90;
          return (
            <g key={s.id} className={`ring-stop ${on ? 'on' : ''}`} onClick={() => go(s.id)} role="button" tabIndex={0} aria-label={`Go to ${s.label}`}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(s.id); } }}>
              <circle cx={x} cy={y} r={on ? 5.5 : 3.2} />
              <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" transform={`rotate(${flip ? deg + 180 : deg} ${lx} ${ly})`}>{s.label.toUpperCase()}</text>
            </g>
          );
        })}
      </svg>
    </aside>
  );
}
