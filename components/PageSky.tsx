import { ridge, silhouette, smoothLine } from '@/lib/terrain';
import { Starfield } from './canvases';

/** Header backdrop for inner pages: stars and two soft, organic ridgelines. */
export default function PageSky({ seed = 4 }: { seed?: number }) {
  const W = 1600, H = 720;
  const back = ridge({ width: W, base: H, seed, amp: 80, scale: 120, shape: (x) => 230 + Math.sin(x / 240 + seed) * 70 });
  const front = ridge({ width: W, base: H, seed: seed + 9, amp: 40, scale: 90, shape: (x) => 110 + Math.cos(x / 190) * 40 });
  return (
    <div className="page-sky" aria-hidden="true" style={{ background: 'linear-gradient(var(--sky-top), var(--sky-mid) 60%, var(--bg))' }}>
      <Starfield density={0.00016} />
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="fill">
        <defs><linearGradient id="ps" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: 'var(--mtn-b)' }} /><stop offset="1" style={{ stopColor: 'var(--bg)' }} /></linearGradient></defs>
        <g className="range-drift slow" opacity=".55"><path d={silhouette(back, H)} fill="url(#ps)" /><path d={smoothLine(back)} fill="none" stroke="#9DBBFF" strokeOpacity=".25" /></g>
        <g className="range-drift"><path d={silhouette(front, H)} style={{ fill: 'var(--bg)' }} /><path d={smoothLine(front)} fill="none" stroke="#9DBBFF" strokeOpacity=".18" /></g>
      </svg>
    </div>
  );
}
