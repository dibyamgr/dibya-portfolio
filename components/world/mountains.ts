// Height field for the Himalaya scene, plus the trail and the seven camps on it.
// Pure math (no three.js) so the camera, the mesh and the camp pins all agree.

function hash(ix: number, iz: number) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iz, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function noise2(x: number, z: number) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash(ix, iz), b = hash(ix + 1, iz), c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export const SUMMIT = { x: 0, z: -700 };
const START = { x: -560, z: 430 };

const PEAKS = [
  { x: 0, z: -700, h: 520, rx: 430, rz: 360 },
  { x: -680, z: -1020, h: 380, rx: 330, rz: 300 },
  { x: 640, z: -1120, h: 430, rx: 360, rz: 320 },
  { x: 1080, z: -520, h: 250, rx: 300, rz: 260 },
  { x: -1150, z: -380, h: 270, rx: 330, rz: 280 },
  { x: 220, z: -1800, h: 560, rx: 520, rz: 420 },
  { x: -420, z: -1900, h: 500, rx: 520, rz: 400 },
  { x: 1300, z: -1500, h: 420, rx: 500, rz: 380 },
  { x: -1400, z: -1300, h: 430, rx: 480, rz: 380 },
];

export function mtnHeight(x: number, z: number) {
  // ridged fractal relief gives sharp crests and gullies
  let r = 0, amp = 1, f = 1 / 430, norm = 0;
  for (let o = 0; o < 5; o++) {
    const n = noise2(x * f + o * 17.3, z * f - o * 9.1);
    const rn = 1 - Math.abs(n * 2 - 1);
    r += rn * rn * amp; norm += amp; amp *= 0.5; f *= 2.03;
  }
  r /= norm;
  let h = r * 200 - 30;
  for (const p of PEAKS) {
    const dx = (x - p.x) / p.rx, dz = (z - p.z) / p.rz;
    h += p.h * Math.exp(-(dx * dx + dz * dz));
  }
  // a spur the trail follows from the valley to the summit
  const sx = SUMMIT.x - START.x, sz = SUMMIT.z - START.z;
  const len2 = sx * sx + sz * sz;
  const s = Math.min(1, Math.max(0, ((x - START.x) * sx + (z - START.z) * sz) / len2));
  const px = START.x + sx * s, pz = START.z + sz * s;
  const d = Math.hypot(x - px, z - pz);
  h += 110 * s * Math.exp(-((d / 150) ** 2));
  // open valley floor towards the viewer
  const v = smooth(-50, 700, z);
  h = h * (1 - 0.8 * v) + 6 * v;
  return h;
}

/** Point on the trail, s in [0, 1] from the valley floor to the summit. */
export function trailAt(s: number): [number, number, number] {
  const x0 = START.x + (SUMMIT.x - START.x) * s;
  const z0 = START.z + (SUMMIT.z - START.z) * s;
  // wander side to side, less near the top
  const sx = SUMMIT.x - START.x, sz = SUMMIT.z - START.z;
  const l = Math.hypot(sx, sz);
  const wob = Math.sin(s * Math.PI * 2.6) * 80 * (1 - s) + Math.sin(s * 19) * 8 * (1 - s);
  const x = x0 + (-sz / l) * wob;
  const z = z0 + (sx / l) * wob;
  return [x, mtnHeight(x, z) + 1.6, z];
}

/** Where each camp sits along the trail (0 = valley, 1 = summit). */
export const campS = (n: number) => Array.from({ length: n }, (_, i) => 0.07 + (i * 0.78) / Math.max(1, n - 1));
export const camps = (n: number) => campS(n).map((s) => trailAt(s));
export const summit = (): [number, number, number] => [SUMMIT.x, mtnHeight(SUMMIT.x, SUMMIT.z), SUMMIT.z];
