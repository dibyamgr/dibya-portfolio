'use client';
import { useEffect, useRef } from 'react';

/** The fixed 3D world behind the home page. three.js loads after first paint, so text is never blocked on it. */
export default function World() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let gone = false;
    let stop = () => {};
    import('./engine')
      .then(({ createWorld }) => {
        if (gone || !host.current) return;
        try {
          stop = createWorld(host.current);
          host.current.classList.add('ready');
        } catch {
          host.current.classList.add('no-gl');
        }
      })
      .catch(() => host.current?.classList.add('no-gl'));
    return () => { gone = true; stop(); };
  }, []);

  return <div className="world" ref={host} aria-hidden="true" />;
}
