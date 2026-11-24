'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Shared modal: rendered into <body> so nothing on the page can sit above it,
 * scrolls inside itself, closes on the button, the backdrop or Escape.
 */
export default function Modal({ onClose, labelledBy, width = 1080, children, className = '' }: { onClose: () => void; labelledBy: string; width?: number; children: React.ReactNode; className?: string }) {
  const [mounted, setMounted] = useState(false);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    setMounted(true);
    window.__lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = prev; window.__lenis?.start(); };
  }, []);
  if (!mounted) return null;
  return createPortal(
    <div className="modal-back" onClick={onClose}>
      <section className={`modal ${className}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy}
        onClick={(e) => e.stopPropagation()} style={{ width: `min(${width}px, 100%)` }} data-lenis-prevent>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        {children}
      </section>
    </div>,
    document.body,
  );
}
