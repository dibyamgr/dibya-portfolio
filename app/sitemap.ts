import type { MetadataRoute } from 'next';
import { allPosts } from '@/lib/blog';
import { camps, projects, sideProjects, site } from '@/lib/data';

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${site.url}${p}`;
  return [
    { url: u('/'), priority: 1, changeFrequency: 'monthly' },
    { url: u('/projects'), priority: 0.8 },
    { url: u('/blog'), priority: 0.8 },
    ...projects.map((p) => ({ url: u(`/projects/${p.slug}`), priority: 0.7 })),
    ...camps.map((c) => ({ url: u(`/experience/${c.slug}`), priority: 0.6 })),
    ...sideProjects.map((s) => ({ url: u(`/side/${s.slug}`), priority: 0.5 })),
    ...allPosts().filter((p) => !p.draft).map((p) => ({ url: u(`/blog/${p.slug}`), lastModified: p.date, priority: 0.6 })),
  ];
}
