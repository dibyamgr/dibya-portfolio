import type { Metadata } from 'next';
import Link from 'next/link';
import PageSky from '@/components/PageSky';
import { Split } from '@/components/Reveal';
import { BlogIndex } from '@/components/BlogExtras';
import { publishedPosts } from '@/lib/blog';
import { site } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Dispatches',
  description: `Notes by ${site.name} on AI, backend systems and the occasional detour into biotech: what I tried, what broke, and what I learned.`,
  alternates: { canonical: '/blog' },
};

export default function BlogPage() {
  const posts = publishedPosts().map(({ slug, title, date, summary, minutes, tag, kicker, draft }) => ({ slug, title, date, summary, minutes, tag, kicker, draft }));
  return (
    <div className="page">
      <PageSky seed={12} />
      <div className="wrap">
        <div className="crumbs"><Link href="/">Home</Link><span>/</span><span>Dispatches</span></div>
        <div className="eyebrow" style={{ marginTop: 24 }}>Blog · {posts.length} dispatches</div>
        <Split as="h1" className="h2" text="Dispatches from the north" italicFrom={1} />
        <p className="lede">Notes on AI and backend systems, plus detours into whatever I can’t stop reading about (lately, biotech). Every post links its sources, so you can check my homework.</p>
        <BlogIndex posts={posts} />
      </div>
    </div>
  );
}
