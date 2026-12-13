// The voyage: one fixed 3D world behind the home page. Each section is a stop;
// scrolling moves the camera between stops. Everything that needs the scroll
// position (camera, compass, camp pins) hangs off a single frame tick that
// SmoothScroll drives right after Lenis updates, so nothing fights for frames.

export type SceneKind = 'sea' | 'mtn';

export type Stop = {
  id: string;
  label: string; // compass ring label ('' = not on the ring)
  place: string;
  coords: string;
  km: number;
  scene: SceneKind;
};

export const TOTAL_KM = 10652;

export const STOPS: Stop[] = [
  { id: 'top', label: 'Home', place: 'Iceberg Alley', coords: '47.6° N · 52.6° W', km: 10652, scene: 'sea' },
  { id: 'climb', label: 'Work', place: 'Mount Everest', coords: '27.99° N · 86.93° E', km: 0, scene: 'mtn' },
  { id: 'skills', label: 'Skills', place: 'Over the Arabian Sea', coords: '18.5° N · 66.0° E', km: 2400, scene: 'sea' },
  { id: 'built', label: 'Projects', place: 'Leeds', coords: '53.8° N · 1.5° W', km: 7350, scene: 'sea' },
  { id: 'basecamp', label: 'Fun', place: 'Off Iceland', coords: '63.5° N · 19.8° W', km: 7980, scene: 'sea' },
  { id: 'kind', label: 'Words', place: 'Irminger Sea', coords: '60.5° N · 35.0° W', km: 8860, scene: 'sea' },
  { id: 'learning', label: 'Study', place: 'Labrador Sea', coords: '56.0° N · 48.0° W', km: 9760, scene: 'sea' },
  { id: 'dispatches', label: 'Blog', place: 'Grand Banks', coords: '46.5° N · 50.5° W', km: 10420, scene: 'sea' },
  { id: 'signal', label: 'Contact', place: 'Signal Hill', coords: '47.6° N · 52.7° W', km: 10652, scene: 'sea' },
  { id: 'goodbye', label: '', place: 'Signal Hill', coords: '47.6° N · 52.7° W', km: 10652, scene: 'sea' },
];

/* ---------- frame tick ---------- */
type Tick = (time: number, scrollY: number) => void;
const ticks = new Set<Tick>();
export function onTick(f: Tick) {
  ticks.add(f);
  return () => { ticks.delete(f); };
}
export function runTicks(time: number, y: number) {
  ticks.forEach((f) => f(time, y));
}

/* ---------- DOM hooks the 3D world writes into ---------- */
export const voyage = {
  pinLayer: null as HTMLElement | null,
  pins: [] as (HTMLElement | null)[],
  summitPin: null as HTMLElement | null,
  climber: null as HTMLElement | null,
  active: 0,
};

/* ---------- scroll → stop mapping ---------- */
export type Range = { stop: Stop; a: number; b: number };
export type Where = { i: number; j: number; local: number; mix: number };

/** Each stop holds the camera while its section fills the screen ([a, b]); between b and the next a, we travel. */
export function measure(): Range[] {
  const vh = window.innerHeight;
  const out: Range[] = [];
  for (const stop of STOPS) {
    const el = document.getElementById(stop.id);
    if (!el) continue;
    const a = el.getBoundingClientRect().top + window.scrollY;
    out.push({ stop, a, b: Math.max(a, a + el.offsetHeight - vh) });
  }
  return out;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function locate(r: Range[], y: number): Where {
  if (!r.length) return { i: 0, j: 0, local: 0, mix: 0 };
  if (y <= r[0].b) return { i: 0, j: 0, local: r[0].b > r[0].a ? clamp01((y - r[0].a) / (r[0].b - r[0].a)) : 0, mix: 0 };
  for (let k = 0; k < r.length; k++) {
    const cur = r[k];
    if (y >= cur.a && y <= cur.b) return { i: k, j: k, local: cur.b > cur.a ? (y - cur.a) / (cur.b - cur.a) : 1, mix: 0 };
    const next = r[k + 1];
    if (next && y > cur.b && y < next.a) return { i: k, j: k + 1, local: 1, mix: (y - cur.b) / (next.a - cur.b) };
  }
  return { i: r.length - 1, j: r.length - 1, local: 1, mix: 0 };
}
