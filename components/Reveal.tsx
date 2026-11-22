'use client';
import { createElement, useEffect, useRef, useState } from 'react';

function useInView<T extends HTMLElement>(margin = '0px 0px -20% 0px') {
  const ref = useRef<T>(null);
  const [inView, set] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, inView] as const;
}

/** Words rise out of masks, one after another, the first time the block scrolls in. */
export function Split({ text, as = 'span', className = '', italicFrom }: { text: string; as?: string; className?: string; italicFrom?: number }) {
  const [ref, inView] = useInView<HTMLElement>();
  const words = text.split(' ');
  return createElement(
    as,
    { ref, className: `split ${inView ? 'in' : ''} ${className}`, 'aria-label': text },
    words.map((w, i) => (
      <span className="w" key={i} aria-hidden="true">
        <span style={{ ['--i' as string]: i, fontStyle: italicFrom !== undefined && i >= italicFrom ? 'italic' : undefined }}>{w}{i < words.length - 1 ? ' ' : ''}</span>
      </span>
    )),
  );
}

/** Block rises and fades in once. */
export function Reveal({ children, delay = 0, className = '', as = 'div', style }: { children: React.ReactNode; delay?: number; className?: string; as?: string; style?: React.CSSProperties }) {
  const [ref, inView] = useInView<HTMLElement>();
  return createElement(as, { ref, className: `reveal ${inView ? 'in' : ''} ${className}`, style: { ...style, ['--d' as string]: `${delay}ms` } }, children);
}

export { useInView };
