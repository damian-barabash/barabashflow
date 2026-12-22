// Blog data helpers — used at BUILD TIME by the /blog pages (SSG: every post
// becomes a real static HTML page, which is the whole SEO point).
import { mediaUrl, restGet } from './supabase';
import { cleanMd } from './sanitize';
import { marked } from 'marked';

export interface BlogPost {
  slug: string;
  title_pl: string;
  title_en?: string | null;
  title_ru?: string | null;
  excerpt_pl?: string | null;
  excerpt_en?: string | null;
  excerpt_ru?: string | null;
  body_pl: string;
  body_en?: string | null;
  body_ru?: string | null;
  cover_path?: string | null;
  cover_alt?: string | null;
  cover_credit?: string | null;
  cover_source_url?: string | null;
  tags: string[];
  keywords: string[];
  faq: { q: string; a: string }[];
  published_at: string;
  updated_at?: string | null;
  images?: PostImage[] | null;
  estimator_after_h2?: number | null;
}

// Unsplash photos are hotlinked (API guidelines) — `url` is the raw
// images.unsplash.com URL, sized per use via imgix params (see imgUrl()).
export interface PostImage {
  role: 'cover' | 'inline';
  slot?: number;
  after_h2?: number;       // inline: inserted at the end of this H2 section (1-based)
  id?: string;
  url: string;
  width?: number;
  height?: number;
  color?: string | null;
  alt_pl?: string | null;
  alt_en?: string | null;
  alt_ru?: string | null;
  author?: string | null;
  author_url?: string | null;
  page_url?: string | null;
}

const UTM = 'utm_source=barabashflow&utm_medium=referral';
const isUnsplash = (u?: string | null) => !!u && /^https:\/\/images\.unsplash\.com\//.test(u);

// Sized image URL: Unsplash → imgix params (webp/avif via auto=format, crop to
// the box); anything else → Supabase public media URL untouched.
export function imgUrl(path: string | null | undefined, w: number, h?: number, q = 72): string | null {
  if (!path) return null;
  if (isUnsplash(path)) {
    const u = new URL(path);
    for (const k of ['w', 'h', 'q', 'fit', 'crop', 'auto', 'fm', 'dpr']) u.searchParams.delete(k);
    u.searchParams.set('auto', 'format');
    u.searchParams.set('q', String(q));
    u.searchParams.set('w', String(w));
    if (h) { u.searchParams.set('h', String(h)); u.searchParams.set('fit', 'crop'); u.searchParams.set('crop', 'entropy'); }
    return u.toString();
  }
  return mediaUrl(path);
}
export function imgSrcset(path: string | null | undefined, widths: number[], ratio?: number): string | undefined {
  if (!isUnsplash(path)) return undefined;
  return widths.map((w) => `${imgUrl(path, w, ratio ? Math.round(w / ratio) : undefined)} ${w}w`).join(', ');
}
export const withUtm = (u?: string | null) => (u ? `${u}${u.includes('?') ? '&' : '?'}${UTM}` : 'https://unsplash.com/?' + UTM);

function figureHtml(img: PostImage, locale: 'pl' | 'en' | 'ru'): string {
  const alt = escapeXml((img as any)[`alt_${locale}`] || img.alt_pl || '');
  const ratio = img.width && img.height ? img.width / img.height : 1.5;
  const h = Math.round(1200 / Math.max(1.2, Math.min(ratio, 1.8)));
  const src = imgUrl(img.url, 1200, h)!;
  const set = imgSrcset(img.url, [640, 960, 1200, 1600], 1200 / h);
  const by = { pl: 'Fot.', en: 'Photo:', ru: 'Фото:' }[locale];
  const credit = img.author
    ? `<figcaption class="post-credit">${by} <a href="${escapeXml(withUtm(img.author_url))}" rel="noopener nofollow" target="_blank">${escapeXml(img.author)}</a> / <a href="${escapeXml(withUtm('https://unsplash.com/'))}" rel="noopener nofollow" target="_blank">Unsplash</a></figcaption>`
    : '';
  const bg = img.color ? ` style="background:${escapeXml(img.color)}"` : '';
  return `<figure class="post-figure"><img src="${escapeXml(src)}"${set ? ` srcset="${escapeXml(set)}" sizes="(max-width: 900px) 100vw, 820px"` : ''} alt="${alt}" width="1200" height="${h}" loading="lazy" decoding="async"${bg} />${credit}</figure>`;
}

// Splits rendered HTML into H2 sections: [intro, h2#1 section, h2#2 section, …].
function splitSections(html: string): string[] {
  const parts = html.split(/(?=<h2[\s>])/i);
  return parts.length ? parts : [html];
}

// Article body → two halves around the estimator, with inline photos placed at
// the end of their H2 section. Positions live in data (not as markers inside
// the markdown) so the text stays clean for RSS, translations and old builds.
export function renderPostBody(
  md: string | null | undefined,
  images: PostImage[] | null | undefined,
  estimatorAfter: number | null | undefined,
  locale: 'pl' | 'en' | 'ru',
): { before: string; after: string } {
  const sections = splitSections(renderMarkdown(md || ''));
  const h2count = sections.length - 1;
  for (const img of (images || []).filter((i) => i.role === 'inline' && i.url)) {
    const at = Math.min(Math.max(1, img.after_h2 || 1), Math.max(h2count, 0));
    sections[at] = (sections[at] || '') + figureHtml(img, locale);
  }
  if (h2count < 2) return { before: sections.join(''), after: '' };
  const split = Math.min(Math.max(1, estimatorAfter ?? Math.ceil(h2count / 2)), h2count - 1);
  return { before: sections.slice(0, split + 1).join(''), after: sections.slice(split + 1).join('') };
}

const LIST_FIELDS =
  'slug,title_pl,title_en,title_ru,excerpt_pl,excerpt_en,excerpt_ru,cover_path,cover_alt,tags,published_at,updated_at,images';

export async function fetchPostList(): Promise<BlogPost[]> {
  return restGet<BlogPost>(
    `blog_posts?select=${LIST_FIELDS}&status=eq.published&order=published_at.desc&limit=1000`,
  );
}

export async function fetchAllPosts(): Promise<BlogPost[]> {
  return restGet<BlogPost>(
    'blog_posts?select=*&status=eq.published&order=published_at.desc&limit=1000',
  );
}

export function formatDatePl(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('pl-PL', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return iso?.slice(0, 10) ?? '';
  }
}

// Markdown -> HTML at build time. The content comes from our own worker via a
// secret-gated Edge Function, but strip active-content tags anyway.
export function renderMarkdown(md: string): string {
  const safe = cleanMd(md);
  return marked.parse(safe, { async: false }) as string;
}

// SEO budgets: <title> ≤ 60 chars, meta description ≤ 158 — cut at a word
// boundary with an ellipsis (the H1 / on-page text keeps the full string).
export function clampTitle(s: string, max = 60): string {
  const t = String(s ?? '').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const at = Math.max(cut.lastIndexOf(' '), cut.lastIndexOf(':'), cut.lastIndexOf('—'));
  // no ellipsis and no dangling one- or two-letter word
  return (at > 30 ? cut.slice(0, at) : cut).replace(/(\s+\S{1,2})+$/, '').replace(/[\s:—–,-]+$/, '');
}
export function clampDescription(s: string, max = 158): string {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const dot = cut.lastIndexOf('. ');
  if (dot > 80) return cut.slice(0, dot + 1);
  const sp = cut.lastIndexOf(' ');
  return cut.slice(0, sp > 60 ? sp : max - 1).replace(/[\s,;:-]+$/, '') + '…';
}

export function escapeXml(s: string): string {
  return String(s ?? '').replace(/[<>&'"]/g, (c) =>
    ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]!),
  );
}

// ISO date (YYYY-MM-DD) for <time datetime> — never the raw timestamp.
export function isoDate(iso?: string | null): string {
  return String(iso ?? '').slice(0, 10);
}

// True when the post was materially edited after publication (the DB trigger
// only bumps updated_at on content changes; anything within the same day as
// publication is not a real "update" worth showing).
export function wasUpdated(post: Pick<BlogPost, 'published_at' | 'updated_at'>): boolean {
  if (!post.updated_at) return false;
  const pub = new Date(post.published_at).getTime();
  const upd = new Date(post.updated_at).getTime();
  return Number.isFinite(pub) && Number.isFinite(upd) && upd - pub > 24 * 3600 * 1000;
}

// Related posts for the whole blog at once: by shared tags, and among equals
// the post with the fewest links to it so far. Posts nobody links to are then
// added to their closest neighbour, so every article can be reached from another.
export function relatedMap(all: BlogPost[], n = 3): Map<string, BlogPost[]> {
  const norm = (t: string) => String(t ?? '').trim().toLowerCase();
  const tags = new Map(all.map((p) => [p.slug, new Set((p.tags || []).map(norm).filter(Boolean))]));
  const inbound = new Map(all.map((p) => [p.slug, 0]));
  const shared = (a: BlogPost, b: BlogPost) => [...tags.get(a.slug)!].filter((t) => tags.get(b.slug)!.has(t)).length;
  const out = new Map<string, BlogPost[]>();
  const add = (from: string, to: BlogPost) => { out.get(from)!.push(to); inbound.set(to.slug, inbound.get(to.slug)! + 1); };
  for (const post of all) {
    out.set(post.slug, []);
    all.filter((p) => p.slug !== post.slug)
      .map((p) => ({ p, score: Math.min(2, shared(post, p)), links: inbound.get(p.slug)! }))
      .sort((a, b) => b.score - a.score || a.links - b.links)
      .slice(0, n).forEach((x) => add(post.slug, x.p));
  }
  for (const lost of all.filter((p) => !inbound.get(p.slug))) {
    const host = all.filter((p) => p.slug !== lost.slug && out.get(p.slug)!.length <= n).sort((a, b) => shared(lost, b) - shared(lost, a))[0];
    if (host) add(host.slug, lost);
  }
  return out;
}

// First slug from `preferred` that actually exists in the published corpus —
// lets static pages link into the blog without ever producing a 404 when a
// post gets hidden or renamed.
export function pickExistingSlug(preferred: string[], slugs: Set<string>): string | null {
  for (const s of preferred) if (slugs.has(s)) return s;
  return null;
}
