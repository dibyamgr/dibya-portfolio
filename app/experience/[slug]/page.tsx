import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageSky from '@/components/PageSky';
import { ArchDiagram } from '@/components/CampModal';
import { Reveal } from '@/components/Reveal';
import CompanyLink from '@/components/CompanyLink';
import { camps, site } from '@/lib/data';

export function generateStaticParams() { return camps.map((c) => ({ slug: c.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = camps.find((x) => x.slug === slug);
  return c ? { title: `${c.role} at ${c.company}`, description: `${site.name}: ${c.lead}`, alternates: { canonical: `/experience/${c.slug}` } } : {};
}

export default async function ExperiencePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = camps.find((x) => x.slug === slug);
  if (!c) notFound();
  const prev = camps[c.n - 2];
  const next = camps[c.n];
  return (
    <div className="page">
      <PageSky seed={c.n * 5} />
      <div className="wrap">
        <div className="crumbs"><Link href="/">Home</Link><span>/</span><Link href="/#climb">My Everest</Link><span>/</span><span>{c.camp}</span></div>
        <div className="trail">{camps.map((x) => <Link key={x.slug} href={`/experience/${x.slug}`} className={x.slug === c.slug ? 'on' : ''}>{x.camp} · {x.company}</Link>)}</div>
        <div className="exp-hero">
          <div>
            <div className="eyebrow">{c.camp} · {c.altitude} · {c.when}</div>
            <h1 className="h2" style={{ fontSize: 'clamp(48px,7vw,104px)' }}>{c.company}</h1>
            <div className="soft" style={{ marginTop: 12, fontSize: 18 }}>{c.role} · {c.where}  {c.remote ? "· Remote, On-site in Nepal" : ""}</div>
            <p className="lede" style={{ fontSize: 20 }}>{c.lead}</p>
            <div style={{ marginTop: 22 }}><CompanyLink href={c.site} company={c.company} /></div>
          </div>
          <div className="alt-badge" aria-hidden="true">{String(c.n).padStart(2, '0')}</div>
        </div>
        {c.metrics.length > 0 && (
          <div className="exp-metrics">
            {c.metrics.map((m, i) => <Reveal key={m.l} delay={i * 100}><b>{m.v}</b><span>{m.l}</span></Reveal>)}
          </div>
        )}
        <div className="exp-body">
          <div>
            <div className="label">What I worked on</div>
            <ul className="big">{c.highlights.map((h, i) => <Reveal as="li" key={h} delay={i * 60}>{h}</Reveal>)}</ul>
            <blockquote className="modal-quote" style={{ marginTop: 34 }}>“{c.quote}”</blockquote>
          </div>
          <div className="panel">
            <div className="label">{c.arch ? 'How it fit together' : 'Stack'}</div>
            {c.arch && <ArchDiagram nodes={c.arch} />}
            <div className="tagrow" style={{ marginTop: c.arch ? 18 : 0 }}>{c.stack.map((s) => <span key={s} className="tag">{s}</span>)}</div>
          </div>
        </div>
        <nav className="exp-nav" aria-label="Other camps">
          {prev ? <Link href={`/experience/${prev.slug}`}><div className="label">← {prev.camp}</div><div className="serif" style={{ fontSize: 26, marginTop: 6 }}>{prev.company}</div></Link> : <span />}
          {next ? <Link href={`/experience/${next.slug}`} style={{ textAlign: 'right' }}><div className="label">{next.camp} →</div><div className="serif" style={{ fontSize: 26, marginTop: 6 }}>{next.company}</div></Link>
            : <Link href="/#signal" style={{ textAlign: 'right' }}><div className="label">Summit →</div><div className="serif" style={{ fontSize: 26, marginTop: 6 }}>Your team?</div></Link>}
        </nav>
      </div>
    </div>
  );
}
