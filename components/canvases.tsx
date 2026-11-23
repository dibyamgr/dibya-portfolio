'use client';
import { useEffect, useRef } from 'react';
import { rng } from '@/lib/terrain';

type Setup = (ctx: CanvasRenderingContext2D, w: number, h: number) => (t: number, dt: number) => void;

/** Shared canvas plumbing: DPR (capped 1.5), resize, draw only while on screen, reduced motion = one still frame. */
function useCanvas(setup: Setup) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let draw: ReturnType<Setup> = () => {};
    let visible = true, id = 0, last = performance.now();
    // Size from the parent, never from the canvas itself: a canvas's own drawing buffer
    // changes its layout size, which would feed back into the observer and grow forever.
    const host = c.parentElement ?? c;
    let pw = -1, ph = -1;
    const size = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const w = Math.min(4096, host.clientWidth), h = Math.min(4096, host.clientHeight);
      if (w === pw && h === ph) return;
      pw = w; ph = h;
      c.style.width = `${w}px`; c.style.height = `${h}px`;
      c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw = setup(ctx, w, h);
      draw(0, 0);
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(host);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '80px' }); io.observe(c);
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (visible && !reduce) draw(t / 1000, dt);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

const isDay = () => document.documentElement.dataset.theme === 'day';

/** Twinkling stars with occasional shooting stars. */
export function Starfield({ density = 0.00018, shooting = true, className = 'fill' }: { density?: number; shooting?: boolean; className?: string }) {
  const ref = useCanvas((ctx, w, h) => {
    const r = rng(7);
    const stars = Array.from({ length: Math.round(w * h * density) }, () => ({ x: r() * w, y: r() * h * 0.85, s: r() < 0.06 ? 1.6 : 0.4 + r() * 0.9, p: r() * 6, sp: 0.5 + r() * 1.5 }));
    let shots: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    let next = 1.5;
    return (t, dt) => {
      ctx.clearRect(0, 0, w, h);
      if (isDay()) return;
      for (const s of stars) {
        const a = 0.35 + 0.65 * Math.abs(Math.sin(t * s.sp + s.p));
        ctx.globalAlpha = a; ctx.fillStyle = '#f1f3f4';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, 6.283); ctx.fill();
      }
      if (shooting) {
        next -= dt;
        if (next <= 0) { next = 2.5 + Math.random() * 4; shots.push({ x: w * (0.4 + Math.random() * 0.6), y: h * Math.random() * 0.35, vx: -(520 + Math.random() * 300), vy: 200 + Math.random() * 120, life: 1 }); }
        shots = shots.filter((s) => s.life > 0);
        for (const s of shots) {
          s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 0.9;
          const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 0.22, s.y - s.vy * 0.22);
          g.addColorStop(0, `rgba(235,242,255,${s.life})`); g.addColorStop(1, 'rgba(157,187,255,0)');
          ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.22, s.y - s.vy * 0.22); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };
  });
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

/** Falling snow, plus spindrift streaming off a summit point (fractions of width/height). */
export function Snow({ count = 90, summit, className = 'fill' }: { count?: number; summit?: [number, number]; className?: string }) {
  const ref = useCanvas((ctx, w, h) => {
    const r = rng(41);
    const flakes = Array.from({ length: count }, () => ({ x: r() * w, y: r() * h, r: 0.6 + r() * 1.8, v: 18 + r() * 40, sw: r() * 6, a: 0.25 + r() * 0.55 }));
    const drift = Array.from({ length: summit ? 70 : 0 }, () => ({ life: r(), sp: 0.3 + r() * 0.6, off: r() }));
    return (t, dt) => {
      ctx.clearRect(0, 0, w, h);
      const day = isDay();
      ctx.fillStyle = day ? '#ffffff' : '#e7eeff';
      for (const f of flakes) {
        f.y += f.v * dt; f.x += Math.sin(t * 0.8 + f.sw) * 0.4 - 8 * dt;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        if (f.x < -4) f.x = w + 4;
        ctx.globalAlpha = f.a; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      }
      if (summit) {
        const sx = summit[0] * w, sy = summit[1] * h;
        for (const p of drift) {
          p.life = (p.life + dt * p.sp * 0.5) % 1;
          const x = sx - p.life * w * 0.22 + Math.sin(t * 2 + p.off * 9) * 6;
          const y = sy + p.life * 40 + (p.off - 0.5) * 30 * p.life;
          ctx.globalAlpha = (1 - p.life) * 0.5; ctx.beginPath(); ctx.arc(x, y, 0.8 + p.off * 1.6, 0, 6.283); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };
  });
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

/**
 * Northern lights over the sea. Curtains are vertical gradient strokes along
 * a slowly moving noise curve; below the horizon the same sky is mirrored,
 * squashed and broken into ripple strips. Hover brightens it.
 */
export function AuroraSea({ horizon = 0.55, moon, className = 'fill' }: { horizon?: number; moon?: [number, number]; className?: string }) {
  const ref = useCanvas((ctx, w, h) => {
    const hy = h * horizon;
    const sky = document.createElement('canvas');
    sky.width = Math.ceil(w); sky.height = Math.ceil(hy);
    const s = sky.getContext('2d')!;
    const r = rng(13);
    const stars = Array.from({ length: Math.round(w * hy * 0.00012) }, () => ({ x: r() * w, y: r() * hy * 0.9, s: 0.4 + r(), p: r() * 6 }));
    const glints = Array.from({ length: 90 }, () => ({ u: r(), v: r(), p: r() * 6, sp: 1.2 + r() * 2 }));
    let boost = 0, target = 0;
    const host = ctx.canvas.parentElement as (HTMLElement & { __hover?: boolean }) | null;
    if (host && !host.dataset.auroraHover) {
      host.dataset.auroraHover = '1';
      host.addEventListener('pointerenter', () => (host.__hover = true));
      host.addEventListener('pointerleave', () => (host.__hover = false));
    }
    const bands = [
      { y: 0.42, amp: 0.1, len: 0.55, hue: [92, 134, 242], hue2: [91, 227, 184], speed: 0.06, x0: 0.15, x1: 0.95 },
      { y: 0.55, amp: 0.08, len: 0.4, hue: [126, 155, 255], hue2: [111, 224, 200], speed: -0.045, x0: 0.35, x1: 1.05 },
      { y: 0.66, amp: 0.06, len: 0.3, hue: [92, 134, 242], hue2: [91, 227, 184], speed: 0.08, x0: -0.05, x1: 0.45 },
    ];
    return (t, dt) => {
      target = host?.__hover ? 1 : 0;
      boost += (target - boost) * (1 - Math.exp(-3 * dt));
      const day = isDay();
      s.clearRect(0, 0, w, hy);
      if (!day) {
        s.fillStyle = '#f1f3f4';
        for (const st of stars) { s.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(t * 0.8 + st.p)); s.fillRect(st.x, st.y, st.s, st.s); }
      }
      s.globalCompositeOperation = 'lighter';
      for (const b of bands) {
        const step = 3;
        for (let x = b.x0 * w; x < b.x1 * w; x += step) {
          const u = x / w;
          const edge = Math.min(1, (u - b.x0) / 0.12, (b.x1 - u) / 0.12);
          if (edge <= 0) continue;
          const yc = hy * (b.y + Math.sin(u * 5 + t * b.speed * 6) * b.amp + Math.sin(u * 13 - t * 0.3) * b.amp * 0.3);
          const len = hy * b.len * (0.6 + 0.4 * Math.sin(u * 23 + t * 0.7));
          const flick = 0.55 + 0.45 * Math.sin(u * 60 + t * 1.7);
          const a = (day ? 0.1 : 0.34) * edge * flick * (1 + boost * 0.6);
          const g = s.createLinearGradient(0, yc - len, 0, yc);
          g.addColorStop(0, `rgba(${b.hue},0)`);
          g.addColorStop(0.55, `rgba(${b.hue},${a})`);
          g.addColorStop(0.92, `rgba(${b.hue2},${a * 1.6})`);
          g.addColorStop(1, `rgba(${b.hue2},0)`);
          s.fillStyle = g; s.fillRect(x, yc - len, step + 0.5, len);
        }
      }
      s.globalCompositeOperation = 'source-over';
      if (moon) {
        const mx = moon[0] * w, my = moon[1] * hy;
        const mg = s.createRadialGradient(mx, my, 0, mx, my, 90);
        mg.addColorStop(0, 'rgba(244,240,255,.95)'); mg.addColorStop(0.2, 'rgba(244,240,255,.9)'); mg.addColorStop(0.22, 'rgba(200,215,255,.2)'); mg.addColorStop(1, 'rgba(200,215,255,0)');
        s.fillStyle = mg; s.beginPath(); s.arc(mx, my, 90, 0, 6.283); s.fill();
      }
      s.globalAlpha = 1;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(sky, 0, 0);
      // reflection: flipped, squashed, broken into wobbling strips
      const depth = h - hy;
      for (let y = 0; y < depth; y += 3) {
        const k = y / depth;
        const srcY = hy - 1 - (y / depth) * hy * 0.9;
        const wob = Math.sin(t * 1.4 + y * 0.09) * (2 + k * 14) + Math.sin(t * 0.7 + y * 0.031) * 6 * k;
        ctx.globalAlpha = (0.5 - k * 0.42) * (day ? 0.6 : 1);
        ctx.drawImage(sky, 0, srcY, w, 3, wob, hy + y, w, 3);
      }
      // moon pillar: a soft column of light, then glints dancing on it
      if (moon) {
        const mx = moon[0] * w;
        const pg = ctx.createLinearGradient(0, hy, 0, h);
        pg.addColorStop(0, 'rgba(255,240,208,.22)'); pg.addColorStop(1, 'rgba(255,240,208,0)');
        ctx.globalAlpha = 1; ctx.fillStyle = pg;
        for (let y = hy; y < h; y += 4) { const k = (y - hy) / depth; const half = 14 + k * 60; const wob = Math.sin(t * 1.6 + y * 0.12) * (3 + k * 10); ctx.fillRect(mx - half + wob, y, half * 2, 3); }
        ctx.fillStyle = '#fff0d0';
        for (const g of glints) {
          const a = Math.max(0, Math.sin(t * g.sp + g.p)) * 0.8;
          const spread = 0.3 + g.v * 0.7;
          ctx.globalAlpha = a;
          ctx.fillRect(mx + (g.u - 0.5) * 80 * spread, hy + 6 + g.v * depth * 0.8, 10 + g.u * 22, 1.2);
        }
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = day ? 'rgba(255,255,255,.5)' : 'rgba(157,187,255,.28)';
      ctx.beginPath(); ctx.moveTo(0, hy + 0.5); ctx.lineTo(w, hy + 0.5); ctx.stroke();
    };
  });
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
