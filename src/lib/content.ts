// Build-time content loaders for the public pages (SSG). Everything the
// admin panel edits lives in Supabase; pages fetch it once at build and bake
// it into static HTML — crawlers, social bots and LLMs see real content.
// PL is rendered in the markup; EN/RU travel in data-lm-* attributes and
// hidden [data-locale] blocks and are swapped client-side (see shell.ts).
import { restGet, mediaUrl } from './supabase';
import { cleanMd } from './sanitize';
import { marked } from 'marked';
import COLORS from './project-colors.json';
import WIDTHS from './name-widths.json';

export type L = 'pl' | 'en' | 'ru';
export const LOCALES: L[] = ['pl', 'en', 'ru'];

export interface Setting { key: string; value_pl: string | null; value_en: string | null; value_ru: string | null; value_meta: any }
export interface Photo { id: string; project_id: string; storage_path: string; alt_pl?: string | null; alt_en?: string | null; alt_ru?: string | null; sort_order: number }
export interface Project {
  id: string; slug: string;
  title_pl: string; title_en?: string | null; title_ru?: string | null;
  category_key: string; category_pl?: string | null; category_en?: string | null; category_ru?: string | null;
  tagline_pl?: string | null; tagline_en?: string | null; tagline_ru?: string | null;
  description_pl?: string | null; description_en?: string | null; description_ru?: string | null;
  body_pl?: string | null; body_en?: string | null; body_ru?: string | null;
  url?: string | null; accent_color?: string | null; sort_order: number; is_published: boolean; is_featured: boolean;
  client?: string | null; year?: number | null; services: string[]; stack: string[];
  results: { value: string; label_pl?: string; label_en?: string; label_ru?: string }[];
  challenge_pl?: string | null; challenge_en?: string | null; challenge_ru?: string | null;
  testimonial_pl?: string | null; testimonial_en?: string | null; testimonial_ru?: string | null; testimonial_author?: string | null;
  cover_path?: string | null;
  photos: Photo[];
}
export interface Service {
  id: string; slug: string; sort_order: number; icon?: string | null; price_from?: string | null; cover_path?: string | null;
  title_pl: string; title_en?: string | null; title_ru?: string | null;
  tagline_pl?: string | null; tagline_en?: string | null; tagline_ru?: string | null;
  description_pl?: string | null; description_en?: string | null; description_ru?: string | null;
  bullets_pl: string[]; bullets_en: string[]; bullets_ru: string[];
}
export interface Faq { id: string; placement: string; question_pl: string; question_en?: string | null; question_ru?: string | null; answer_pl: string; answer_en?: string | null; answer_ru?: string | null; sort_order: number }

export type Settings = Record<string, Setting>;

export async function fetchSettings(): Promise<Settings> {
  const rows = await restGet<Setting>('site_settings?select=key,value_pl,value_en,value_ru,value_meta');
  return Object.fromEntries(rows.map((r) => [r.key, r]));
}

// Localized value with PL fallback; `l` picks a language explicitly.
export function s(settings: Settings, key: string, l: L = 'pl', fallback = ''): string {
  const row = settings[key];
  if (!row) return fallback;
  return (row[`value_${l}`] as string | null) || row.value_pl || fallback;
}
// The three variants for a data-lm-* swap.
export function lm(settings: Settings, key: string, fallback = '') {
  return { 'data-lm-pl': s(settings, key, 'pl', fallback), 'data-lm-en': s(settings, key, 'en', fallback), 'data-lm-ru': s(settings, key, 'ru', fallback) };
}
// Same for any row with <base>_pl/en/ru fields.
export function lmRow(row: Record<string, any> | null | undefined, base: string) {
  const pl = row?.[`${base}_pl`] || '';
  return { 'data-lm-pl': pl, 'data-lm-en': row?.[`${base}_en`] || pl, 'data-lm-ru': row?.[`${base}_ru`] || pl };
}

export async function fetchProjects(): Promise<Project[]> {
  const [projects, photos] = await Promise.all([
    restGet<Project>('projects?select=*&is_published=eq.true&order=sort_order.asc'),
    restGet<Photo>('project_photos?select=*&order=sort_order.asc'),
  ]);
  if (!projects.length) throw new Error('[build] no published projects returned');
  const byProject = new Map<string, Photo[]>();
  for (const ph of photos) {
    if (!byProject.has(ph.project_id)) byProject.set(ph.project_id, []);
    byProject.get(ph.project_id)!.push(ph);
  }
  return projects.map((p) => ({
    ...p,
    services: p.services || [],
    stack: p.stack || [],
    results: Array.isArray(p.results) ? p.results : [],
    photos: byProject.get(p.id) || [],
  }));
}

// The project's flat colour (project-colors.json; unknown slugs get ink) and the
// text colour that reads better on it.
export function projectColor(p: Project): { bg: string; fg: string } {
  const bg = (COLORS as Record<string, string>)[p.slug] || '#17171c';
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(bg.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return { bg, fg: 1.05 / (l + 0.05) >= 3.4 ? '#ffffff' : '#17171c' };
}

// A name set across the full width: one line, or two when it is long.
export function nameLines(title: string): string[] {
  const w = title.replace(/\s*·\s*/g, ' ').split(/\s+/);
  if (w.length < 2 || title.length < 11) return [w.join(' ')];
  let best = [w.join(' ')], len = Infinity;
  for (let i = 1; i < w.length; i++) {
    const l = [w.slice(0, i).join(' '), w.slice(i).join(' ')], m = Math.max(l[0].length, l[1].length);
    if (m < len) { len = m; best = l; }
  }
  return best;
}

// Width of the longest line in em (Wix Madefor Display 600, tracking -.055em), so
// CSS can set the name exactly as wide as its tile.
export function nameWidth(title: string): number {
  const w = (l: string) => [...l].reduce((a, c) => a + ((WIDTHS as Record<string, number>)[c] ?? 0.6) - 0.055, 0);
  return +Math.max(...nameLines(title).map(w)).toFixed(3);
}

export function projectCover(p: Project): string | null {
  return mediaUrl(p.cover_path || p.photos[0]?.storage_path || null);
}

export async function fetchServices(): Promise<Service[]> {
  const rows = await restGet<Service>('services?select=*&is_published=eq.true&order=sort_order.asc');
  if (!rows.length) throw new Error('[build] no published services returned');
  return rows.map((r) => ({ ...r, bullets_pl: r.bullets_pl || [], bullets_en: r.bullets_en || [], bullets_ru: r.bullets_ru || [] }));
}

export async function fetchFaq(placement = 'home'): Promise<Faq[]> {
  return restGet<Faq>(`faq_items?select=*&is_published=eq.true&placement=eq.${encodeURIComponent(placement)}&order=sort_order.asc`);
}

// Markdown (services / project bodies) → HTML, same sanitising as the blog.
export function md(src?: string | null): string {
  const safe = cleanMd(src);
  return safe.trim() ? (marked.parse(safe, { async: false }) as string) : '';
}

// Plain-text project descriptions were written as paragraphs + "Zakres prac:"
// lists; render them as markdown so line breaks survive.
const isCaps = (l: string) => l.length < 80 && l.length > 3 && l === l.toUpperCase() && l !== l.toLowerCase();
const isScope = (l: string) => /zakres|scope|work|объ[её]м|работ/i.test(l);
export function textToMd(src?: string | null): string {
  const t = String(src ?? '').replace(/\r/g, '').trim();
  if (!t) return '';
  return t
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split('\n').map((x) => x.trim()).filter(Boolean);
      // ALL CAPS lines are headings; after "scope of work" come list items,
      // everything before it is ordinary text. The first heading only repeats
      // the project name, so it is dropped.
      if (lines.length > 1 && isCaps(lines[0])) {
        let list = false;
        return lines.slice(isScope(lines[0]) ? 0 : 1).map((l) => {
          if (isCaps(l)) { list = isScope(l); return `### ${l.charAt(0) + l.slice(1).toLowerCase()}`; }
          return list && !l.startsWith('-') ? `- ${l}` : l;
        }).reduce((out, l) => out + (out && l.startsWith('- ') && /(^|\n)- [^\n]*$/.test(out) ? '\n' : out ? '\n\n' : '') + l, '');
      }
      if (/^(zakres|scope|объ[её]м)/i.test(lines[0]) && lines.length > 1) {
        return `**${lines[0]}**\n\n${lines.slice(1).map((l) => (l.startsWith('-') ? l : `- ${l}`)).join('\n')}`;
      }
      return lines.join('  \n');
    })
    .join('\n\n');
}

// Service tiles show one short line: the tagline up to its first dash, relative
// clause or "with…" part. It always follows the text typed in the admin.
export function shortLine(src?: string | null): string {
  const t = String(src ?? '').replace(/\s+/g, ' ').trim();
  const at = t.slice(20).search(/ [—–] |, któr| that |, котор| z | with | с /);
  return (at < 0 ? t : t.slice(0, 20 + at)).replace(/\.$/, '');
}

// First sentence — used where a project has no explicit tagline.
export function firstSentence(src?: string | null, max = 160): string {
  const t = String(src ?? '').replace(/\s+/g, ' ').trim();
  const m = t.match(/^(.{20,}?[.!?])(\s|$)/);
  const out = m ? m[1] : t;
  return out.length > max ? out.slice(0, max - 1).trimEnd() + '…' : out;
}

export const CATEGORY_LABEL: Record<string, Record<L, string>> = {
  site: { pl: 'Strona', en: 'Website', ru: 'Сайт' },
  shop: { pl: 'Sklep', en: 'Store', ru: 'Магазин' },
  panel: { pl: 'Panel', en: 'Panel', ru: 'Панель' },
  app: { pl: 'Aplikacja', en: 'App', ru: 'Приложение' },
  platform: { pl: 'Platforma', en: 'Platform', ru: 'Платформа' },
  other: { pl: 'Projekt', en: 'Project', ru: 'Проект' },
};
export function categoryLm(p: Project) {
  const fb = CATEGORY_LABEL[p.category_key] || CATEGORY_LABEL.other;
  return {
    'data-lm-pl': p.category_pl || fb.pl,
    'data-lm-en': p.category_en || fb.en,
    'data-lm-ru': p.category_ru || fb.ru,
  };
}

// "od 500 zł / mies." is typed in Polish in the admin; EN/RU get the same
// number with a translated prefix and period.
export const lmPrice = (p?: string | null) => {
  const pl = p || '';
  const tr = (from: string, month: string) => pl.replace(/^od(?=\s)/, from).replace(/mies\.?/, month);
  return { 'data-lm-pl': pl, 'data-lm-en': tr('from', 'month'), 'data-lm-ru': tr('от', 'мес.') };
};
