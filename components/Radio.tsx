'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { playlist } from '@/lib/data';
import { useSound } from './Sound';

// The site radio. Songs come from two places:
//  1. lib/data.ts → playlist (MP3s you put in public/music): everyone hears these.
//  2. "Add a song" uploads, kept in this browser's IndexedDB: handy for trying tracks before you publish them.

type Track = { id: string; title: string; artist: string; src: string; local?: boolean; mood?: 'day' };

const DB = 'radio', STORE = 'songs';
function db(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function loadLocal(): Promise<{ id: string; title: string; blob: Blob }[]> {
  try {
    const d = await db();
    return await new Promise((res) => { const q = d.transaction(STORE).objectStore(STORE).getAll(); q.onsuccess = () => res(q.result); q.onerror = () => res([]); });
  } catch { return []; }
}
async function saveLocal(id: string, title: string, blob: Blob) {
  try { const d = await db(); d.transaction(STORE, 'readwrite').objectStore(STORE).put({ id, title, blob }); } catch {}
}
async function removeLocal(id: string) {
  try { const d = await db(); d.transaction(STORE, 'readwrite').objectStore(STORE).delete(id); } catch {}
}

const fmt = (s: number) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

export default function Radio() {
  const { on: ambience, toggle: toggleAmbience } = useSound();
  const [open, setOpen] = useState(false);
  const [tracks, setTracks] = useState<Track[]>(() => playlist.map((p, i) => ({ id: `p${i}`, ...p })));
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState({ t: 0, d: 0 });
  const [vol, setVol] = useState(0.7);
  const audio = useRef<HTMLAudioElement | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const bars = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadLocal().then((rows) => {
      if (!rows.length) return;
      setTracks((t) => [...t, ...rows.map((r) => ({ id: r.id, title: r.title, artist: 'Added by you', src: URL.createObjectURL(r.blob), local: true }))]);
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!(e.target as Element).closest('.radio')) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', away);
    window.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); window.removeEventListener('keydown', esc); };
  }, [open]);

  const ensure = () => {
    if (audio.current) return audio.current;
    const a = new Audio();
    a.crossOrigin = 'anonymous';
    a.volume = vol;
    a.addEventListener('timeupdate', () => setTime({ t: a.currentTime, d: a.duration }));
    a.addEventListener('play', () => setPlaying(true));
    a.addEventListener('pause', () => setPlaying(false));
    try {
      const ctx = new AudioContext();
      const src = ctx.createMediaElementSource(a);
      const an = ctx.createAnalyser(); an.fftSize = 64;
      src.connect(an); an.connect(ctx.destination);
      analyser.current = an;
      a.addEventListener('play', () => ctx.resume());
    } catch {}
    audio.current = a;
    return a;
  };

  const playAt = useCallback((i: number) => {
    const tr = tracks[i]; if (!tr) return;
    const a = ensure();
    setIdx(i);
    if (a.src !== new URL(tr.src, location.href).href) a.src = tr.src;
    a.play().catch(() => setPlaying(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tracks]);

  // Light theme has its own song: switching to day (with sound on) plays the track marked mood: 'day',
  // switching back to night or turning sound off pauses it again. Only songs started this way are paused.
  const auto = useRef(false);
  const ambRef = useRef(ambience);
  useEffect(() => { ambRef.current = ambience; }, [ambience]);
  const dayTrack = () => Math.max(0, tracks.findIndex((t) => t.mood === 'day'));
  const dayMusic = useCallback((dayOn: boolean, force = false) => {
    const a = audio.current;
    if (dayOn && (force || ambRef.current) && tracks.length) {
      if (a && !a.paused) return; // something is already playing: leave it
      auto.current = true; playAt(dayTrack());
    } else if (!dayOn && auto.current && a && !a.paused) { a.pause(); auto.current = false; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tracks, playAt]);

  useEffect(() => {
    const isDay = () => document.documentElement.dataset.theme === 'day';
    const theme = (e: Event) => dayMusic((e as CustomEvent).detail?.theme === 'day');
    const sound = (e: Event) => { if (!(e as CustomEvent).detail?.on) { if (auto.current) audio.current?.pause(); auto.current = false; } else if (isDay()) dayMusic(true, true); };
    // page opened in day mode: start the song on the first gesture
    const first = (e: Event) => { off(); if (isDay() && !(e.target as Element | null)?.closest?.('.theme-btn')) dayMusic(true); };
    const evs = ['pointerdown', 'keydown', 'touchend'] as const;
    const off = () => evs.forEach((t) => window.removeEventListener(t, first, true));
    evs.forEach((t) => window.addEventListener(t, first, true));
    window.addEventListener('theme:change', theme);
    window.addEventListener('sound:change', sound);
    return () => { off(); window.removeEventListener('theme:change', theme); window.removeEventListener('sound:change', sound); };
  }, [dayMusic]);

  useEffect(() => {
    const a = audio.current; if (!a) return;
    const next = () => playAt((idx + 1) % tracks.length);
    a.addEventListener('ended', next);
    return () => a.removeEventListener('ended', next);
  }, [idx, tracks.length, playAt]);

  // dancing bars from the real waveform (or a gentle idle sway)
  useEffect(() => {
    let id = 0;
    const data = new Uint8Array(32);
    const loop = (t: number) => {
      const el = bars.current;
      if (el) {
        const an = analyser.current;
        if (an && playing) an.getByteFrequencyData(data);
        [...el.children].forEach((b, i) => {
          const v = an && playing ? data[2 + i * 3] / 255 : ambience ? 0.3 + 0.25 * Math.sin(t / 300 + i) : 0.18;
          (b as HTMLElement).style.transform = `scaleY(${Math.max(0.12, v).toFixed(3)})`;
        });
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [playing, ambience]);

  const toggle = () => {
    auto.current = false;
    if (!tracks.length) { toggleAmbience(); return; }
    const a = ensure();
    if (playing) a.pause(); else if (a.src) a.play().catch(() => {}); else playAt(idx);
  };

  const add = async (files: FileList | null) => {
    if (!files) return;
    const added: Track[] = [];
    for (const f of Array.from(files)) {
      if (!f.type.startsWith('audio/')) continue;
      const id = `u${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
      const title = f.name.replace(/\.[^.]+$/, '');
      await saveLocal(id, title, f);
      added.push({ id, title, artist: 'Added by you', src: URL.createObjectURL(f), local: true });
    }
    if (!added.length) return;
    setTracks((t) => {
      const next = [...t, ...added];
      setTimeout(() => playAt(t.length), 0);
      return next;
    });
  };

  const remove = (tr: Track) => {
    removeLocal(tr.id);
    setTracks((t) => t.filter((x) => x.id !== tr.id));
    if (tracks[idx]?.id === tr.id) { audio.current?.pause(); setIdx(0); }
  };

  const cur = tracks[idx];
  const live = playing || ambience;

  return (
    <div className="radio" ref={panel}>
      <button type="button" className={`radio-btn ${live ? 'live' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Open the radio">
        <span className="radio-bars" ref={bars} aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <i key={i} />)}</span>
        <span className="radio-word">{playing ? 'On air' : ambience ? 'Ambience' : 'Tune in'}</span>
      </button>
      {open && (
        <div className="radio-panel" role="dialog" aria-label="Radio" data-lenis-prevent>
          <div className="radio-head">
            <div className={`vinyl ${playing ? 'spin' : ''}`} aria-hidden="true"><i /></div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="label">{cur?.mood === 'day' && playing ? 'Day radio' : 'Night radio'} · {live ? 'on air' : 'off air'}</div>
              <div className="radio-title">{cur ? cur.title : 'Northern lights'}</div>
              <div className="radio-artist">{cur ? cur.artist : 'Ambient sound, made in your browser'}</div>
            </div>
          </div>
          {cur && (
            <>
              <input className="radio-seek" type="range" min={0} max={time.d || 0} step={0.1} value={time.t} aria-label="Seek"
                onChange={(e) => { if (audio.current) audio.current.currentTime = Number(e.target.value); }} />
              <div className="radio-times"><span>{fmt(time.t)}</span><span>{fmt(time.d)}</span></div>
            </>
          )}
          <div className="radio-controls">
            <button type="button" aria-label="Previous" disabled={tracks.length < 2} onClick={() => playAt((idx - 1 + tracks.length) % tracks.length)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9 12z" /></svg>
            </button>
            <button type="button" className="play" aria-label={playing ? 'Pause' : 'Play'} onClick={toggle}>
              {playing || (!tracks.length && ambience)
                ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
                : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>}
            </button>
            <button type="button" aria-label="Next" disabled={tracks.length < 2} onClick={() => playAt((idx + 1) % tracks.length)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5v14l11-7z" /></svg>
            </button>
            <input type="range" min={0} max={1} step={0.01} value={vol} aria-label="Volume" className="radio-vol"
              onChange={(e) => { const v = Number(e.target.value); setVol(v); if (audio.current) audio.current.volume = v; }} />
          </div>
          {tracks.length > 0 && (
            <ul className="radio-list">
              {tracks.map((t, i) => (
                <li key={t.id} className={i === idx ? 'on' : ''}>
                  <button type="button" onClick={() => playAt(i)}><span className="n">{i === idx && playing ? '♪' : String(i + 1).padStart(2, '0')}</span><span className="t">{t.title}</span><span className="a">{t.artist}</span></button>
                  {t.local && <button type="button" className="rm" aria-label={`Remove ${t.title}`} onClick={() => remove(t)}>×</button>}
                </li>
              ))}
            </ul>
          )}
          <label className="radio-add">
            <input type="file" accept="audio/*" multiple onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
            <span>＋ Add a song</span>
            <small>Plays right here. To share songs with every visitor, put MP3s in <code>public/music</code>.</small>
          </label>
          <button type="button" className={`radio-amb ${ambience ? 'on' : ''}`} onClick={toggleAmbience}>
            <span className="sw" aria-hidden="true" /> Ocean ambience &amp; touch sounds
          </button>
        </div>
      )}
    </div>
  );
}
