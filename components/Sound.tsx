'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

// Every sound is synthesised with the Web Audio API, so there are no audio
// files to load. On by default (unless the visitor switched it off before).
// Browsers only allow audio after a user gesture, so it starts on the first click, tap or key.

type Scene = 'night' | 'climb' | 'sea' | 'quiet';
type Fx = 'hover' | 'click' | 'water' | 'sky' | 'wish';
type Ctx = { on: boolean; toggle: () => void; chime: (step?: number) => void; setScene: (s: Scene) => void; fx: (k: Fx) => void };
const SoundCtx = createContext<Ctx>({ on: false, toggle: () => {}, chime: () => {}, setScene: () => {}, fx: () => {} });
export const useSound = () => useContext(SoundCtx);

function noiseBuffer(ac: AudioContext, brown = true) {
  const len = ac.sampleRate * 4;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; } else d[i] = w;
  }
  return buf;
}

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [on, setOn] = useState(true);
  const ac = useRef<AudioContext | null>(null);
  const beds = useRef<Record<string, GainNode>>({});
  const master = useRef<GainNode | null>(null);
  const scene = useRef<Scene>('night');

  const build = () => {
    const a = new AudioContext();
    const m = a.createGain(); m.gain.value = 0; m.connect(a.destination);
    const bed = (filterType: BiquadFilterType, freq: number, q: number, lfoRate: number, lfoDepth: number, target: 'freq' | 'gain') => {
      const src = a.createBufferSource(); src.buffer = noiseBuffer(a, true); src.loop = true;
      const f = a.createBiquadFilter(); f.type = filterType; f.frequency.value = freq; f.Q.value = q;
      const g = a.createGain(); g.gain.value = 0;
      const swell = a.createGain(); swell.gain.value = 1;
      const lfo = a.createOscillator(); lfo.frequency.value = lfoRate;
      const lg = a.createGain(); lg.gain.value = lfoDepth;
      lfo.connect(lg); lg.connect(target === 'freq' ? f.frequency : swell.gain);
      src.connect(f); f.connect(swell); swell.connect(g); g.connect(m);
      src.start(); lfo.start();
      return g;
    };
    beds.current = {
      night: bed('lowpass', 420, 0.6, 0.05, 160, 'freq'),
      climb: bed('bandpass', 700, 0.8, 0.13, 420, 'freq'),
      sea: bed('lowpass', 520, 0.4, 0.09, 0.45, 'gain'),
    };
    ac.current = a; master.current = m;
  };

  const levels: Record<Scene, Record<string, number>> = {
    night: { night: 0.5, climb: 0, sea: 0 },
    climb: { night: 0.1, climb: 0.55, sea: 0 },
    sea: { night: 0, climb: 0, sea: 0.7 },
    quiet: { night: 0.15, climb: 0, sea: 0 },
  };
  const apply = useCallback((s: Scene) => {
    const a = ac.current; if (!a) return;
    for (const [k, g] of Object.entries(beds.current)) g.gain.setTargetAtTime(levels[s][k] ?? 0, a.currentTime, 1.2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = useCallback(() => {
    if (!ac.current) build();
    const a = ac.current!;
    a.resume(); master.current!.gain.setTargetAtTime(0.32, a.currentTime, 0.6); apply(scene.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apply]);

  // on by default: remember the visitor's choice, and start the audio on their first gesture
  useEffect(() => {
    let stored: string | null = null;
    try { stored = localStorage.getItem('sound'); } catch {}
    if (stored === '0') { setOn(false); return; }
    const unlock = () => { start(); off(); };
    const evs = ['pointerdown', 'keydown', 'touchend'] as const;
    const off = () => evs.forEach((t) => window.removeEventListener(t, unlock, true));
    evs.forEach((t) => window.addEventListener(t, unlock, true));
    return off;
  }, [start]);

  const toggle = useCallback(() => {
    const next = !on;
    if (next) start();
    else if (ac.current) master.current!.gain.setTargetAtTime(0, ac.current.currentTime, 0.3);
    setOn(next);
    try { localStorage.setItem('sound', next ? '1' : '0'); } catch {}
    window.dispatchEvent(new CustomEvent('sound:change', { detail: { on: next } }));
  }, [on, start]);

  const setScene = useCallback((s: Scene) => { if (scene.current === s) return; scene.current = s; if (on) apply(s); }, [on, apply]);

  /** A soft two-note bell, pitched up as you climb. */
  const chime = useCallback((step = 0) => {
    const a = ac.current; if (!a || !on) return;
    const base = 523.25 * Math.pow(2, (step % 7) * 2 / 12);
    [base, base * 1.5].forEach((f, i) => {
      const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const g = a.createGain(); const t = a.currentTime + i * 0.09;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      o.connect(g); g.connect(master.current!); o.start(t); o.stop(t + 2.3);
    });
  }, [on]);

  /** Small interface sounds: a soft tick on hover, a pluck on click, a drop on the water, a shimmer in the sky. */
  const fx = useCallback((k: Fx) => {
    const a = ac.current; if (!a || !on) return;
    const out = master.current!;
    const t = a.currentTime;
    const tone = (f: number, at: number, dur: number, vol: number, type: OscillatorType = 'sine', glide?: number) => {
      const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t + at);
      if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + at + dur);
      const g = a.createGain();
      g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(vol, t + at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur);
      o.connect(g); g.connect(out); o.start(t + at); o.stop(t + at + dur + 0.05);
    };
    if (k === 'hover') tone(1760, 0, 0.09, 0.025, 'triangle');
    if (k === 'click') { tone(660, 0, 0.18, 0.06, 'triangle'); tone(990, 0.04, 0.22, 0.04); }
    if (k === 'water') { tone(900, 0, 0.35, 0.09, 'sine', 260); tone(1400, 0.06, 0.2, 0.03, 'sine', 500); }
    if (k === 'sky') [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.07, 1.6, 0.04));
    if (k === 'wish') [783.99, 987.77, 1174.66, 1567.98, 1975.53].forEach((f, i) => tone(f, i * 0.11, 2.2, 0.045));
  }, [on]);

  useEffect(() => {
    let lastEl: Element | null = null;
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const el = (e.target as Element | null)?.closest?.('a,button,[role="button"],.ring-stop');
      if (el && el !== lastEl) fx('hover');
      lastEl = el ?? null;
    };
    const click = (e: MouseEvent) => { if ((e.target as Element | null)?.closest?.('a,button,[role="button"]')) fx('click'); };
    const touch = (e: Event) => fx((e as CustomEvent).detail?.kind === 'water' ? 'water' : 'sky');
    const wish = () => fx('wish');
    document.addEventListener('pointerover', over, { passive: true });
    document.addEventListener('click', click, true);
    window.addEventListener('voyage:touch', touch);
    window.addEventListener('voyage:wish', wish);
    return () => {
      document.removeEventListener('pointerover', over);
      document.removeEventListener('click', click, true);
      window.removeEventListener('voyage:touch', touch);
      window.removeEventListener('voyage:wish', wish);
    };
  }, [fx]);

  useEffect(() => () => { ac.current?.close(); }, []);

  return <SoundCtx.Provider value={{ on, toggle, chime, setScene, fx }}>{children}</SoundCtx.Provider>;
}

/** Mark a section as a sound scene: when it fills the middle of the screen, its bed fades in. */
export function useSoundScene(ref: React.RefObject<HTMLElement | null>, s: Scene) {
  const { setScene } = useSound();
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setScene(s); }, { rootMargin: '-45% 0px -45% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, s, setScene]);
}
