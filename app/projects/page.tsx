import type { Metadata } from 'next';
import Link from 'next/link';
import PageSky from '@/components/PageSky';
import ProjectsBoard from '@/components/Projects';
import { Split } from '@/components/Reveal';

export const metadata: Metadata = { title: 'Projects', description: 'Applied AI, APIs and architecture. Every project named for a Himalayan peak.' };

export default function ProjectsPage() {
  return (
    <div className="page">
      <PageSky seed={6} />
      <div className="wrap">
        <div className="crumbs"><Link href="/">Home</Link><span>/</span><span>Project log</span></div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 30, flexWrap: 'wrap', marginTop: 24 }}>
          <div style={{ flex: 1, minWidth: 300 }}>
            <div className="eyebrow">The pack · {new Date().getFullYear()}</div>
            <Split as="h1" className="h2" text="Things I’ve built, peak by peak" italicFrom={3} />
          </div>
          <p className="soft" style={{ maxWidth: 380, margin: 0, fontSize: 15 }}>Applied AI, APIs and architecture. Filter by trail, open a project’s architecture, or head to the code. More on <a href="https://github.com/dibyamgr" className="hi">GitHub</a>.</p>
        </div>
        <ProjectsBoard />
      </div>
    </div>
  );
}
