import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageSky from '@/components/PageSky';
import { Reveal } from '@/components/Reveal';
import { DeviceArt } from '@/components/Sections';
import { sideProjects, site } from '@/lib/data';

export function generateStaticParams() { return sideProjects.map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = sideProjects.find((x) => x.slug === slug);
  return p ? { title: p.title, description: `${p.text} A side project by ${site.name}.`, alternates: { canonical: `/side/${p.slug}` } } : {};
}

export default async function SidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = sideProjects.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <article className="page">
      <PageSky seed={9} />
      <div className="wrap">
        <div className="crumbs"><Link href="/">Home</Link><span>/</span><Link href="/#basecamp">Side quests</Link><span>/</span><span>{p.title}</span></div>
        <header className="case-hero">
          <div className="eyebrow">Side quest · Hardware</div>
          {p.status === 'in-progress' && <span className="wip-tag inline"><i aria-hidden="true" />In progress · still on the workbench</span>}
          <h1 className="h2" style={{ fontSize: 'clamp(44px,6vw,90px)' }}>{p.title}</h1>
          <p className="lede" style={{ fontSize: 20, maxWidth: 720 }}>{p.text}</p>
        </header>

        <div className="side-page">
          <div className="side-video">
            {p.video ? (
              <video src={p.video} controls playsInline preload="metadata" poster={p.image || undefined} />
            ) : p.image ? (
              <Image src={p.image} alt={p.title} fill sizes="(max-width: 900px) 100vw, 700px" />
            ) : (
              <div className="video-empty"><DeviceArt /><span className="label">Build video coming soon</span></div>
            )}
          </div>
          <aside className="panel side-parts-panel">
            <div className="label">What you need</div>
            <ul className="parts">{p.parts.map((x) => <li key={x}><span aria-hidden="true">✦</span>{x}</li>)}</ul>
            {p.instagram && (
              <a className="pill-btn solid" href={p.instagram} target="_blank" rel="noreferrer" style={{ marginTop: 22 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
                Watch the build on Instagram
              </a>
            )}
          </aside>
        </div>

        <div className="decisions" style={{ marginTop: 60 }}>
          {p.story.map((s, k) => (
            <Reveal key={s.heading} delay={k * 80} className="decision">
              <span className="case-n">{String(k + 1).padStart(2, '0')}</span>
              <h3>{s.heading}</h3>
              <p>{s.body}</p>
            </Reveal>
          ))}
        </div>

        <nav className="exp-nav" aria-label="More">
          <Link href="/#basecamp"><div className="label">←</div><div className="serif" style={{ fontSize: 26, marginTop: 6 }}>All side quests</div></Link>
          <Link href="/projects" style={{ textAlign: 'right' }}><div className="label">→</div><div className="serif" style={{ fontSize: 26, marginTop: 6 }}>The serious projects</div></Link>
        </nav>
      </div>
    </article>
  );
}
