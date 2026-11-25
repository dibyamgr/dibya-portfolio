'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { certifications, education, kindWords, sideProjects, site, skills } from '@/lib/data';
import { Reveal, Split } from './Reveal';
import { useSoundScene } from './Sound';
import Modal from './Modal';
import Slider from './Slider';
import { niceDate } from '@/lib/format';

const icons: Record<string, React.ReactNode> = {
  code: <path d="M8 7 3 12l5 5M16 7l5 5-5 5M14 4l-4 16" />,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  server: <><rect x="3" y="4" width="18" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" /><path d="M7 7.5h.01M7 16.5h.01" /></>,
  db: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>,
  cloud: <path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9a4.5 4.5 0 0 0 1 9Z" />,
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />,
  check: <path d="m4 12 5 5L20 6" />,
};
const Icon = ({ name, size = 20 }: { name: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
);

export function tilt(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
  el.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`);
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
}
export const untilt = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };

/* ---------------- skills ---------------- */
export function Skills() {
  return (
    <section id="skills" className="section skills">
      <div className="wrap">
        <p className="story">Every climb starts with packing the right gear.</p>
        <div className="eyebrow">Skills · What’s in my pack</div>
        <Split as="h2" className="h2" text="Tools I trust on the mountain" italicFrom={2} />
        <div className="skill-grid">
          {skills.map((g, i) => (
            <Reveal key={g.group} delay={i * 70} className="skill-card" style={{ ['--i' as string]: i }}>
              <div onPointerMove={tilt} onPointerLeave={untilt} className="skill-inner">
                <span className="ico"><Icon name={g.icon} /></span>
                <h3>{g.group}</h3>
                <div className="skill-chips">
                  {g.items.map((s, k) => <span key={s} className="chip" style={{ ['--k' as string]: k }}>{s}</span>)}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- side projects ---------------- */
export function DeviceArt() {
  return (
    <svg viewBox="0 0 320 220" className="device-art" aria-hidden="true">
      <defs>
        <linearGradient id="shell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#bfe9ff" /><stop offset="1" stopColor="#7fb6e6" /></linearGradient>
        <radialGradient id="scr" cx=".5" cy=".4" r=".7"><stop offset="0" stopColor="#d9fff2" /><stop offset="1" stopColor="#8fe3d0" /></radialGradient>
      </defs>
      <ellipse cx="160" cy="200" rx="90" ry="10" fill="#000" opacity=".25" />
      <path d="M160 22c56 0 84 40 84 84 0 52-38 86-84 86s-84-34-84-86c0-44 28-84 84-84Z" fill="url(#shell)" />
      <rect x="116" y="62" width="88" height="74" rx="18" fill="#123" />
      <rect x="122" y="68" width="76" height="62" rx="14" fill="url(#scr)" />
      <g className="pet"><circle cx="160" cy="103" r="15" fill="#2a3a4a" /><circle cx="154" cy="100" r="2.6" fill="#fff" /><circle cx="166" cy="100" r="2.6" fill="#fff" /><path d="M155 108q5 4 10 0" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" /></g>
      <circle cx="132" cy="160" r="9" fill="#2a4a6a" /><circle cx="160" cy="166" r="9" fill="#2a4a6a" /><circle cx="188" cy="160" r="9" fill="#2a4a6a" />
    </svg>
  );
}

export function BaseCamp() {
  return (
    <section id="basecamp" className="section basecamp">
      <div className="wrap">
        <p className="story">When the workday ends, the building doesn’t.</p>
        <div className="eyebrow">Side quests · Off Iceland</div>
        <Split as="h2" className="h2" text="Just for fun" italicFrom={2} />
        <div className="side-grid">
          {sideProjects.map((p, i) => (
            <Reveal key={p.slug} delay={i * 100} className="side-card">
              <Link href={`/side/${p.slug}`} className="side-link" onPointerMove={tilt} onPointerLeave={untilt}>
                <div className="side-img">
                  {p.status === 'in-progress' && <span className="wip-tag"><i aria-hidden="true" />In progress</span>}
                  {p.image ? <Image src={p.image} alt={p.title} fill sizes="(max-width: 760px) 100vw, 420px" /> : <DeviceArt />}
                </div>
                <div className="side-body">
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                  <span className="side-more">Full project log <span aria-hidden="true">→</span></span>
                  <div className="side-parts">{p.parts.slice(0, 3).map((x) => x.split(' (')[0]).join(', ')}</div>
                </div>
              </Link>
            </Reveal>
          ))}
          <div className="side-card soon" aria-hidden="true"><span>More builds<br />on the workbench…</span></div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- kind words ---------------- */
type Kind = (typeof kindWords)[number];
const paras = (q: string) => q.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);

/** The full recommendation, with the highlighted line marked. */
function KindModal({ k, onClose }: { k: Kind; onClose: () => void }) {
  return (
    <Modal onClose={onClose} labelledBy="kind-t" width={760} className="kind-modal">
      <div className="km-head">
        <span className="km-initial" aria-hidden="true">{k.who.split(' ').map((w) => w[0]).join('')}</span>
        <div>
          <div className="label">Recommendation</div>
          <h3 id="kind-t" className="serif">{k.who}</h3>
          <div className="soft" style={{ fontSize: 14.5 }}>{k.role}</div>
        </div>
      </div>
      <div className="km-body">
        {paras(k.quote).map((p, i) => {
          const at = p.indexOf(k.highlight);
          return <p key={i}>{at < 0 ? p : <>{p.slice(0, at)}<mark>{k.highlight}</mark>{p.slice(at + k.highlight.length)}</>}</p>;
        })}
      </div>
      <a className="km-li" href={`${site.linkedin}/details/recommendations/`} target="_blank" rel="noreferrer">
        <LinkedInIcon /> Read it on LinkedIn <span aria-hidden="true">↗</span>
      </a>
    </Modal>
  );
}

function LinkedInIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06C21.1 9.04 21.5 11.7 21.5 15v6h-4v-5.3c0-1.27-.03-2.9-1.77-2.9-1.77 0-2.04 1.38-2.04 2.8V21h-4z" /></svg>;
}

export function KindWords() {
  const [open, setOpen] = useState<Kind | null>(null);
  return (
    <section id="kind" className="section kind">
      <div className="wrap">
        <p className="story">Nobody climbs alone. Here’s what some of the people roped in with me had to say.</p>
        <div className="kind-head">
          <div>
            <div className="eyebrow">Recommendations</div>
            <Split as="h2" className="h2" text="Postcards from the trail" italicFrom={2} />
          </div>
          <a href={`${site.linkedin}/details/recommendations/`} target="_blank" rel="noreferrer" className="recommend-cta">
            <span className="rc-ico" aria-hidden="true">✍︎</span>
            <span><b>Worked with me?</b><small>Leave a recommendation on LinkedIn and it lands here</small></span>
            <span aria-hidden="true" className="rc-arrow">↗</span>
          </a>
        </div>
        <Slider label="Recommendations" className="postcards">
          {kindWords.map((k) => (
            <article key={k.who} className="postcard">
              <div className="pc-left">
                <svg width="40" height="30" viewBox="0 0 40 30" aria-hidden="true"><path d="M2 28C2 12 8 4 18 2v6c-6 2-8 6-8 10h8v10ZM22 28c0-16 6-24 16-26v6c-6 2-8 6-8 10h8v10Z" fill="currentColor" /></svg>
                <blockquote>{k.highlight}</blockquote>
                <p className="pc-excerpt">{paras(k.quote)[0]}</p>
                <div className="pc-actions">
                  <button type="button" className="pill-btn small" onClick={() => setOpen(k)}>Read the full postcard</button>
                  <a className="pc-li" href={`${site.linkedin}/details/recommendations/`} target="_blank" rel="noreferrer"><LinkedInIcon /> On LinkedIn <span aria-hidden="true">↗</span></a>
                </div>
              </div>
              <div className="pc-right">
                <svg className="postmark" width="130" height="130" viewBox="0 0 150 150" aria-hidden="true">
                  <defs><path id={`pm-${k.who.length}`} d="M75 75m-54 0a54 54 0 1 1 108 0a54 54 0 1 1-108 0" /></defs>
                  <circle cx="75" cy="75" r="62" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  <circle cx="75" cy="75" r="44" fill="none" stroke="currentColor" />
                  <text fontFamily="monospace" fontSize="9" letterSpacing="3" fill="currentColor"><textPath href={`#pm-${k.who.length}`}>{`${k.stamp.toUpperCase()} · RECOMMENDED ·`}</textPath></text>
                </svg>
                <div className="pc-from">
                  <span className="label">From</span>
                  <div className="serif" style={{ fontSize: 26, marginTop: 4 }}>{k.who}</div>
                  <div className="soft" style={{ fontSize: 14.5, marginTop: 4 }}>{k.role}</div>
                </div>
              </div>
            </article>
          ))}
        </Slider>
      </div>
      {open && <KindModal k={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

/* ---------------- learning ---------------- */
type Album = { title: string; sub: string; photos: { src: string; caption: string }[] };

function AlbumModal({ album, onClose }: { album: Album; onClose: () => void }) {
  const [front, setFront] = useState(0);
  const n = album.photos.length;
  return (
    <Modal onClose={onClose} labelledBy="album-t" width={880}>
      <div className="modal-body">
        <div className="eyebrow">{album.sub}</div>
        <h2 id="album-t" className="modal-title">{album.title}</h2>
        {n ? (
          <>
            <div className="album" onClick={() => setFront((f) => (f + 1) % n)} role="button" tabIndex={0} aria-label="Next photo"
              onKeyDown={(e) => { if (e.key === 'Enter') setFront((f) => (f + 1) % n); }}>
              {album.photos.map((p, i) => {
                const k = (i - front + n) % n;
                return (
                  <figure key={p.src + i} className="polaroid" style={{ ['--k' as string]: k, zIndex: n - k }}>
                    <span className="tape" aria-hidden="true" />
                    <div className="photo"><Image src={p.src} alt={p.caption} fill sizes="360px" /></div>
                    <figcaption>{p.caption}</figcaption>
                  </figure>
                );
              })}
            </div>
            <p className="dim" style={{ textAlign: 'center', fontSize: 13 }}>{n > 1 ? 'Tap the photo to shuffle through the stack.' : 'One for the album.'}</p>
          </>
        ) : (
          <div className="album-empty">
            <span className="seal big">✦</span>
            <p className="soft">Photos coming soon. Drop images in <code>public/images/edu/</code> and list them in <code>lib/data.ts</code>.</p>
          </div>
        )}
      </div>
    </Modal>
  );
}

export function Learning() {
  const [album, setAlbum] = useState<Album | null>(null);
  return (
    <section id="learning" className="section learning">
      <div className="wrap">
        <p className="story">Between camps, I kept going back to the classroom.</p>
        <div className="eyebrow">Learning · Stamps in the passport</div>
        <Split as="h2" className="h2" text="Degrees, certificates, late nights" italicFrom={1} />
        <div className="edu-grid">
          {education.map((e, i) => (
            <Reveal key={e.code} delay={i * 120} className={`edu-card ${i === 0 ? 'main' : ''}`}>
              <button type="button" className="edu-btn" onPointerMove={tilt} onPointerLeave={untilt}
                onClick={() => setAlbum({ title: e.degree, sub: `${e.school} · ${e.where}`, photos: e.photos })}>
                <span className="seal">{e.code}</span>
                <span className="label" style={{ display: 'block', marginTop: 22 }}>{e.status}{e.note ? ` · ${e.note}` : ''}</span>
                <span className="serif edu-deg">{e.degree}</span>
                <span className="soft" style={{ display: 'block' }}>{e.school}</span>
                <span className="label" style={{ display: 'block', marginTop: 6 }}>{e.where}</span>
                <span className="soft" style={{ display: 'block', marginTop: 16, fontSize: 15 }}>{e.text}</span>
                <span className="open-album">Open the album <span aria-hidden="true">↗</span></span>
              </button>
            </Reveal>
          ))}
        </div>
        <div className="certs">
          {certifications.map((c, i) => (
            <Reveal key={c.title} delay={i * 70} className="cert">
              <button type="button" className="cert-btn" onClick={() => setAlbum({ title: c.title, sub: `${c.by} · ${c.year}`, photos: c.image ? [{ src: c.image, caption: c.title }] : [] })}>
                <span className="ico" style={{ width: 40, height: 40 }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="9" r="5" /><path d="M9 13.5 8 21l4-2 4 2-1-7.5" /></svg></span>
                <span style={{ flex: 1, textAlign: 'left' }}><span style={{ display: 'block', fontWeight: 500 }}>{c.title}</span><span className="label" style={{ display: 'block', marginTop: 4 }}>{c.by} · {c.year}</span></span>
                <span className="dim" aria-hidden="true">↗</span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
      {album && <AlbumModal album={album} onClose={() => setAlbum(null)} />}
    </section>
  );
}

/* ---------------- blog ---------------- */
export type PostMeta = { slug: string; title: string; date: string; summary: string; minutes: number; tag: string };

export function Dispatches({ posts }: { posts: PostMeta[] }) {
  const ref = useRef<HTMLElement>(null);
  useSoundScene(ref, 'sea');
  const [msg, setMsg] = useState('');
  const subscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get('email');
    try {
      const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) });
      setMsg(r.ok ? 'You’re on the list. See you at the next dispatch.' : 'That didn’t go through. Check the address?');
    } catch { setMsg('Subscriptions open when the site is live.'); }
  };
  return (
    <section id="dispatches" ref={ref} className="section sea">
      <div className="wrap content">
        <div className="blog-head">
          <div>
            <p className="story">And I write things down, so the next person on the trail has a map.</p>
            <div className="eyebrow">Blog · Grand Banks</div>
            <Split as="h2" className="h2" text="Dispatches from the north" italicFrom={1} />
          </div>
          <div style={{ maxWidth: 420 }}>
            <p className="lede" style={{ marginTop: 0 }}>Notes on backend systems, cloud and AI: what I tried, what broke, and what I’d do differently.</p>
            <form className="subscribe" onSubmit={subscribe}>
              <label htmlFor="sub" className="sr-only">Email for new posts</label>
              <input id="sub" name="email" type="email" required placeholder="Your email, for the next dispatch" />
              <button className="pill-btn small solid" type="submit">Subscribe</button>
            </form>
            {msg && <p className="form-note ok" style={{ marginTop: 10 }}>{msg}</p>}
          </div>
        </div>
        <Slider label="Blog posts" className="posts">
          {posts.map((p, i) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="post" onPointerMove={tilt} onPointerLeave={untilt}>
              <div className="post-top">
                {i === 0 && <span className="latest">Latest</span>}
                <span className="label">{niceDate(p.date)} · {p.minutes} min read</span>
              </div>
              <div className="post-title">{p.title}</div>
              <div className="post-sum">{p.summary}</div>
              <div className="post-foot"><span className="label">{p.tag}</span><span className="post-read">Read <span aria-hidden="true">→</span></span></div>
            </Link>
          ))}
        </Slider>
        <Link href="/blog" className="pill-btn" style={{ marginTop: 28 }}>All dispatches →</Link>
      </div>
    </section>
  );
}

/* ---------------- contact ---------------- */
const reasons = ['A full-time role', 'A project', 'Just saying hi'];

export function ContactForm() {
  const [reason, setReason] = useState(reasons[0]);
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');
  const [note, setNote] = useState('');
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setState('sending');
    try {
      const r = await fetch('/api/contact', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: fd.get('name'), email: fd.get('email'), message: fd.get('message'), reason, company: fd.get('company') }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { setState('ok'); setNote('Signal received. I’ll reply within a couple of days.'); form.reset(); }
      else { setState('err'); setNote(j.error ?? 'Something went wrong. Try again, or email me directly.'); }
    } catch { setState('err'); setNote('The form works once the site is live. Email me directly for now.'); }
  };
  return (
    <form className="form" onSubmit={submit}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="live-dot" />
        <span className="label">Channel open · St. John’s, NL</span>
      </div>
      <div className="form-row">
        <div className="field"><label htmlFor="n">Name</label><input id="n" name="name" required maxLength={120} autoComplete="name" placeholder="Your name" /></div>
        <div className="field"><label htmlFor="e">Email</label><input id="e" name="email" type="email" required maxLength={200} autoComplete="email" placeholder="you@company.com" /></div>
      </div>
      <div className="field"><span className="lbl" id="rs">Reason</span>
        <div className="reasons" role="radiogroup" aria-labelledby="rs">
          {reasons.map((r) => <button key={r} type="button" role="radio" aria-checked={reason === r} className={`reason ${reason === r ? 'on' : ''}`} onClick={() => setReason(r)}>{r}</button>)}
        </div>
      </div>
      <div className="field"><label htmlFor="m">Message</label><textarea id="m" name="message" required rows={3} maxLength={4000} placeholder="What are you building?" /></div>
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: -9999, width: 1, height: 1 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <button type="submit" className="pill-btn solid" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send the signal'}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 12h12M12 6l6 6-6 6" /></svg>
        </button>
        <span className={`form-note ${state === 'ok' ? 'ok' : state === 'err' ? 'err' : ''}`} role="status">{note}</span>
      </div>
    </form>
  );
}

export function Signal() {
  const ref = useRef<HTMLElement>(null);
  useSoundScene(ref, 'sea');
  const links = [
    { label: 'LinkedIn', sub: 'dibyaranisarumagar', href: site.linkedin, icon: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></> },
    { label: 'GitHub', sub: 'dibyamgr', href: site.github, icon: <path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.4a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.5 2.6 5.5 2.9 5.5 2.9a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.3c0 4.6 2.8 5.7 5.5 6a3 3 0 0 0-.8 2.3V21" /> },
    { label: 'Résumé', sub: 'PDF download', href: site.resume, icon: <path d="M7 3h7l5 5v13H7ZM14 3v5h5M10 13h6M10 17h6" /> },
  ];
  return (
    <section id="signal" ref={ref} className="section sea signal">
      <div className="wrap content signal-grid">
        <div className="signal-copy">
          <div className="eyebrow">Contact · Signal Hill</div>
          <h2 className="h2">Send a <em>signal.</em></h2>
          <p className="lede">In 1901 the first wireless signal to cross the Atlantic was received on Signal Hill, just above the harbour. Yours only has to reach my inbox. I’m open to full-time roles.</p>
          <div className="socials">
            {links.map((l) => (
              <a key={l.label} className="social" href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                <span className="i"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">{l.icon}</svg></span>
                <span><span style={{ display: 'block', fontSize: 15 }}>{l.label}</span><span className="label">{l.sub}</span></span>
              </a>
            ))}
          </div>
        </div>
        <Reveal><ContactForm /></Reveal>
      </div>
    </section>
  );
}

/* ---------------- goodbye ---------------- */
export function Goodbye() {
  const [wished, setWished] = useState(0);
  const wish = () => {
    setWished((w) => w + 1);
    window.dispatchEvent(new Event('voyage:wish'));
  };
  return (
    <section id="goodbye" className="goodbye">
      <div className="wrap goodbye-inner">
        <div className="eyebrow">Before you go</div>
        <Split as="p" className="goodbye-text" text="Thanks for walking this far with me. I hope your coffee is warm, your builds are green, and someone says something kind to you today." />
        <button type="button" className="wish-btn" onClick={wish}>
          <span className="wish-night">✦ Catch a falling star</span>
          <span className="wish-day">Send the birds off</span>
        </button>
        {wished > 0 && (
          <p className="wish-msg" key={wished}>
            <span className="wish-night">Quick, make a wish. I hope it comes true, and that you find what you’re looking for.</span>
            <span className="wish-day">There they go. May they carry your wish somewhere warm.</span>
          </p>
        )}
        {wished > 0 && <span className="falling-star" key={`s${wished}`} aria-hidden="true" />}
      </div>
      <footer className="footer">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <span className="foot-made">Bootstrapped with AI. Ideas, taste and every wild detail by Dibya · Updated {site.updated}</span>
        <span className="foot-links"><Link href="/blog">Blog</Link><Link href="/projects">Projects</Link><a href="#top" onClick={(e) => { if (window.__lenis) { e.preventDefault(); window.__lenis.scrollTo(0, { duration: 2.4 }); } }}>Back to the sea ↑</a></span>
      </footer>
    </section>
  );
}
