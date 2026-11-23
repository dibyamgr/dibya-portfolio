'use client';
import { useEffect, useRef } from 'react';
import { site } from '@/lib/data';
import { onTick } from '@/lib/voyage';
import { useSoundScene } from './Sound';
import { scrollToId } from './SmoothScroll';

function Title() {
  const words: [string, boolean][] = [['From', false], ['the', false], ['Himalaya', false], ['to', false], ['the', false], ['Atlantic.', true]];
  return (
    <h1 className="hero-title" aria-label="From the Himalaya to the Atlantic.">
      {words.map(([w, accent], i) => (
        <span key={i} className="wd" aria-hidden="true">
          <span className={accent ? 'accent' : undefined} style={{ ['--i' as string]: i }}>{w}</span>
        </span>
      ))}
    </h1>
  );
}

export default function Hero() {
  const sec = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLDivElement>(null);
  useSoundScene(sec, 'night');

  // the card drifts up and away as the camera glides over the water
  useEffect(() => onTick(() => {
    const el = sec.current, c = card.current;
    if (!el || !c) return;
    const r = el.getBoundingClientRect();
    if (r.bottom < 0) return;
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
    const k = Math.max(0, (p - 0.35) / 0.65);
    c.style.transform = `translate3d(0, ${(-k * 90).toFixed(1)}px, 0)`;
    c.style.opacity = String(1 - k * k);
    if (cue.current) cue.current.style.opacity = String(Math.max(0, 1 - p * 4));
  }), []);

  return (
    <section id="top" className="hero" ref={sec}>
      <div className="hero-sticky">
        <div className="voyage-card hero-card" ref={card}>
          <div className="v-eyebrow">Hello, World!</div>
          <Title />
          <p className="hero-intro">A journey that began beneath the Himalayas has brought me to Canada's Atlantic coast. I’m Dibya, {site.intro}</p>
          <div className="role-line">
            <span className="was">{site.formerRole}</span>
            <svg className="arrow" width="38" height="12" viewBox="0 0 42 14" aria-hidden="true"><path d="M0 7H38M32 1l7 6-7 6" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
            <span className="now">{site.role}</span>
          </div>
          <div className="hero-ctas">
            <a href="#climb" className="pill-btn solid" onClick={(e) => { if (scrollToId('climb')) e.preventDefault(); }}>Begin the expedition
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </a>
            <a href="#built" className="pill-btn" onClick={(e) => { if (scrollToId('built')) e.preventDefault(); }}>See the projects</a>
          </div>
          <div className="hero-stats">
            <div><b>6+</b><span>Years building</span></div>
            <div><b>500+</b><span>Companies served</span></div>
            <div><b>10,652</b><span>km from Nepal to CA</span></div>
          </div>
        </div>
        <div className="scroll-cue" ref={cue}>Scroll to set sail</div>
      </div>
    </section>
  );
}
