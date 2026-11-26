'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Sends one anonymous page-view beacon per route change (skips /admin). */
export default function VisitTracker() {
  const path = usePathname();
  useEffect(() => {
    if (!path || path.startsWith('/admin')) return;
    if (navigator.doNotTrack === '1') return;
    const body = JSON.stringify({ path, referrer: document.referrer || '', lang: navigator.language, screen: `${screen.width}x${screen.height}` });
    try {
      if (!navigator.sendBeacon?.('/api/track', new Blob([body], { type: 'application/json' }))) {
        fetch('/api/track', { method: 'POST', body, keepalive: true, headers: { 'content-type': 'application/json' } }).catch(() => {});
      }
    } catch { /* static preview has no API */ }
  }, [path]);
  return null;
}
