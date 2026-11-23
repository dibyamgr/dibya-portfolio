'use client';
import { useEffect } from 'react';

/** Every button and link gets a ripple from where you pressed, plus a light sweep on hover (CSS). */
export default function Ripples() {
  useEffect(() => {
    const down = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.('.pill-btn,.pbtn,.filter,.reason,.social,.slider-arrow,.wish-btn,.radio-btn,.icon-btn,.nav-link,.guide-next,.recommend-cta,.cert-btn,.edu-btn') as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const s = document.createElement('span');
      s.className = 'ripple';
      const d = Math.max(r.width, r.height) * 2.2;
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.classList.add('has-ripple');
      el.appendChild(s);
      setTimeout(() => s.remove(), 700);
    };
    document.addEventListener('pointerdown', down, { passive: true });
    return () => document.removeEventListener('pointerdown', down);
  }, []);
  return null;
}
