import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import './globals.css';
import { site, skills } from '@/lib/data';
import SmoothScroll from '@/components/SmoothScroll';
import CursorLantern from '@/components/CursorLantern';
import { SoundProvider } from '@/components/Sound';
import Nav from '@/components/Nav';
import VisitTracker from '@/components/VisitTracker';
import Ripples from '@/components/Ripples';

const title = `${site.name} · ${site.role} & Full-Stack Software Developer`;
const description = `${site.name} (Dibya Magar) is an AI and full-stack software engineer in ${site.place}, Canada. ${site.summary}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s · ${site.name}` },
  description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    'Dibya Rani Saru Magar', 'Dibya Magar', 'Dibya Rani Magar', 'Dibya Saru Magar', 'AI Engineer', 'Software Developer', 'Full-Stack Developer',
    'St. John’s', 'Newfoundland', 'Canada', 'RAG', 'LLM', 'Node.js', 'TypeScript', 'Java', 'Spring Boot', 'React', 'Next.js', 'portfolio',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'profile', url: site.url, siteName: site.name, title, description,
    firstName: 'Dibya Rani', lastName: 'Saru Magar', locale: 'en_CA',
  },
  twitter: { card: 'summary_large_image', title, description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = {
  themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#14161c' }, { media: '(prefers-color-scheme: light)', color: '#cfe2f2' }],
};

// Applies the saved theme before paint, so day mode never flashes night (and night never flashes day).
const themeScript = `try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=t==='day'?'day':'night'}catch(e){document.documentElement.dataset.theme='night'}`;

const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  alternateName: ['Dibya Magar', 'Dibya Rani Magar'],
  url: site.url,
  image: `${site.url}/images/avatar.webp`,
  jobTitle: site.role,
  description: site.summary,
  address: { '@type': 'PostalAddress', addressLocality: 'St. John’s', addressRegion: 'NL', addressCountry: 'CA' },
  alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'Memorial University of Newfoundland' }, { '@type': 'CollegeOrUniversity', name: 'Leeds Beckett University' }],
  knowsAbout: skills.flatMap((s) => s.items).slice(0, 30),
  sameAs: [site.linkedin, site.github],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </head>
      <body>
        <SoundProvider>
          <SmoothScroll />
          <Nav />
          <CursorLantern />
          <Ripples />
          <VisitTracker />
          <main>{children}</main>
        </SoundProvider>
      </body>
    </html>
  );
}
