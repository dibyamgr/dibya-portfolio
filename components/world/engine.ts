import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { BEAM_FRAG, BEAM_VERT, MIX_FRAG, MIX_VERT, SKY_FRAG, SKY_VERT, SNOW_FRAG, SNOW_VERT, TRAIL_FRAG, TRAIL_VERT, WATER_FRAG, WATER_VERT } from './shaders';
import { campS, camps as campPoints, mtnHeight, noise2, summit as summitPoint, trailAt } from './mountains';
import { locate, measure, onTick, voyage, type Range, type SceneKind } from '@/lib/voyage';
import { camps as campData } from '@/lib/data';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const C = (hex: string) => new THREE.Color(hex);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const N_CAMPS = campData.length;
const CAMP_S = campS(N_CAMPS);

/* ---------------- palettes ---------------- */
type Pal = {
  top: THREE.Color; mid: THREE.Color; horizon: THREE.Color; below: THREE.Color; fog: THREE.Color;
  deep: THREE.Color; shallow: THREE.Color; sun: THREE.Color; cloudLit: THREE.Color; cloudShade: THREE.Color; hemi: THREE.Color;
  sunDir: THREE.Vector3; aurora: number; stars: number; clouds: number; sunAmt: number; light: number; reflect: number; fogNear: number; fogFar: number;
};
type PalIn = { [K in keyof Pal]: Pal[K] extends THREE.Color ? string : Pal[K] };
const pal = (o: PalIn): Pal => {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o)) out[k] = typeof v === 'string' ? C(v) : v instanceof THREE.Vector3 ? v.clone() : v;
  return out as Pal;
};
const clonePal = (p: Pal): Pal => {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(p)) out[k] = v instanceof THREE.Color || v instanceof THREE.Vector3 ? v.clone() : v;
  return out as Pal;
};
const NIGHT_DIR = V(-0.55, 0.62, 0.3).normalize();
const NIGHT_SEA = pal({ top: '#14161c', mid: '#1f1f26', horizon: '#34303a', below: '#1e2430', fog: '#262a36', deep: '#04182a', shallow: '#0b3350', sun: '#9fb4ff', cloudLit: '#3a3f52', cloudShade: '#1b1e28', hemi: '#4f7290', sunDir: NIGHT_DIR, aurora: 1, stars: 1, clouds: 0.12, sunAmt: 0, light: 1, reflect: 0.75, fogNear: 160, fogFar: 1250 });
const NIGHT_MTN = pal({ top: '#090e1a', mid: '#111a2e', horizon: '#27324a', below: '#1c2436', fog: '#1d2638', deep: '#04182a', shallow: '#0b3350', sun: '#9fb4ff', cloudLit: '#2a3550', cloudShade: '#121a2c', hemi: '#4f7290', sunDir: NIGHT_DIR, aurora: 0.85, stars: 1, clouds: 0.1, sunAmt: 0, light: 1, reflect: 0.75, fogNear: 700, fogFar: 3600 });
const NOON = pal({ top: '#2f6fd0', mid: '#7fb0ea', horizon: '#d4e7f7', below: '#7da9c9', fog: '#cfe2f2', deep: '#0f4f80', shallow: '#2b86b8', sun: '#fff6dc', cloudLit: '#ffffff', cloudShade: '#a9bed6', hemi: '#bcd7f0', sunDir: V(0.35, 0.78, -0.5).normalize(), aurora: 0, stars: 0, clouds: 0.85, sunAmt: 1, light: 2.2, reflect: 0.85, fogNear: 220, fogFar: 1700 });
const GOLDEN = pal({ top: '#3f6cbf', mid: '#98b3dc', horizon: '#f4d6a2', below: '#7e94ad', fog: '#ead7b6', deep: '#1b4c78', shallow: '#3a7ea6', sun: '#ffd590', cloudLit: '#fff0d2', cloudShade: '#bf9f8a', hemi: '#d8c9b0', sunDir: V(0.25, 0.3, -1).normalize(), aurora: 0, stars: 0, clouds: 0.75, sunAmt: 1, light: 1.9, reflect: 0.9, fogNear: 220, fogFar: 1600 });
const SUNSET = pal({ top: '#262b5e', mid: '#7a4c86', horizon: '#ff9558', below: '#4c3552', fog: '#d4876c', deep: '#2a2c58', shallow: '#5a4a7a', sun: '#ff7f45', cloudLit: '#ffb287', cloudShade: '#6e4364', hemi: '#c48aa0', sunDir: V(0.12, 0.035, -1).normalize(), aurora: 0, stars: 0.15, clouds: 0.7, sunAmt: 1.2, light: 1.2, reflect: 0.95, fogNear: 200, fogFar: 1500 });
const DAY_MTN = pal({ top: '#2c63c2', mid: '#78a7e2', horizon: '#cfe1f3', below: '#8ea9c4', fog: '#bfd4ea', deep: '#0f4f80', shallow: '#2b86b8', sun: '#fff6dc', cloudLit: '#ffffff', cloudShade: '#a9bed6', hemi: '#bcd7f0', sunDir: V(0.45, 0.62, -0.6).normalize(), aurora: 0, stars: 0, clouds: 0.6, sunAmt: 1, light: 2.4, reflect: 0.85, fogNear: 900, fogFar: 4200 });

function lerpPal(out: Pal, a: Pal, b: Pal, k: number) {
  for (const key of Object.keys(a) as (keyof Pal)[]) {
    const va = a[key], vb = b[key], o = out[key];
    if (va instanceof THREE.Color) (o as THREE.Color).copy(va).lerp(vb as THREE.Color, k);
    else if (va instanceof THREE.Vector3) (o as THREE.Vector3).copy(va).lerp(vb as THREE.Vector3, k).normalize();
    else (out as unknown as Record<string, number>)[key] = (va as number) + ((vb as number) - (va as number)) * k;
  }
  return out;
}

/** Light mode: noon at the top of the page, golden hour in the middle, sunset at the end. */
function dayPal(out: Pal, p: number, mtn: boolean) {
  if (mtn) return lerpPal(out, DAY_MTN, DAY_MTN, 0);
  if (p < 0.55) return lerpPal(out, NOON, GOLDEN, ease(clamp01(p / 0.55)));
  return lerpPal(out, GOLDEN, SUNSET, ease(clamp01((p - 0.55) / 0.38)));
}

/* ---------------- camera stops (sea) ---------------- */
type SeaKey = { p0: THREE.Vector3; l0: THREE.Vector3; p1: THREE.Vector3; l1: THREE.Vector3; shift: number };
const SEA: Record<string, SeaKey> = {
  top: { p0: V(0, 4.2, 26), l0: V(22, 6, -170), p1: V(-3, 3.6, -4), l1: V(22, 10, -170), shift: 0.16 },
  skills: { p0: V(-10, 24, 70), l0: V(40, 10, -320), p1: V(-20, 22, 40), l1: V(50, 12, -340), shift: 0 },
  built: { p0: V(-60, 26, -40), l0: V(30, 12, -420), p1: V(-40, 22, -90), l1: V(40, 14, -470), shift: 0 },
  basecamp: { p0: V(-26, 5, -12), l0: V(30, 5, -110), p1: V(-16, 4.6, -30), l1: V(36, 6, -120), shift: 0 },
  kind: { p0: V(-50, 9, -140), l0: V(80, 12, -420), p1: V(-60, 9, -180), l1: V(80, 14, -460), shift: 0 },
  learning: { p0: V(-80, 34, -200), l0: V(120, 18, -700), p1: V(-60, 30, -250), l1: V(120, 20, -720), shift: 0 },
  dispatches: { p0: V(-40, 7, -300), l0: V(80, 14, -560), p1: V(-50, 9, -340), l1: V(80, 20, -560), shift: 0 },
  signal: { p0: V(-95, 12, -405), l0: V(30, 40, -560), p1: V(-85, 14, -425), l1: V(30, 44, -560), shift: 0.12 },
  goodbye: { p0: V(-95, 18, -420), l0: V(30, 110, -640), p1: V(-95, 22, -425), l1: V(30, 200, -700), shift: 0 },
};

/* ---------------- helpers ---------------- */
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.18, 'rgba(255,255,255,.6)');
  gr.addColorStop(0.45, 'rgba(255,255,255,.14)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function h3(x: number, y: number, z: number, s: number) {
  let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(s, 2654435761)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

/** Faceted rock/ice: a displaced icosahedron with per-face tint. */
function lumpGeometry(seed: number, detail: number, base: THREE.Color, tabular = false, squash = 0.45, spread = 0.36) {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = h3(Math.round(v.x * 997), Math.round(v.y * 997), Math.round(v.z * 997), seed);
    v.multiplyScalar(0.74 + n * 0.5);
    if (v.y < 0) v.y *= squash;
    if (tabular && v.y > 0.5) v.y = 0.5 + (v.y - 0.5) * 0.3;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  const col = new Float32Array(p.count * 3);
  const tmp = new THREE.Color();
  for (let f = 0; f < p.count; f += 3) {
    tmp.copy(base).multiplyScalar(1 - spread / 2 + h3(f, seed, 7, 3) * spread);
    for (let j = 0; j < 3; j++) { col[(f + j) * 3] = tmp.r; col[(f + j) * 3 + 1] = tmp.g; col[(f + j) * 3 + 2] = tmp.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

function heightField(w: number, d: number, sx: number, sz: number, height: (x: number, z: number) => number, paint: (y: number, ny: number, x: number, z: number) => THREE.Color, ox = 0, oz = 0) {
  const g = new THREE.PlaneGeometry(w, d, sx, sz);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i) + ox, p.getZ(i) + oz));
  const flat = g.toNonIndexed();
  g.dispose();
  flat.computeVertexNormals();
  const fp = flat.attributes.position as THREE.BufferAttribute;
  const fn = flat.attributes.normal as THREE.BufferAttribute;
  const col = new Float32Array(fp.count * 3);
  for (let f = 0; f < fp.count; f += 3) {
    const y = (fp.getY(f) + fp.getY(f + 1) + fp.getY(f + 2)) / 3;
    const x = (fp.getX(f) + fp.getX(f + 1) + fp.getX(f + 2)) / 3 + ox;
    const z = (fp.getZ(f) + fp.getZ(f + 1) + fp.getZ(f + 2)) / 3 + oz;
    const c = paint(y, fn.getY(f), x, z);
    for (let j = 0; j < 3; j++) { col[(f + j) * 3] = c.r; col[(f + j) * 3 + 1] = c.g; col[(f + j) * 3 + 2] = c.b; }
  }
  flat.setAttribute('color', new THREE.BufferAttribute(col, 3));
  flat.translate(ox, 0, oz);
  return flat;
}

/* ============================================================ */

export function createWorld(host: HTMLElement) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: !small, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.5, 9000);
  const fog = new THREE.Fog(NIGHT_SEA.fog.clone(), NIGHT_SEA.fogNear, NIGHT_SEA.fogFar);
  scene.fog = fog;

  /* ---- sky ---- */
  const skyU = {
    uTime: { value: 0 }, uAurora: { value: 1 }, uBoost: { value: 0 }, uStars: { value: 1 },
    uTop: { value: C('#000') }, uMid: { value: C('#000') }, uHorizon: { value: C('#000') }, uBelow: { value: C('#000') },
    uAurA: { value: C('#2fe08a') }, uAurB: { value: C('#3a8fa0') },
    uSunDir: { value: V(0, 1, 0) }, uSunColor: { value: C('#fff') }, uSun: { value: 0 },
    uClouds: { value: 0 }, uCloudLit: { value: C('#fff') }, uCloudShade: { value: C('#888') }, uWish: { value: 0 },
  };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), new THREE.ShaderMaterial({ uniforms: skyU, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false }));
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);

  /* ---- lights ---- */
  const hemi = new THREE.HemisphereLight(C('#5b7d97'), C('#0b0e12'), 1.15);
  const sunLight = new THREE.DirectionalLight(C('#cdd8ff'), 1.7);
  const auroraLight = new THREE.DirectionalLight(C('#3fe29a'), 0.55);
  auroraLight.position.set(40, 160, -600);
  scene.add(hemi, sunLight, auroraLight);
  const moonTint = C('#cdd8ff');

  const glow = glowTexture();

  /* ================= SEA ================= */
  const sea = new THREE.Group();
  scene.add(sea);

  const rtScale = small ? 0.35 : 0.5;
  const ripples = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -100, 0));
  const water = new Reflector(new THREE.PlaneGeometry(9000, 9000), {
    textureWidth: 512, textureHeight: 512, clipBias: 0.003, multisample: 0, color: 0xffffff,
    shader: {
      name: 'Sea',
      uniforms: {
        color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
        uTime: { value: 0 }, uDeep: { value: C('#000') }, uShallow: { value: C('#000') }, uFog: { value: C('#000') }, uFogNear: { value: 100 }, uFogFar: { value: 1000 }, uReflect: { value: 0.8 },
        uLampPos: { value: V(0, 0, 0) }, uLampColor: { value: C('#ffcf8a') }, uSunDir: { value: V(0, 1, 0) }, uSunColor: { value: C('#fff') }, uGlint: { value: C('#9fdcf0') },
        uRip: { value: ripples },
      },
      vertexShader: WATER_VERT, fragmentShader: WATER_FRAG,
    },
  });
  water.rotation.x = -Math.PI / 2;
  sea.add(water);
  const waterU = (water.material as THREE.ShaderMaterial).uniforms;
  // the clone in Reflector copies the array: point back at our live vectors
  waterU.uRip.value = ripples;
  let ripI = 0;
  const addRipple = (x: number, z: number, amp: number, at: number) => {
    ripples[ripI].set(x, z, at, amp);
    ripI = (ripI + 1) % ripples.length;
  };

  // icebergs
  const bergMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: C('#0b1626') });
  const bergs: { m: THREE.Mesh; bob: number }[] = [];
  const iceC = C('#6d93bd');
  const addBerg = (x: number, z: number, sx: number, sy: number, sz: number, seed: number, detail = 1, tab = false, ry = 0) => {
    const m = new THREE.Mesh(lumpGeometry(seed, detail, iceC, tab), bergMat);
    m.position.set(x, 0, z);
    m.scale.set(sx, sy, sz);
    m.rotation.y = ry;
    sea.add(m);
    bergs.push({ m, bob: seed * 1.3 });
  };
  addBerg(36, -96, 19, 14, 12, 3, 2, false, 0.3);
  addBerg(54, -102, 13, 9, 10, 11, 2, true, 1.1);
  addBerg(22, -90, 10, 6.5, 9, 17, 1, false, 2);
  addBerg(-8, -70, 7, 4.2, 6, 5, 1, true);
  addBerg(3, -55, 3, 1.8, 2.6, 8, 1);
  addBerg(-50, -46, 12, 8, 10, 21, 2, false, 0.7);
  addBerg(92, -205, 9, 6, 8, 31, 1, true);
  addBerg(-92, -262, 14, 8, 10, 41, 2);
  addBerg(170, -330, 10, 7, 9, 51, 1);
  addBerg(-28, -385, 8, 5, 7, 61, 1, true);
  addBerg(40, -760, 22, 12, 14, 71, 2);
  addBerg(-220, -620, 18, 10, 12, 81, 1, true);
  addBerg(260, -560, 14, 9, 10, 91, 1);

  // the headland: layered sea cliffs, a grassy top, boulders at the waterline
  const HL = { x: 60, z: -560 };
  const headH = (x: number, z: number) => {
    const dx = (x - HL.x) / 235, dz = (z - HL.z) / 118;
    const wob = (noise2(x * 0.018, z * 0.018) - 0.5) * 0.42 + (noise2(x * 0.07, z * 0.07) - 0.5) * 0.12;
    const r = Math.sqrt(dx * dx + dz * dz) + wob;
    const tt = clamp01((r - 0.7) / 0.2);
    const cliff = 1 - tt * tt * (3 - 2 * tt);
    const top = 34 + (noise2(x * 0.025 + 4, z * 0.025) - 0.5) * 16 + Math.max(0, 1 - Math.hypot(x - 40, z + 540) / 90) * 7;
    let h = cliff * top;
    // strata: the face steps down in ledges
    if (cliff < 0.98 && cliff > 0.02) h = Math.floor(h / 5) * 5 + (h % 5) * 0.35;
    h += cliff * (noise2(x * 0.06, z * 0.06) - 0.5) * 3;
    return h - 5;
  };
  const rockA = C('#3a3d44'), rockB = C('#4b4a4c'), rockC = C('#2c2f35'), grass = C('#3f4a3c'), grassLit = C('#566650');
  const head = new THREE.Mesh(
    heightField(600, 320, small ? 80 : 130, small ? 44 : 72, headH, (y, ny, x, z) => {
      const j = 0.86 + noise2(x * 0.35, z * 0.35) * 0.28;
      if (ny > 0.82 && y > 18) return (noise2(x * 0.05, z * 0.05) > 0.5 ? grassLit : grass).clone().multiplyScalar(j);
      const band = Math.sin(y * 0.9 + noise2(x * 0.04, z * 0.04) * 4);
      const c = band > 0.35 ? rockB : band < -0.4 ? rockC : rockA;
      return c.clone().multiplyScalar(j * (y < 2 ? 0.7 : 1));
    }, HL.x, HL.z),
    new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  );
  sea.add(head);
  const boulderMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + h3(i, 1, 2, 3) * 0.3;
    const rx = HL.x + Math.cos(a) * 228 * (0.92 + h3(i, 4, 5, 6) * 0.12);
    const rz = HL.z + Math.sin(a) * 115 * (0.92 + h3(i, 7, 8, 9) * 0.12);
    if (rz < HL.z - 50) continue; // only the side we see
    const s = 3 + h3(i, 2, 2, 2) * 6;
    const b = new THREE.Mesh(lumpGeometry(100 + i, 1, rockA, false, 0.6, 0.5), boulderMat);
    b.position.set(rx, -0.5, rz);
    b.scale.set(s * 1.3, s * 0.8, s);
    b.rotation.y = a;
    sea.add(b);
  }

  // distant coast, hazy in the fog
  const coastH = (x: number, z: number) => {
    const back = clamp01((-z - 880) / 120);
    return back * (16 + noise2(x * 0.006, 1.3) * 70 + noise2(x * 0.03, z * 0.03) * 12) - 4;
  };
  const coast = new THREE.Mesh(
    heightField(4200, 260, 140, 10, coastH, (y, ny, x, z) => C('#3b4862').multiplyScalar(0.85 + noise2(x * 0.1, z * 0.1) * 0.3), 0, -1000),
    new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  );
  sea.add(coast);

  // lighthouse
  const LX = 40, LZ = -540;
  const baseY = headH(LX, LZ);
  const lh = new THREE.Group();
  lh.position.set(LX, baseY - 1, LZ);
  const white = new THREE.MeshLambertMaterial({ color: C('#d8dce2'), flatShading: true });
  const red = new THREE.MeshLambertMaterial({ color: C('#8e2b2b'), flatShading: true });
  const dark = new THREE.MeshLambertMaterial({ color: C('#1a1d22'), flatShading: true });
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.5, 15, 12), white); tower.position.y = 7.5;
  const band1 = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.2, 2.4, 12), red); band1.position.y = 9;
  const band2 = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.4, 2.4, 12), red); band2.position.y = 4;
  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.5, 12), dark); gallery.position.y = 15.2;
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 2.2, 10), new THREE.MeshBasicMaterial({ color: C('#ffe2b0') })); lamp.position.y = 16.6;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 2, 10), dark); roof.position.y = 18.7;
  const keeper = new THREE.Mesh(new THREE.BoxGeometry(5, 3.4, 4), white); keeper.position.set(4.2, 1.7, 1.5);
  const keeperRoof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2, 4), red); keeperRoof.position.set(4.2, 4.4, 1.5); keeperRoof.rotation.y = Math.PI / 4;
  lh.add(tower, band1, band2, gallery, lamp, roof, keeper, keeperRoof);
  sea.add(lh);
  const lampPos = V(LX, baseY - 1 + 16.6, LZ);
  waterU.uLampPos.value.copy(lampPos);

  const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: C('#ffe0a8'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  lampGlow.position.copy(lampPos);
  lampGlow.scale.setScalar(26);
  sea.add(lampGlow);
  const lampLight = new THREE.PointLight(C('#ffd49a'), 900, 0, 2);
  lampLight.position.copy(lampPos).add(V(0, 2, 0));
  sea.add(lampLight);

  const beamGeo = new THREE.ConeGeometry(16, 320, 28, 1, true);
  beamGeo.translate(0, -160, 0);
  beamGeo.rotateZ(Math.PI / 2);
  const beamU = { uColor: { value: C('#ffe6bf') }, uIntensity: { value: 0.32 } };
  const beam = new THREE.Mesh(beamGeo, new THREE.ShaderMaterial({ uniforms: beamU, vertexShader: BEAM_VERT, fragmentShader: BEAM_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  const beamPivot = new THREE.Group();
  beamPivot.position.copy(lampPos);
  beam.rotation.z = -0.04;
  beamPivot.add(beam);
  sea.add(beamPivot);

  // birds (light mode): a loose flock of flapping V's
  const birdGeo = new THREE.BufferGeometry();
  birdGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1.2, 0.25, 0, 0, 0, 0.3, 0, 0, -0.3, 1.2, 0.25, 0, 0, 0, -0.3, 0, 0, 0.3]), 3));
  const birdMat = new THREE.MeshBasicMaterial({ color: C('#2a2a38'), side: THREE.DoubleSide, fog: false });
  const flock = new THREE.Group();
  const birds: { m: THREE.Mesh; off: THREE.Vector3; ph: number }[] = [];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(birdGeo, birdMat);
    const off = V(-Math.floor(i / 2) * 6, Math.sin(i * 1.7) * 2.5, (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 5);
    m.scale.setScalar(2.4 + h3(i, 9, 9, 9));
    m.position.copy(off);
    flock.add(m);
    birds.push({ m, off, ph: i * 0.7 });
  }
  flock.visible = false;
  scene.add(flock);

  /* ================= MOUNTAINS ================= */
  const mtn = new THREE.Group();
  mtn.visible = false;
  scene.add(mtn);

  const snowC = C('#dde6f2'), snowShade = C('#a9b9d2'), rockM1 = C('#2c364a'), rockM2 = C('#43506a'), lowC = C('#24302e');
  const segs = small ? 150 : 210;
  const terrain = new THREE.Mesh(
    heightField(5200, 5200, segs, segs, mtnHeight, (y, ny, x, z) => {
      const line = 230 + (noise2(x * 0.004, z * 0.004) - 0.5) * 120;
      const j = 0.88 + noise2(x * 0.05, z * 0.05) * 0.24;
      let c: THREE.Color;
      if ((y > line && ny > 0.5) || y > 470) c = (ny > 0.72 ? snowC : snowShade).clone();
      else if (y < 40) c = lowC.clone().lerp(rockM1, clamp01(y / 40));
      else c = (ny < 0.62 ? rockM1 : rockM2).clone();
      return c.multiplyScalar(j);
    }, 0, -900),
    new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  );
  mtn.add(terrain);

  const campPos = campPoints(N_CAMPS).map(([x, y, z]) => V(x, y, z));
  const [sx, sy, sz] = summitPoint();
  const summitPos = V(sx, sy, sz);

  const trailPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 240; i++) { const [x, y, z] = trailAt(i / 240); trailPts.push(V(x, y + 0.6, z)); }
  const trailU = { uProgress: { value: 0 }, uTime: { value: 0 }, uLit: { value: C('#8ff0d6') }, uDim: { value: C('#c9d6f0') } };
  const trail = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trailPts), 600, 0.7, 5, false),
    new THREE.ShaderMaterial({ uniforms: trailU, vertexShader: TRAIL_VERT, fragmentShader: TRAIL_FRAG, transparent: true, depthWrite: false }),
  );
  mtn.add(trail);

  const tentMat = new THREE.MeshLambertMaterial({ color: C('#e2d6bd'), emissive: C('#3a3020'), flatShading: true });
  const campGlows: THREE.Sprite[] = [];
  campPos.forEach((p, i) => {
    const tent = new THREE.Mesh(new THREE.ConeGeometry(3.4, 4.4, 4), tentMat);
    tent.position.copy(p).add(V(0, 2, 0));
    tent.rotation.y = i * 0.7;
    const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: C('#ffe2b0'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    g.position.copy(p).add(V(0, 4, 0));
    g.scale.setScalar(22);
    campGlows.push(g);
    mtn.add(tent, g);
  });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 14, 6), new THREE.MeshBasicMaterial({ color: C('#e8ecf2') }));
  pole.position.copy(summitPos).add(V(0, 7, 0));
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshBasicMaterial({ color: C('#8ff0d6'), side: THREE.DoubleSide }));
  flag.position.copy(summitPos).add(V(4, 11.5, 0));
  mtn.add(pole, flag);

  const SN = small ? 900 : 2200;
  const box = V(700, 420, 700);
  const snowGeo = new THREE.BufferGeometry();
  const sp = new Float32Array(SN * 3), ss = new Float32Array(SN);
  for (let i = 0; i < SN; i++) { sp[i * 3] = Math.random() * box.x; sp[i * 3 + 1] = Math.random() * box.y; sp[i * 3 + 2] = Math.random() * box.z; ss[i] = Math.random(); }
  snowGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  snowGeo.setAttribute('aSeed', new THREE.BufferAttribute(ss, 1));
  const snowU = { uTime: { value: 0 }, uSize: { value: small ? 2.4 : 3 }, uBox: { value: box } };
  const snow = new THREE.Points(snowGeo, new THREE.ShaderMaterial({ uniforms: snowU, vertexShader: SNOW_VERT, fragmentShader: SNOW_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  snow.frustumCulled = false;
  mtn.add(snow);

  const ground = (p: THREE.Vector3, clear: number) => { const h = mtnHeight(p.x, p.z) + clear; if (p.y < h) p.y = h; return p; };
  const mKeys: { pos: THREE.Vector3; look: THREE.Vector3; s: number }[] = [{ pos: V(-420, 620, 1500), look: V(-60, 300, -600), s: 0 }];
  campPos.forEach((c, i) => {
    const back = V(c.x - summitPos.x, 0, c.z - summitPos.z).normalize();
    const side = V(-back.z, 0, back.x);
    const pos = c.clone().addScaledVector(back, 300 - i * 12).addScaledVector(side, 170 - i * 10).add(V(0, 110 + i * 8, 0));
    const look = c.clone().lerp(summitPos, 0.05);
    look.y = c.y + 6;
    mKeys.push({ pos: ground(pos, 30), look, s: CAMP_S[i] });
  });
  mKeys.push({ pos: ground(summitPos.clone().add(V(230, 60, 300)), 30), look: summitPos.clone().add(V(-20, -20, 0)), s: 1 });

  let climbF = -1;
  const mtnPose = (local: number, pos: THREE.Vector3, look: THREE.Vector3) => {
    const f = clamp01(local) * (mKeys.length - 1);
    const i0 = Math.min(mKeys.length - 2, Math.floor(f));
    const e = ease(clamp01((f - i0 - 0.15) / 0.7));
    const a = mKeys[i0], b = mKeys[i0 + 1];
    pos.lerpVectors(a.pos, b.pos, e);
    look.lerpVectors(a.look, b.look, e);
    ground(pos, 22);
    trailU.uProgress.value = a.s + (b.s - a.s) * e;
    climbF = f;
  };
  const seaPose = (id: string, local: number, pos: THREE.Vector3, look: THREE.Vector3) => {
    const k = SEA[id] ?? SEA.top;
    const e = ease(clamp01(local));
    pos.lerpVectors(k.p0, k.p1, e);
    look.lerpVectors(k.l0, k.l1, e);
    return k.shift;
  };
  const poseFor = (r: Range, local: number, P: THREE.Vector3, L: THREE.Vector3) => {
    if (r.stop.scene === 'mtn') { mtnPose(local, P, L); return 0.17; }
    return seaPose(r.stop.id, local, P, L);
  };

  /* ================= render targets for the dissolve ================= */
  const rtA = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  const rtB = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  const mixU = { tA: { value: rtA.texture }, tB: { value: rtB.texture }, uMix: { value: 0 }, uTime: { value: 0 }, uMist: { value: C('#c9d3e2') } };
  const mixScene = new THREE.Scene();
  const mixQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: mixU, vertexShader: MIX_VERT, fragmentShader: MIX_FRAG, depthTest: false, depthWrite: false }));
  mixQuad.frustumCulled = false;
  mixScene.add(mixQuad);
  const mixCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  /* ================= sizing ================= */
  let ranges: Range[] = [];
  let W = 0, H = 0;
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (w === W && Math.abs(h - H) < 120 && W) return;
    W = w; H = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const pr = renderer.getPixelRatio();
    water.getRenderTarget().setSize(Math.round(w * pr * rtScale), Math.round(h * pr * rtScale));
    rtA.setSize(Math.round(w * pr), Math.round(h * pr));
    rtB.setSize(Math.round(w * pr), Math.round(h * pr));
    ranges = measure();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  /* ================= touch: water ripples, aurora flares, birds ================= */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane(V(0, 1, 0), 0);
  const hit = V(0, 0, 0);
  let now = 0, boost = 0, curKind: SceneKind = 'sea', lastTrail = 0, wishAt = -100, birdsAt = -100;
  let dayK = document.documentElement.dataset.theme === 'day' ? 1 : 0;
  const blocked = (t: EventTarget | null) => !!(t as Element | null)?.closest?.('a,button,input,textarea,select,label,[role="button"],.voyage-card,.panel,.pcard,.post,.form,.social,.modal,.nav,.compass-hud,.radio,.edu-card,.postcard,.cert,.skill-card,.side-card,.slider');
  const worldPoint = (e: PointerEvent) => {
    ndc.set((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.ray.direction.y < -0.02 && ray.ray.intersectPlane(plane, hit) ? hit : null;
  };
  const onDown = (e: PointerEvent) => {
    if (blocked(e.target) || curKind !== 'sea') return;
    const p = worldPoint(e);
    if (p && p.distanceTo(camera.position) < 900) {
      addRipple(p.x, p.z, 1, now);
      window.dispatchEvent(new CustomEvent('voyage:touch', { detail: { kind: 'water' } }));
    } else {
      boost = 1;
      if (dayK > 0.5) birdsAt = now;
      window.dispatchEvent(new CustomEvent('voyage:touch', { detail: { kind: 'sky' } }));
    }
  };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e: PointerEvent) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    if (curKind !== 'sea' || now - lastTrail < 0.18 || e.pointerType !== 'mouse' || blocked(e.target)) return;
    const p = worldPoint(e);
    if (p && p.distanceTo(camera.position) < 260) { addRipple(p.x, p.z, 0.28, now); lastTrail = now; }
  };
  const onWish = () => { wishAt = now; birdsAt = now; };
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('voyage:wish', onWish);

  /* ================= per-frame ================= */
  const posA = V(0, 0, 0), lookA = V(0, 0, 0), posB = V(0, 0, 0), lookB = V(0, 0, 0);
  const right = V(0, 0, 0), upv = V(0, 1, 0), fwd = V(0, 0, 0), proj = V(0, 0, 0), tmpV = V(0, 0, 0);
  const cur = clonePal(NIGHT_SEA), dayTmp = clonePal(NOON), mist = C('#e8eef6');
  let frame = 0, last = performance.now(), climberX = -1, climberY = -1, pageP = 0;

  /** Point the camera, set the palette and visibility for one world. */
  const setup = (kind: SceneKind, pos: THREE.Vector3, look: THREE.Vector3, shift: number, t: number) => {
    const isMtn = kind === 'mtn';
    sea.visible = !isMtn;
    mtn.visible = isMtn;
    flock.visible = !isMtn && dayK > 0.4;

    lerpPal(cur, isMtn ? NIGHT_MTN : NIGHT_SEA, dayPal(dayTmp, pageP, isMtn), dayK);
    skyU.uTop.value.copy(cur.top); skyU.uMid.value.copy(cur.mid); skyU.uHorizon.value.copy(cur.horizon); skyU.uBelow.value.copy(cur.below);
    skyU.uAurora.value = cur.aurora; skyU.uStars.value = cur.stars; skyU.uTime.value = t; skyU.uBoost.value = boost * (1 - dayK);
    skyU.uSunDir.value.copy(cur.sunDir); skyU.uSunColor.value.copy(cur.sun); skyU.uSun.value = cur.sunAmt * (1 + boost * 0.6 * dayK);
    skyU.uClouds.value = cur.clouds; skyU.uCloudLit.value.copy(cur.cloudLit); skyU.uCloudShade.value.copy(cur.cloudShade);
    fog.color.copy(cur.fog); fog.near = cur.fogNear; fog.far = cur.fogFar;
    waterU.uFog.value.copy(cur.fog); waterU.uFogNear.value = cur.fogNear; waterU.uFogFar.value = cur.fogFar;
    waterU.uDeep.value.copy(cur.deep); waterU.uShallow.value.copy(cur.shallow); waterU.uReflect.value = cur.reflect;
    waterU.uSunDir.value.copy(cur.sunDir); waterU.uSunColor.value.copy(cur.sun).multiplyScalar(dayK); waterU.uTime.value = t;
    hemi.color.copy(cur.hemi);
    hemi.intensity = 1.1 + dayK * 0.6;
    sunLight.color.copy(cur.sun).lerp(moonTint, 1 - dayK);
    sunLight.position.copy(cur.sunDir).multiplyScalar(500);
    sunLight.intensity = 1.7 * cur.light;
    auroraLight.intensity = 0.55 * (1 - dayK) * (1 + boost);
    renderer.toneMappingExposure = 1.25 - dayK * 0.12;
    birdMat.color.set(pageP > 0.7 ? '#2a1f2e' : '#2e3442');

    fwd.subVectors(look, pos).normalize();
    right.crossVectors(fwd, upv).normalize();
    const amp = isMtn ? 9 : 1.4;
    tmpV.copy(pos).addScaledVector(right, mouse.sx * amp + Math.sin(t * 0.21) * amp * 0.25);
    tmpV.y += -mouse.sy * amp * 0.5 + Math.sin(t * 0.33) * amp * 0.12;
    if (!isMtn && tmpV.y < 2.2) tmpV.y = 2.2;
    camera.position.copy(tmpV);
    camera.lookAt(look);
    const wide = W >= 1080, narrow = W < 760;
    camera.setViewOffset(W, H, wide ? -W * shift : 0, narrow ? H * (shift > 0 ? 0.2 : 0.1) : 0, W, H);
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
  };

  const tick = (time: number, y: number) => {
    if (document.hidden || !ranges.length) return;
    const nowMs = performance.now();
    const dt = Math.min(0.05, (nowMs - last) / 1000);
    last = nowMs;
    if (++frame % 30 === 0) ranges = measure();
    const t = reduce ? 14 : time / 1000;
    now = time / 1000;
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    pageP = maxY > 0 ? clamp01(y / maxY) : 0;

    const dayTarget = document.documentElement.dataset.theme === 'day' ? 1 : 0;
    dayK += (dayTarget - dayK) * (1 - Math.exp(-dt * 3));
    boost *= Math.exp(-dt * 0.7);
    mouse.sx += (mouse.x - mouse.sx) * (1 - Math.exp(-dt * 3));
    mouse.sy += (mouse.y - mouse.sy) * (1 - Math.exp(-dt * 3));

    beamPivot.rotation.y = t * 0.55;
    beamU.uIntensity.value = 0.32 * (1 - dayK * 0.85);
    lampGlow.material.opacity = (0.85 + Math.sin(t * 2.2) * 0.15) * (1 - dayK * 0.6);
    bergs.forEach((b) => { b.m.position.y = Math.sin(t * 0.5 + b.bob) * 0.18; b.m.rotation.z = Math.sin(t * 0.35 + b.bob) * 0.008; });
    trailU.uTime.value = t;
    snowU.uTime.value = t;
    flag.rotation.y = Math.sin(t * 2) * 0.25;
    skyU.uWish.value = now - wishAt < 2.4 ? (now - wishAt) / 2.4 : 0;
    mixU.uTime.value = t;

    // birds glide across the sky; a wish or a tap on the sky sends a flock right past you
    const fresh = now - birdsAt < 10;
    const bt = fresh ? (now - birdsAt) / 10 : (t * 0.03) % 1;
    if (fresh) flock.position.set(camera.position.x - 160 + bt * 320, camera.position.y + 26 + Math.sin(bt * 4) * 5, camera.position.z - 120);
    else flock.position.set(-500 + bt * 1000, 85 + Math.sin(bt * 6) * 6, -600);
    birds.forEach((b) => { b.m.rotation.z = Math.sin(now * 8 + b.ph) * 0.45; b.m.position.y = b.off.y + Math.sin(now * 1.3 + b.ph) * 0.8; });

    const w = locate(ranges, y);
    const A = ranges[w.i], B = ranges[w.j];
    climbF = -1;
    let kind: SceneKind = A.stop.scene;
    let dissolve = -1;

    if (w.i === w.j) {
      setup(kind, posA, lookA, poseFor(A, w.local, posA, lookA), t);
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    } else if (A.stop.scene === B.stop.scene) {
      const e = ease(w.mix);
      const s1 = poseFor(A, 1, posA, lookA);
      const s2 = poseFor(B, 0, posB, lookB);
      posA.lerp(posB, e); lookA.lerp(lookB, e);
      setup(kind, posA, lookA, s1 + (s2 - s1) * e, t);
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    } else {
      // two worlds: render both and dissolve through a drifting bank of cloud
      dissolve = w.mix;
      const m = ease(w.mix);
      const sA = poseFor(A, 1, posA, lookA);
      const fA = climbF;
      fwd.subVectors(lookA, posA).normalize();
      posA.addScaledVector(fwd, m * (A.stop.scene === 'mtn' ? 120 : 30));
      const sB = poseFor(B, 0, posB, lookB);
      const fB = climbF;
      fwd.subVectors(lookB, posB).normalize();
      posB.addScaledVector(fwd, -(1 - m) * (B.stop.scene === 'mtn' ? 160 : 30));
      setup(B.stop.scene, posB, lookB, sB, t);
      renderer.setRenderTarget(rtB);
      renderer.render(scene, camera);
      setup(A.stop.scene, posA, lookA, sA, t);
      renderer.setRenderTarget(rtA);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      mixU.uMix.value = w.mix;
      mixU.uMist.value.copy(cur.fog).lerp(mist, 0.45 + dayK * 0.3);
      renderer.render(mixScene, mixCam);
      kind = w.mix < 0.5 ? A.stop.scene : B.stop.scene;
      if (kind === B.stop.scene) { setup(B.stop.scene, posB, lookB, sB, t); climbF = fB; } else climbF = fA;
    }
    curKind = kind;

    // camps + pins
    const isMtn = kind === 'mtn';
    if (isMtn && climbF >= 0) {
      const active = Math.max(0, Math.min(N_CAMPS - 1, Math.round(climbF) - 1));
      voyage.active = active;
      campGlows.forEach((g, i) => { g.scale.setScalar(i === active ? 34 + Math.sin(t * 3) * 4 : 16); g.material.opacity = i <= active ? 1 : 0.5; });
    }
    const pinLayer = voyage.pinLayer;
    if (pinLayer) {
      const show = isMtn ? (dissolve < 0 ? 1 : clamp01(Math.abs(dissolve - 0.5) * 4 - 0.6)) : 0;
      pinLayer.style.opacity = String(show);
      pinLayer.style.visibility = show > 0.01 ? 'visible' : 'hidden';
      if (show > 0.01) {
        const place = (el: HTMLElement | null, p: THREE.Vector3, lift: number) => {
          if (!el) return;
          proj.copy(p).add(tmpV.set(0, lift, 0)).project(camera);
          const ok = proj.z < 1 && Math.abs(proj.x) < 1.15 && Math.abs(proj.y) < 1.15;
          el.style.transform = `translate3d(${((proj.x * 0.5 + 0.5) * W).toFixed(1)}px, ${((-proj.y * 0.5 + 0.5) * H).toFixed(1)}px, 0)`;
          el.style.opacity = ok ? '' : '0';
        };
        voyage.pins.forEach((el, i) => { if (campPos[i]) place(el, campPos[i], 7); });
        place(voyage.summitPin, summitPos, 22);
        if (voyage.climber && campPos[voyage.active]) {
          proj.copy(campPos[voyage.active]).add(tmpV.set(0, 5, 0)).project(camera);
          const tx = (proj.x * 0.5 + 0.5) * W, ty = (-proj.y * 0.5 + 0.5) * H;
          if (climberX < 0) { climberX = tx; climberY = ty; }
          const k = 1 - Math.exp(-dt * 6);
          climberX += (tx - climberX) * k; climberY += (ty - climberY) * k;
          voyage.climber.style.transform = `translate3d(${climberX.toFixed(1)}px, ${climberY.toFixed(1)}px, 0)`;
        }
      }
    }
  };

  const off = onTick(tick);

  return () => {
    off();
    ro.disconnect();
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('voyage:wish', onWish);
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose();
    });
    water.dispose();
    rtA.dispose(); rtB.dispose();
    glow.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
