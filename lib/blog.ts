import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

// Posts are Markdown files in content/blog.
// Front matter: title, date (YYYY-MM-DD), summary, tag, kicker (optional small line above the title), draft.
// Pattern to follow: content/POST_TEMPLATE.md. Sketch figures are inline <figure class="sketch"><svg>…</svg></figure>.
const dir = path.join(process.cwd(), 'content/blog');

export type Post = {
  slug: string; title: string; date: string; summary: string; tag: string; kicker: string;
  minutes: number; html: string; toc: { id: string; text: string }[]; draft: boolean;
};

const slugify = (s: string) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function read(file: string): Post {
  const raw = fs.readFileSync(path.join(dir, file), 'utf8');
  const { data, content } = matter(raw);
  // reading time from prose only: drop inline HTML (sketch SVGs) and link targets
  const prose = content.replace(/<figure[\s\S]*?<\/figure>/g, '').replace(/<[^>]+>/g, ' ').replace(/\]\([^)]*\)/g, ']');
  const words = prose.split(/\s+/).filter(Boolean).length;
  // give every h2 an id so the contents list can link to it
  const toc: { id: string; text: string }[] = [];
  const html = (marked.parse(content, { async: false }) as string).replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
    const id = slugify(inner);
    toc.push({ id, text: inner.replace(/<[^>]+>/g, '') });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return {
    slug: file.replace(/\.md$/, ''),
    title: String(data.title ?? 'Untitled'),
    date: String(data.date ?? ''),
    summary: String(data.summary ?? ''),
    tag: String(data.tag ?? 'Notes'),
    kicker: String(data.kicker ?? ''),
    draft: Boolean(data.draft),
    minutes: Math.max(1, Math.round(words / 220)),
    html,
    toc,
  };
}

export function allPosts(): Post[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map(read).sort((a, b) => (a.date < b.date ? 1 : -1));
}
/** Posts visitors should see. Drafts are never listed, but you can still preview one at /blog/<file-name>. */
export function publishedPosts(): Post[] {
  return allPosts().filter((p) => !p.draft);
}
export function getPost(slug: string) { return allPosts().find((p) => p.slug === slug); }
export const postMeta = (p: Post) => ({ slug: p.slug, title: p.title, date: p.date, summary: p.summary, minutes: p.minutes, tag: p.tag });
