// Procedural ridgelines: fractal value noise, so mountains have natural,
// uneven outlines instead of straight-line polygons. Deterministic per seed,
// so the server and the browser draw exactly the same shape.

export function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function makeNoise(seed: number) {
  const r = rng(seed);
  const lattice = Array.from({ length: 512 }, () => r() * 2 - 1);
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    const a = lattice[((i % 512) + 512) % 512];
    const b = lattice[(((i + 1) % 512) + 512) % 512];
    return a + (b - a) * u;
  };
}

/** Fractal Brownian motion with a ridged first octave for sharper crests. */
export function makeFbm(seed: number, octaves = 6) {
  const n = makeNoise(seed);
  return (x: number) => {
    let amp = 1;
    let freq = 1;
    let sum = 0;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      let v = n(x * freq + o * 17.3);
      if (o < 2) v = 1 - Math.abs(v) * 2; // ridged: pointy peaks, rounded valleys
      sum += v * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.03;
    }
    return sum / norm;
  };
}

export type Pt = [number, number];

/** Sample a ridge across [0, width]. `shape(x)` gives the large-scale height (px above base). */
export function ridge(opts: {
  width: number;
  base: number;
  seed: number;
  amp: number;
  scale: number;
  step?: number;
  shape?: (x: number) => number;
}): Pt[] {
  const { width, base, seed, amp, scale, step = 6, shape = () => 0 } = opts;
  const f = makeFbm(seed);
  const pts: Pt[] = [];
  for (let x = -step; x <= width + step; x += step) {
    pts.push([x, base - shape(x) - f(x / scale) * amp]);
  }
  return pts;
}

/** Smooth path through points (midpoint quadratic). */
export function smoothLine(pts: Pt[]) {
  if (!pts.length) return '';
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const mx = (x + pts[i + 1][0]) / 2;
    const my = (y + pts[i + 1][1]) / 2;
    d += ` Q${x.toFixed(1)} ${y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
}

/** Closed silhouette: ridge on top, filled down to `bottom`. */
export function silhouette(pts: Pt[], bottom: number) {
  const first = pts[0];
  const last = pts[pts.length - 1];
  return `${smoothLine(pts)} L${last[0].toFixed(1)} ${bottom} L${first[0].toFixed(1)} ${bottom} Z`;
}

/** Snow layer: everything above a wavy snowline (clip it with the mountain). */
export function snowCap(width: number, snowline: (x: number) => number, seed: number) {
  const f = makeFbm(seed, 5);
  const pts: Pt[] = [];
  for (let x = 0; x <= width; x += 8) pts.push([x, snowline(x) + f(x / 40) * 26 + Math.sin(x / 11) * 4]);
  return `M0 -10 L${width} -10 ` + pts.reverse().map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' Z';
}

/** Gullies: short wandering strokes falling from the crest, for rock texture. */
export function gullies(pts: Pt[], count: number, seed: number, len = 160) {
  const r = rng(seed);
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const p = pts[Math.floor(r() * pts.length)];
    let x = p[0];
    let y = p[1] + 4;
    let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
    const segs = 4 + Math.floor(r() * 5);
    const dir = r() < 0.5 ? -1 : 1;
    for (let s = 0; s < segs; s++) {
      const nx = x + dir * (6 + r() * 16) * (r() < 0.25 ? -1 : 1);
      const ny = y + (len / segs) * (0.5 + r() * 0.9);
      const cx = (x + nx) / 2 + (r() - 0.5) * 18;
      d += ` Q${cx.toFixed(1)} ${((y + ny) / 2).toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)}`;
      x = nx; y = ny;
    }
    out.push(d);
  }
  return out;
}

/** Catmull-Rom spline through points, as an SVG path. */
export function spline(pts: Pt[], tension = 0.5) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1: Pt = [p1[0] + ((p2[0] - p0[0]) * tension) / 3, p1[1] + ((p2[1] - p0[1]) * tension) / 3];
    const c2: Pt = [p2[0] - ((p3[0] - p1[0]) * tension) / 3, p2[1] - ((p3[1] - p1[1]) * tension) / 3];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** Height of a ridge at x (linear interpolation of samples). */
export function heightAt(pts: Pt[], x: number) {
  for (let i = 0; i < pts.length - 1; i++) {
    if (x >= pts[i][0] && x <= pts[i + 1][0]) {
      const t = (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0]);
      return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
    }
  }
  return pts[pts.length - 1][1];
}
