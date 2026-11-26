import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageSky from '@/components/PageSky';
import { PostToc, ReadingProgress } from '@/components/BlogExtras';
import { getPost, publishedPosts } from '@/lib/blog';
import { niceDate } from '@/lib/format';
import { site } from '@/lib/data';

export function generateStaticParams() { return publishedPosts().map((p) => ({ slug: p.slug })); }
export const dynamicParams = true; // drafts still open by direct link

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getPost((await params).slug);
  return p ? { title: p.title, description: p.summary, authors: [{ name: site.name }], openGraph: { type: 'article', title: p.title, description: p.summary, publishedTime: p.date, authors: [site.name] }, alternates: { canonical: `/blog/${p.slug}` } } : {};
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const posts = publishedPosts();
  const i = posts.findIndex((p) => p.slug === post.slug);
  const newer = posts[i - 1], older = posts[i + 1];
  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.summary,
    datePublished: post.date, author: { '@type': 'Person', name: site.name, url: site.url }, url: `${site.url}/blog/${post.slug}`,
  };
  return (
    <article className="page post-page">
      <ReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageSky seed={post.slug.length + 3} />
      <div className="wrap">
        <div className="crumbs"><Link href="/">Home</Link><span>/</span><Link href="/blog">Dispatches</Link><span>/</span><span>{post.tag}</span></div>
        <header className="post-hero">
          <div className="eyebrow">{post.kicker || post.tag}</div>
          <h1 className="h2">{post.title}</h1>
          <p className="lede">{post.summary}</p>
          <div className="post-byline">
            <img src="/images/avatar.webp" alt="" width={40} height={40} />
            <span><b>{site.short}</b><small>{niceDate(post.date)} · {post.minutes} min read</small></span>
          </div>
        </header>
        <div className="post-layout">
          <PostToc items={post.toc} />
          <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
        </div>
        <aside className="author-card">
          <img src="/images/avatar.webp" alt="" width={64} height={64} />
          <div><div className="label">Written by</div><div className="serif" style={{ fontSize: 24 }}>{site.name}</div><div className="soft" style={{ fontSize: 14.5 }}>{site.role} in {site.place}. Writes about what broke, how it got fixed, and whatever she can’t stop reading about.</div></div>
        </aside>
        <nav className="exp-nav" aria-label="More dispatches" style={{ maxWidth: 820, marginLeft: 'auto', marginRight: 'auto' }}>
          {newer ? <Link href={`/blog/${newer.slug}`}><div className="label">← Newer</div><div className="serif" style={{ fontSize: 24, marginTop: 6 }}>{newer.title}</div></Link> : <Link href="/blog"><div className="label">←</div><div className="serif" style={{ fontSize: 24, marginTop: 6 }}>All dispatches</div></Link>}
          {older ? <Link href={`/blog/${older.slug}`} style={{ textAlign: 'right' }}><div className="label">Older →</div><div className="serif" style={{ fontSize: 24, marginTop: 6 }}>{older.title}</div></Link> : <Link href="/#signal" style={{ textAlign: 'right' }}><div className="label">→</div><div className="serif" style={{ fontSize: 24, marginTop: 6 }}>Say hello</div></Link>}
        </nav>
      </div>
    </article>
  );
}
