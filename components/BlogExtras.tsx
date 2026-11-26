'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { niceDate } from '@/lib/format';

/** Thin bar across the top that fills as you read. */
export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let id = 0;
    const loop = () => {
      const a = document.querySelector('.prose') as HTMLElement | null;
      if (a && bar.current) {
        const r = a.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (window.innerHeight * 0.5 - r.top) / r.height));
        bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
  return <div className="read-progress" aria-hidden="true"><div ref={bar} /></div>;
}

/** Sticky contents list for a post, built from its headings. */
export function PostToc({ items }: { items: { id: string; text: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-20% 0px -70% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);
  if (items.length < 3) return null;
  return (
    <nav className="post-toc" aria-label="Contents">
      <div className="label">Contents</div>
      <ol>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} className={active === i.id ? 'on' : ''} onClick={(e) => {
              const el = document.getElementById(i.id); if (!el) return;
              e.preventDefault();
              if (window.__lenis) window.__lenis.scrollTo(el, { offset: -100, duration: 1.1 }); else el.scrollIntoView({ behavior: 'smooth' });
            }}>{i.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

type Meta = { slug: string; title: string; date: string; summary: string; minutes: number; tag: string; kicker: string; draft: boolean };

/** The blog index: the newest post as a big card, then the rest, filterable by topic. */
export function BlogIndex({ posts }: { posts: Meta[] }) {
  const tags = ['All', ...Array.from(new Set(posts.map((p) => p.tag)))];
  const [tag, setTag] = useState('All');
  const list = posts.filter((p) => tag === 'All' || p.tag === tag);
  const [first, ...rest] = list;
  return (
    <>
      <div className="filters" role="tablist" aria-label="Filter posts by topic">
        {tags.map((t) => (
          <button key={t} role="tab" aria-selected={tag === t} className={`filter ${tag === t ? 'on' : ''}`} onClick={() => setTag(t)}>
            {t}{t !== 'All' && <small className="filter-n">{posts.filter((p) => p.tag === t).length}</small>}
          </button>
        ))}
      </div>
      {first && (
        <Link href={`/blog/${first.slug}`} className="blog-feature" key={first.slug + tag}>
          <span className="bf-badge">{tag === 'All' ? 'Latest' : first.tag}</span>
          <div className="label">{first.kicker || first.tag} · {niceDate(first.date)} · {first.minutes} min read</div>
          <h2>{first.title}</h2>
          <p>{first.summary}</p>
          <span className="bf-read">Read the dispatch <span aria-hidden="true">→</span></span>
        </Link>
      )}
      <div className="blog-cards">
        {rest.map((p, i) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="blog-card" style={{ ['--i' as string]: i }}>
            <div className="label">{p.tag}{p.draft ? ' · draft' : ''}</div>
            <h3>{p.title}</h3>
            <p>{p.summary}</p>
            <div className="bc-foot"><span>{niceDate(p.date)}</span><span>{p.minutes} min →</span></div>
          </Link>
        ))}
      </div>
    </>
  );
}
