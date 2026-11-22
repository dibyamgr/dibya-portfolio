'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { runTicks } from '@/lib/voyage';

declare global {
  interface Window { __lenis?: Lenis }
}

/**
 * Eased momentum scrolling (Lenis) and the one frame loop for the whole site:
 * Lenis moves first, then every scroll-driven thing (3D camera, compass, pins)
 * reads the same scroll value in the same frame, so nothing lags or jitters.
 */
export default function SmoothScroll() {
  const path = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({ lerp: reduce ? 1 : 0.08, wheelMultiplier: 0.9, touchMultiplier: 1.1, anchors: { offset: 0 } });
    window.__lenis = lenis;
    const root = document.documentElement;
    let id = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      const y = window.scrollY;
      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty('--p', String(max > 0 ? y / max : 0));
      runTicks(t, y);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    // keep Lenis's scroll limit in step with the page: new routes, images and reveals all change the height
    const ro = new ResizeObserver(() => lenis.resize());
    ro.observe(document.body);
    return () => { cancelAnimationFrame(id); ro.disconnect(); lenis.destroy(); window.__lenis = undefined; };
  }, []);

  // On every page change: make sure scrolling is running (a modal may have paused it),
  // re-measure the new page, and start at the top (or at the #hash).
  useEffect(() => {
    const lenis = window.__lenis;
    if (!lenis) return;
    lenis.start();
    document.documentElement.classList.remove('lenis-stopped');
    document.body.style.overflow = '';
    const hash = window.location.hash.slice(1);
    lenis.resize();
    lenis.scrollTo(0, { immediate: true, force: true });
    // the new page may still be streaming in: re-measure a few times, then land on the #hash
    const timers = [50, 250, 800].map((ms) => window.setTimeout(() => {
      lenis.resize();
      const el = hash ? document.getElementById(hash) : null;
      if (el && ms === 250) lenis.scrollTo(el, { immediate: true, force: true });
    }, ms));
    return () => timers.forEach(clearTimeout);
  }, [path]);

  return <div className="altbar" aria-hidden="true"><i /></div>;
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  if (window.__lenis) window.__lenis.scrollTo(el, { duration: 1.8 });
  else el.scrollIntoView({ behavior: 'smooth' });
  return true;
}

export function scrollToY(top: number) {
  if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1.4 });
  else window.scrollTo({ top, behavior: 'smooth' });
}
