'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { camps, type Camp } from '@/lib/data';
import Modal from './Modal';
import CompanyLink from './CompanyLink';

export function ArchDiagram({ nodes }: { nodes: { label: string; sub: string; accent?: boolean }[] }) {
  return (
    <div className="arch">
      {nodes.map((n, k) => (
        <div key={n.label} className={`arch-node ${n.accent ? 'accent' : ''}`} style={{ ['--k' as string]: k }}>
          <div className="arch-label">{n.label}</div>
          <div className="arch-sub">{n.sub}</div>
        </div>
      ))}
    </div>
  );
}

export default function CampModal({ camp, onClose, onNav }: { camp: Camp; onClose: () => void; onNav: (n: number) => void }) {
  const i = camp.n - 1;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && i < camps.length - 1) onNav(i + 1);
      if (e.key === 'ArrowLeft' && i > 0) onNav(i - 1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [i, onNav]);

  return (
    <Modal onClose={onClose} labelledBy="camp-title">
      <div key={camp.slug} className="modal-body">
        <div className="eyebrow">{camp.camp} · {camp.altitude} · {camp.when}</div>
        <h2 id="camp-title" className="modal-title">{camp.company}</h2>
        <div className="co-row"><span className="soft">{camp.role} · {camp.where}</span><CompanyLink href={camp.site} company={camp.company} /></div>
        <div className="modal-grid">
          <div>
            <p className="modal-lead">{camp.lead}</p>
            <div className="label">What I worked on</div>
            <ul className="modal-list">{camp.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
            {camp.metrics.length > 0 && (
              <div className="modal-metrics">
                {camp.metrics.map((m) => <div key={m.l}><b>{m.v}</b><span>{m.l}</span></div>)}
              </div>
            )}
          </div>
          <div className="modal-side">
            <div className="label">{camp.arch ? 'How it fit together' : 'Stack'}</div>
            {camp.arch && <ArchDiagram nodes={camp.arch} />}
            <div className="tagrow" style={{ marginTop: camp.arch ? 18 : 0 }}>{camp.stack.map((s) => <span key={s} className="tag">{s}</span>)}</div>
            <blockquote className="modal-quote">“{camp.quote}”</blockquote>
          </div>
        </div>
        <footer className="modal-foot">
          <Link href={`/experience/${camp.slug}`} className="pill-btn small">Open the full log ↗</Link>
          <span style={{ flex: 1 }} />
          {i > 0 && <button type="button" className="pill-btn small ghost" onClick={() => onNav(i - 1)}>← {camps[i - 1].company}</button>}
          {i < camps.length - 1 && <button type="button" className="pill-btn small solid" onClick={() => onNav(i + 1)}>{camps[i + 1].company} →</button>}
        </footer>
      </div>
    </Modal>
  );
}
