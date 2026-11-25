'use client';
import { Children, useEffect, useRef, useState } from 'react';

/** Swipeable row: drag with the mouse, swipe on touch, arrows, dots. Cards snap into place. */
export default function Slider({ children, label, className = '' }: { children: React.ReactNode; label: string; className?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const count = Children.count(children);

  const update = () => {
    const el = track.current; if (!el) return;
    const items = [...el.children] as HTMLElement[];
    const left = el.scrollLeft;
    let best = 0, bd = Infinity;
    items.forEach((c, i) => { const d = Math.abs(c.offsetLeft - el.offsetLeft - left); if (d < bd) { bd = d; best = i; } });
    setAt(best);
    setEdges({ start: left < 8, end: left > el.scrollWidth - el.clientWidth - 8 });
  };

  useEffect(() => {
    const el = track.current; if (!el) return;
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    // drag to scroll with a mouse
    let down = false, sx = 0, sl = 0, moved = false;
    // 'dragging' (which disables pointer events on the cards) only starts once the mouse really moves,
    // otherwise a plain click's pointerup lands on the track and the card link never gets the click
    const pd = (e: PointerEvent) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; };
    const pm = (e: PointerEvent) => { if (!down) return; const dx = e.clientX - sx; if (!moved && Math.abs(dx) > 4) { moved = true; el.classList.add('dragging'); } if (moved) el.scrollLeft = sl - dx; };
    const pu = () => { if (!down) return; down = false; el.classList.remove('dragging'); };
    const click = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    el.addEventListener('pointerdown', pd);
    window.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu);
    el.addEventListener('click', click, true);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      el.removeEventListener('pointerdown', pd);
      window.removeEventListener('pointermove', pm);
      window.removeEventListener('pointerup', pu);
      el.removeEventListener('click', click, true);
    };
  }, []);

  const go = (i: number) => {
    const el = track.current; if (!el) return;
    const c = el.children[Math.max(0, Math.min(count - 1, i))] as HTMLElement | undefined;
    if (c) el.scrollTo({ left: c.offsetLeft - el.offsetLeft, behavior: 'smooth' });
  };

  return (
    <div className={`slider ${className}`} role="region" aria-roledescription="carousel" aria-label={label}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(at + 1); if (e.key === 'ArrowLeft') go(at - 1); }}>
      <div className="slider-track" ref={track} tabIndex={0}>{children}</div>
      {count > 1 && (
        <div className="slider-ui">
          <button type="button" className="slider-arrow" onClick={() => go(at - 1)} disabled={edges.start} aria-label="Previous">←</button>
          <div className="slider-dots">
            {Array.from({ length: count }, (_, i) => <button key={i} type="button" className={i === at ? 'on' : ''} onClick={() => go(i)} aria-label={`Go to ${i + 1}`} />)}
          </div>
          <button type="button" className="slider-arrow" onClick={() => go(at + 1)} disabled={edges.end} aria-label="Next">→</button>
        </div>
      )}
    </div>
  );
}
