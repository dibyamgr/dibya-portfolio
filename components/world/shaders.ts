// GLSL for the sky (gradient, sun, clouds, stars, aurora, shooting stars), the sea
// (planar reflection + waves + touch ripples), the lighthouse beam, the trail,
// snow, and the cloudy dissolve between worlds.

const NOISE = /* glsl */ `
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
`;

/* ---------------- sky ---------------- */
export const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

export const SKY_FRAG = /* glsl */ `
uniform float uTime;
uniform float uAurora;
uniform float uBoost;
uniform float uStars;
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform vec3 uBelow;
uniform vec3 uAurA;
uniform vec3 uAurB;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uSun;
uniform float uClouds;
uniform vec3 uCloudLit;
uniform vec3 uCloudShade;
uniform float uWish;
varying vec3 vDir;
${NOISE}

float curtain(float az, float el, float fi){
  float t = uTime * (1. + uBoost * 2.);
  float base = .13 + .05 * fi + .04 * sin(az * 1.6 + fi * 2.1 + t * .035) + .035 * (vnoise(vec2(az * 2.4 + fi * 7., t * .04)) - .5) * 2.;
  float dy = el - base;
  float bottom = smoothstep(-.012, .014, dy);
  float rise = exp(-max(dy, 0.) * (13. - fi * 4. - uBoost * 4.));
  float rays = vnoise(vec2(az * 46. + fi * 13., t * .18)) * .65 + vnoise(vec2(az * 130. - fi * 5., t * .32)) * .35;
  rays = pow(rays, 1.6);
  float patchy = smoothstep(.22 - uBoost * .2, .78, vnoise(vec2(az * 1.9 + fi * 5.3, t * .025)));
  return bottom * rise * (.25 + rays * 1.15) * patchy;
}

// distance from p to segment ab
float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h); }

float shooting(vec2 q, vec2 start, vec2 dir, float k, float len, float width){
  vec2 head = start + dir * k * .9;
  vec2 tail = head - dir * len * min(1., k * 3.);
  float d = seg(q, tail, head);
  float along = clamp(dot(q - tail, dir) / max(len, .001), 0., 1.);
  return smoothstep(width, 0., d) * along * (1. - k);
}

void main(){
  vec3 d = normalize(vDir);
  float el = d.y;
  vec3 col = mix(uHorizon, uMid, smoothstep(0., .22, el));
  col = mix(col, uTop, smoothstep(.18, .75, el));
  col = mix(uBelow, col, smoothstep(-.04, .0, el));

  // sun: disk + glow, warms the horizon around it
  float s = max(dot(d, uSunDir), 0.);
  col += uSunColor * (smoothstep(.9994, .9997, s) * 4. + pow(s, 90.) * .7 + pow(s, 9.) * .22) * uSun;
  col += uSunColor * pow(s, 3.) * .12 * uSun * (1. - smoothstep(0., .35, el));

  // stars
  if (uStars > 0.) {
    vec3 sp = d * 260.;
    vec3 cell = floor(sp);
    float h = hash13(cell);
    if (h > .972) {
      vec3 c = cell + .5 + (vec3(hash13(cell + 1.7), hash13(cell + 3.1), hash13(cell + 5.9)) - .5) * .6;
      float dist = length(sp - c);
      float tw = .55 + .45 * sin(uTime * (1. + h * 3.) + h * 40.);
      float st = smoothstep(.42, 0., dist) * tw * (h > .995 ? 1.6 : .8);
      col += vec3(1., .97, .92) * st * uStars * smoothstep(.0, .12, el);
    }
    // a shooting star every few seconds
    float az = atan(d.x, -d.z);
    vec2 q = vec2(az, el);
    float period = 6.5;
    float n = floor(uTime / period);
    float k = fract(uTime / period) * period / 1.1;
    if (k < 1. && el > .05) {
      vec2 st0 = vec2(-.9 + hash11(n) * 1.8, .45 + hash11(n + 4.) * .3);
      col += vec3(1., .98, .95) * shooting(q, st0, normalize(vec2(-1., -.42)), k, .22, .0035) * 1.6 * uStars;
    }
    // the wish: one big, slow star across the middle of the sky
    if (uWish > 0. && uWish < 1.) {
      col += vec3(1., .97, .9) * shooting(q, vec2(.75, .55), normalize(vec2(-1., -.38)), uWish, .45, .006) * 3. * uStars;
    }
  }

  // clouds (day mostly; a faint veil at night)
  if (uClouds > 0. && el > 0.) {
    vec2 uv = d.xz / (el + .12) * .55 + vec2(uTime * .012, uTime * .004);
    float c = fbm(uv * 1.4);
    float cover = smoothstep(.48, .78, c) * uClouds * smoothstep(0., .12, el);
    float lit = clamp(.5 + dot(normalize(vec3(d.x, .4, d.z)), uSunDir) * .5, 0., 1.);
    vec3 cc = mix(uCloudShade, uCloudLit, lit * .7 + (c - .5));
    col = mix(col, cc, cover);
  }

  // aurora curtains, strongest to the north (-z)
  if (uAurora > 0. && el > -.02) {
    float az = atan(d.x, -d.z);
    float a1 = curtain(az, el, 0.);
    float a2 = curtain(az + 1.3, el, 1.);
    float north = smoothstep(2.2 + uBoost, .5, abs(az));
    float a = (a1 + a2 * .7) * north * uAurora * (1. + uBoost * 1.6);
    vec3 ac = mix(uAurA, uAurB, smoothstep(.12, .42, el) + uBoost * .25);
    col += ac * a * .5;
    col += uAurA * .03 * north * uAurora * exp(-abs(el - .08) * 10.);
  }
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/* ---------------- sea ---------------- */
export const WATER_VERT = /* glsl */ `
uniform mat4 textureMatrix;
varying vec4 vUv;
varying vec3 vWorld;
void main(){
  vUv = textureMatrix * vec4(position, 1.);
  vec4 w = modelMatrix * vec4(position, 1.);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const WATER_FRAG = /* glsl */ `
uniform sampler2D tDiffuse;
uniform vec3 color;
uniform float uTime;
uniform vec3 uDeep;
uniform vec3 uShallow;
uniform vec3 uFog;
uniform float uFogNear;
uniform float uFogFar;
uniform float uReflect;
uniform vec3 uLampPos;
uniform vec3 uLampColor;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uGlint;
uniform vec4 uRip[6];
varying vec4 vUv;
varying vec3 vWorld;
${NOISE}

vec3 waveNormal(vec2 p, float dist){
  vec2 g = vec2(0.);
  float t = uTime;
  vec2 dirs[7];
  dirs[0] = normalize(vec2(1., .3)); dirs[1] = normalize(vec2(-.4, 1.)); dirs[2] = normalize(vec2(.7, -.8));
  dirs[3] = normalize(vec2(-1., -.2)); dirs[4] = normalize(vec2(.2, 1.)); dirs[5] = normalize(vec2(.9, .9)); dirs[6] = normalize(vec2(-.6, .5));
  float k = .045, a = .55, w = .8;
  for (int i = 0; i < 7; i++) {
    float ph = dot(dirs[i], p) * k + t * w;
    g += dirs[i] * cos(ph) * a * k;
    k *= 1.62; a *= .62; w *= 1.27;
  }
  float fine = 1. - smoothstep(30., 260., dist);
  vec2 q = p * .9 + vec2(t * .6, t * .35);
  float n0 = vnoise(q), nx = vnoise(q + vec2(.15, 0.)), nz = vnoise(q + vec2(0., .15));
  g += vec2(nx - n0, nz - n0) * .9 * fine;

  // rings where someone touched the water
  for (int i = 0; i < 6; i++) {
    vec4 r = uRip[i];
    float age = t - r.z;
    if (r.w <= 0. || age < 0. || age > 7.) continue;
    vec2 dl = p - r.xy;
    float rr = length(dl) + 1e-4;
    float x = rr - age * 7.5;
    float wv = cos(x * 1.1) * exp(-x * x * .012) * exp(-age * .55) * r.w;
    g += (dl / rr) * wv * .32;
  }
  return normalize(vec3(-g.x * 3.2, 1., -g.y * 5.));
}

void main(){
  vec3 toCam = cameraPosition - vWorld;
  float dist = length(toCam);
  vec3 V = toCam / dist;
  vec3 N = waveNormal(vWorld.xz, dist);

  float distort = .03 * (1. - smoothstep(40., 900., dist)) + .006;
  vec4 uv = vUv;
  uv.x += N.x * distort * .35 * uv.w;
  uv.y += N.z * distort * uv.w;
  vec3 refl = texture2DProj(tDiffuse, uv).rgb;

  float fres = .04 + .96 * pow(1. - max(dot(V, N), 0.), 5.);
  // body colour: brighter blue where we look down into it, deep blue at a glance
  vec3 body = mix(uShallow, uDeep, clamp(fres * 1.6 + smoothstep(0., 400., dist) * .5, 0., 1.));
  vec3 col = mix(body, refl, clamp(uReflect * (.25 + fres * .85), 0., 1.));

  vec3 L = normalize(uLampPos - vWorld);
  float lampSpec = pow(max(dot(reflect(-L, N), V), 0.), 120.) * (1. - smoothstep(60., 520., length(uLampPos - vWorld)));
  float sunSpec = pow(max(dot(reflect(-uSunDir, N), V), 0.), 260.);
  col += uLampColor * lampSpec * 1.4 + uSunColor * sunSpec * 1.4;

  float sp = vnoise(vWorld.xz * 1.7 + uTime * .8);
  col += uGlint * smoothstep(.86, .98, sp) * .1 * (1. - smoothstep(20., 160., dist));

  float fog = smoothstep(uFogNear, uFogFar, dist);
  col = mix(col, uFog, fog);
  gl_FragColor = vec4(col * color, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/* ---------------- lighthouse beam ---------------- */
export const BEAM_VERT = /* glsl */ `
varying vec2 vUv;
varying float vView;
void main(){
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  vec3 n = normalize(normalMatrix * normal);
  vView = abs(dot(n, normalize(-mv.xyz)));
  gl_Position = projectionMatrix * mv;
}`;

export const BEAM_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
varying vec2 vUv;
varying float vView;
void main(){
  float along = pow(vUv.y, 1.6);
  float edge = pow(vView, 1.4);
  float a = along * edge * uIntensity;
  gl_FragColor = vec4(uColor * a, a);
}`;

/* ---------------- trail ---------------- */
export const TRAIL_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

export const TRAIL_FRAG = /* glsl */ `
uniform float uProgress;
uniform float uTime;
uniform vec3 uLit;
uniform vec3 uDim;
varying vec2 vUv;
void main(){
  float walked = step(vUv.x, uProgress);
  float dash = step(.45, fract(vUv.x * 160.));
  float head = exp(-abs(vUv.x - uProgress) * 140.) * (.7 + .3 * sin(uTime * 4.));
  vec3 c = mix(uDim * dash * .7, uLit, walked) + uLit * head * 1.5;
  float a = mix(.55 * dash, 1., walked);
  if (a < .05) discard;
  gl_FragColor = vec4(c, a);
}`;

/* ---------------- falling snow ---------------- */
export const SNOW_VERT = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform vec3 uBox;
attribute float aSeed;
varying float vAlpha;
void main(){
  vec3 p = position;
  p.y -= uTime * (6. + aSeed * 6.);
  p.x += sin(uTime * .6 + aSeed * 30.) * 6.;
  vec3 rel = mod(p - cameraPosition + uBox * .5, uBox) - uBox * .5;
  vec4 mv = viewMatrix * vec4(rel + cameraPosition, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (.6 + aSeed) * (300. / -mv.z);
  vAlpha = smoothstep(uBox.z * .5, 20., -mv.z) * .8;
}`;

export const SNOW_FRAG = /* glsl */ `
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, .1, d) * vAlpha;
  gl_FragColor = vec4(vec3(.92, .95, 1.) * a, a);
}`;

/* ---------------- dissolve between worlds ---------------- */
export const MIX_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

export const MIX_FRAG = /* glsl */ `
uniform sampler2D tA;
uniform sampler2D tB;
uniform float uMix;
uniform float uTime;
uniform vec3 uMist;
varying vec2 vUv;
${NOISE}
void main(){
  vec3 a = texture2D(tA, vUv).rgb;
  vec3 b = texture2D(tB, vUv).rgb;
  float n = fbm(vUv * vec2(3., 2.) + vec2(uTime * .03, 0.));
  float f = n * .75 + (1. - vUv.y) * .25;
  float edge = uMix * 1.3 - .15;
  float k = smoothstep(f - .12, f + .12, edge);
  vec3 col = mix(a, b, k);
  float mist = (1. - abs(k * 2. - 1.)) * sin(uMix * 3.14159);
  col = mix(col, uMist, mist * .55);
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
