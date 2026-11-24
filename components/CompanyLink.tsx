'use client';
/** A small "visit the company" pill: globe, domain, and an arrow that slides out on hover. Renders nothing without a URL. */
export default function CompanyLink({ href, company, size = 'md' }: { href?: string; company: string; size?: 'sm' | 'md' }) {
  if (!href) return null;
  let domain = href;
  try { domain = new URL(href).hostname.replace(/^www\./, ''); } catch {}
  return (
    <a className={`co-link ${size}`} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${company} (${domain}), opens in a new tab`}
      onClick={(e) => e.stopPropagation()}>
      <svg className="co-globe" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3Z" />
      </svg>
      <span className="co-domain">{domain}</span>
      <span className="co-arrow" aria-hidden="true">↗</span>
    </a>
  );
}
