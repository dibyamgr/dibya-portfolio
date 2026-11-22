'use client';
import { useEffect, useRef } from 'react';

/** A soft light that follows the pointer with eased lag (fine pointers only). */
export default function CursorLantern() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const el = ref.current!;
    let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, last = performance.now(), id = 0;
    const move = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; el.classList.add('on'); };
    const leave = () => el.classList.remove('on');
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      const k = 1 - Math.exp(-10 * dt);
      x += (tx - x) * k; y += (ty - y) * k;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      (window as unknown as { __cursor: { x: number; y: number } }).__cursor = { x: tx, y: ty };
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(id); window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); };
  }, []);
  return <div ref={ref} className="lantern" aria-hidden="true" />;
}
