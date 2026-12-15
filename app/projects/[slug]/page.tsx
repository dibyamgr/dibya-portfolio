import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageSky from '@/components/PageSky';
import { ArchDiagram } from '@/components/CampModal';
import { GitHubIcon } from '@/components/Projects';
import { Reveal } from '@/components/Reveal';
import { Diagram, Flow, LiveDemo, Toc } from '@/components/CaseStudy';
import CompanyLink from '@/components/CompanyLink';
import { projects, site } from '@/lib/data';

export function generateStaticParams() { return projects.map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: `${p.title}: case study`, description: `${p.text} A project by ${site.name}.`, alternates: { canonical: `/projects/${p.slug}` } } : {};
}

const real = (s?: string) => !!s && !s.trim().startsWith('['); // hide unfilled [placeholders] from visitors

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const i = projects.indexOf(p);
  const prev = projects[i - 1], next = projects[i + 1];
  const demo = p.demo && p.demo !== '#' ? p.demo : undefined;
  const note = real(p.note) ? p.note : undefined;

  const toc = [
    { id: 'story', label: 'The story', show: !!(p.problem || p.approach) },
    { id: 'demo', label: 'Try it', show: !!demo },
    { id: 'how', label: 'How it works', show: !!p.flow?.length },
    { id: 'features', label: 'Features', show: !!p.features?.length },
    { id: 'screens', label: 'Screenshots', show: !!p.gallery?.length },
    { id: 'architecture', label: 'Architecture', show: !!(p.layers?.length || p.diagram) },
    { id: 'stack', label: 'Tech stack', show: !!p.stack?.length },
    { id: 'api', label: 'API', show: !!p.api?.length },
    { id: 'decisions', label: 'Decisions', show: !!p.decisions?.length },
    { id: 'hard', label: 'What was hard', show: !!p.challenges?.length },
    { id: 'learned', label: 'What I learned', show: !!(p.lessons?.length || note) },
    { id: 'next', label: 'What’s next', show: !!p.next?.length },
    { id: 'refs', label: 'Data & citations', show: !!p.citations?.length },
  ].filter((t) => t.show);
  let n = 0;
  const num = () => String(++n).padStart(2, '0');

  return (
    <article className="page case">
      <PageSky seed={i * 3 + 2} />
      <div className="wrap">
        <div className="crumbs"><Link href="/">Home</Link><span>/</span><Link href="/projects">Projects</Link><span>/</span><span>{p.peak}</span></div>

        <header className="case-hero">
          <div className="eyebrow">{p.eyebrow} · Peak {String(i + 1).padStart(2, '0')} · {p.peak}{p.status ? ` · ${p.status}` : ''}</div>
          <h1 className="h2" style={{ fontSize: 'clamp(46px,6.5vw,96px)' }}>{p.title}</h1>
          {p.tagline && <p className="case-tagline">{p.tagline}</p>}
          <p className="lede" style={{ fontSize: 19, maxWidth: 760 }}>{p.text}</p>
          {p.company && (
            <div className="company-banner">
              <span className="cb-badge"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>Company project</span>
              <p>Built at <b>{p.company.name}</b>.{p.company.private ? ' The code belongs to the company and stays private, so this page walks through what I built, how it works and what I learned.' : ''}</p>
              <CompanyLink href={p.company.site} company={p.company.name} size="sm" />
            </div>
          )}
          <div className="case-actions">
            {demo && <a className="pill-btn solid" href={demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
            {p.code && <a className={`pill-btn ${demo ? '' : 'solid'}`} href={p.code} target="_blank" rel="noreferrer"><GitHubIcon /> View the code</a>}
            {!p.code && p.company?.private && <span className="pill-btn locked" title="Company code is private"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg> Private repository</span>}
            {p.report && (
              <a className={`pill-btn ${demo || p.code ? '' : 'solid'} report-btn`} href={p.report.href} download>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
                {p.report.label ?? 'Download the report'}{p.report.size ? <small>{p.report.size}</small> : null}
              </a>
            )}
            {p.links?.map((l) => <a key={l.href} className="pill-btn" href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>)}
          </div>
          {p.context && (
            <dl className="case-context">
              {p.context.map((c) => <div key={c.label}><dt>{c.label}</dt><dd>{c.value}</dd></div>)}
              <div><dt>Built with</dt><dd>{p.tags.slice(0, 4).join(' · ')}</dd></div>
            </dl>
          )}
        </header>

        {p.glance && p.glance.length > 0 && (
          <div className="glance">{p.glance.map((m, k) => <Reveal key={m.l} delay={k * 90} className="glance-item"><b>{m.v}</b><span>{m.l}</span></Reveal>)}</div>
        )}

        <div className="case-layout">
          {toc.length > 3 && <Toc items={toc} />}
          <div className="case-main">
            {(p.problem || p.approach) && (
              <section id="story" className="case-section first">
                <div className="case-grid">
                  <Reveal className="case-block"><div className="case-n">{num()}</div><div className="label">The problem</div><p>{p.problem}</p></Reveal>
                  <Reveal className="case-block" delay={100}><div className="case-n">{num()}</div><div className="label">The approach</div><p>{p.approach}</p></Reveal>
                </div>
              </section>
            )}

            {demo && (
              <section id="demo" className="case-section">
                <div className="label">{num()} · Try it</div>
                <h2 className="case-h">Take it for a spin</h2>
                <LiveDemo url={demo} title={p.title} />
              </section>
            )}

            {p.flow && p.flow.length > 0 && (
              <section id="how" className="case-section">
                <div className="label">{num()} · How it works</div>
                <h2 className="case-h">{p.slug === 'student-support-chatbot' ? 'The life of a question' : 'Step by step'}</h2>
                <Flow steps={p.flow} label={`How ${p.title} works`} />
              </section>
            )}

            {p.features && p.features.length > 0 && (
              <section id="features" className="case-section">
                <div className="label">{num()} · Features</div>
                <h2 className="case-h">What it can do</h2>
                <div className="feature-grid">
                  {p.features.map((f, k) => (
                    <Reveal key={f.title} delay={k * 60} className="feature"><span className="feature-dot" aria-hidden="true" /><h3>{f.title}</h3><p>{f.text}</p></Reveal>
                  ))}
                </div>
              </section>
            )}

            {p.gallery && p.gallery.length > 0 && (
              <section id="screens" className="case-section">
                <div className="label">{num()} · Screenshots</div>
                <h2 className="case-h">See it in action</h2>
                <div style={{ display: 'grid', gap: 18 }}>
                  {p.gallery.map((g) => <Diagram key={g.src} src={g.src} alt={g.alt} caption={g.caption} />)}
                </div>
              </section>
            )}

            {(p.diagram || (p.layers && p.layers.length > 0)) && (
              <section id="architecture" className="case-section">
                <div className="label">{num()} · Architecture</div>
                <h2 className="case-h">How it fits together</h2>
                {p.diagram && <Diagram src={p.diagram.src} alt={p.diagram.alt} caption={p.diagram.caption} />}
                {p.layers && p.layers.length > 0 && <div className="panel" style={{ marginTop: 18 }}><ArchDiagram nodes={p.layers.map((l, k) => ({ label: l.name, sub: l.what, accent: k === 0 }))} /></div>}
              </section>
            )}

            {p.stack && p.stack.length > 0 && (
              <section id="stack" className="case-section">
                <div className="label">{num()} · Tech stack</div>
                <h2 className="case-h">The tools, layer by layer</h2>
                <div className="stack-grid">
                  {p.stack.map((g, k) => (
                    <Reveal key={g.group} delay={k * 70} className="stack-col">
                      <div className="stack-g">{g.group}</div>
                      <div className="tagrow">{g.items.map((t) => <span key={t} className="tag">{t}</span>)}</div>
                    </Reveal>
                  ))}
                </div>
              </section>
            )}

            {p.api && p.api.length > 0 && (
              <section id="api" className="case-section">
                <div className="label">{num()} · API</div>
                <h2 className="case-h">The API surface</h2>
                <div className="api-table" role="table" aria-label="API endpoints">
                  {p.api.map((r) => (
                    <div key={r.method + r.path} className="api-row" role="row">
                      <span role="cell" className={`method m-${r.method.toLowerCase()}`}>{r.method}</span>
                      <code role="cell">{r.path}</code>
                      <span role="cell" className="api-what">{r.what}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {p.decisions && p.decisions.length > 0 && (
              <section id="decisions" className="case-section">
                <div className="label">{num()} · System decisions</div>
                <h2 className="case-h">Choices, and why</h2>
                <div className="decisions">
                  {p.decisions.map((d, k) => (
                    <Reveal key={d.title} delay={k * 70} className="decision">
                      <span className="case-n">{String(k + 1).padStart(2, '0')}</span>
                      <h3>{d.title}</h3>
                      <p>{d.why}</p>
                    </Reveal>
                  ))}
                </div>
              </section>
            )}

            {p.challenges && p.challenges.length > 0 && (
              <section id="hard" className="case-section">
                <div className="label">{num()} · What was hard</div>
                <h2 className="case-h">Where it fought back</h2>
                <div className="hard-list">
                  {p.challenges.map((c, k) => (
                    <Reveal key={c.title} delay={k * 70} className="hard"><span className="hard-ico" aria-hidden="true">⚑</span><div><h3>{c.title}</h3><p>{c.text}</p></div></Reveal>
                  ))}
                </div>
              </section>
            )}

            {(p.lessons?.length || note) && (
              <section id="learned" className="case-section">
                <div className="label">{num()} · What I learned</div>
                <h2 className="case-h">What I’m taking with me</h2>
                {p.lessons && p.lessons.length > 0 && (
                  <ul className="lessons">{p.lessons.map((l, k) => <Reveal as="li" key={l} delay={k * 70}><span aria-hidden="true">✦</span>{l}</Reveal>)}</ul>
                )}
                {note && (
                  <Reveal className="field-note">
                    <span className="tape" aria-hidden="true" />
                    <div className="fn-head"><span>Field note</span><span>{p.peak} · {p.context?.find((c) => c.label === 'When')?.value ?? 'from the trail'}</span></div>
                    <p>{note}</p>
                    <div className="fn-sign">— Dibya</div>
                  </Reveal>
                )}
              </section>
            )}

            {p.next && p.next.length > 0 && (
              <section id="next" className="case-section">
                <div className="label">{num()} · What’s next</div>
                <h2 className="case-h">If I kept climbing</h2>
                <ol className="next-list">{p.next.map((x) => <li key={x}>{x}</li>)}</ol>
              </section>
            )}

            {p.citations && p.citations.length > 0 && (
              <section id="refs" className="case-section">
                <div className="label">{num()} · Data &amp; citations</div>
                <h2 className="case-h">Standing on shoulders</h2>
                <ol className="next-list">{p.citations.map((c) => <li key={c.text}>{c.text}{c.href && <> <a href={c.href} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>{c.href.replace(/^https?:\/\//, '')}</a></>}</li>)}</ol>
              </section>
            )}
          </div>
        </div>

        <nav className="exp-nav" aria-label="Other projects">
          {prev ? <Link href={`/projects/${prev.slug}`}><div className="label">← {prev.peak}</div><div className="serif" style={{ fontSize: 26, marginTop: 6 }}>{prev.title}</div></Link> : <Link href="/projects"><div className="label">←</div><div className="serif" style={{ fontSize: 26, marginTop: 6 }}>All projects</div></Link>}
          {next ? <Link href={`/projects/${next.slug}`} style={{ textAlign: 'right' }}><div className="label">{next.peak} →</div><div className="serif" style={{ fontSize: 26, marginTop: 6 }}>{next.title}</div></Link> : <Link href="/#signal" style={{ textAlign: 'right' }}><div className="label">→</div><div className="serif" style={{ fontSize: 26, marginTop: 6 }}>Let’s build the next one</div></Link>}
        </nav>
      </div>
    </article>
  );
}
