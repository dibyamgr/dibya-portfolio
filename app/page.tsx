import Hero from '@/components/Hero';
import Climb from '@/components/Climb';
import ProjectsBoard from '@/components/Projects';
import { BaseCamp, Dispatches, Goodbye, KindWords, Learning, Signal, Skills } from '@/components/Sections';
import { Split } from '@/components/Reveal';
import { publishedPosts, postMeta } from '@/lib/blog';
import Link from 'next/link';
import World from '@/components/world/World';
import Compass from '@/components/Compass';

export default function Home() {
  const posts = publishedPosts().filter((p) => !p.draft).map(postMeta);
  return (
    <>
      <World />
      <Compass />
      <Hero />
      <Climb />
      <Skills />
      <section id="built" className="section built">
        <div className="wrap">
          <p className="story">At every camp I built something. These are the ones worth carrying down the mountain.</p>
          <div className="built-head">
            <div style={{ flex: 1, minWidth: 280 }}>
              <div className="eyebrow">Projects · Leeds</div>
              <Split as="h2" className="h2" text="AI first, full-stack underneath" italicFrom={2} />
            </div>
            <p className="soft" style={{ maxWidth: 380, fontSize: 15, margin: 0 }}>Applied AI, APIs and architecture. Every card opens a case study: the problem, the architecture and the decisions behind it. <Link href="/projects" className="hi">Full project log →</Link></p>
          </div>
          <ProjectsBoard limit={6} />
        </div>
      </section>
      <BaseCamp />
      <KindWords />
      <Learning />
      <Dispatches posts={posts} />
      <Signal />
      <Goodbye />
    </>
  );
}
