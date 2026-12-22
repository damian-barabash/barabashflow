// Social preview images (1200×630): public/assets/img/og/<name>.jpg, one per page and per project, plus og.png (home).
// Rendered in the installed Chrome so the real web font is used. Projects come from Supabase.
// Run after adding a project or changing its cover: node scripts/gen-og.mjs
// A project without a file here falls back to its cover (see ogFor in src/lib/og.ts).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = path.resolve('public/assets/img/og');
const src = fs.readFileSync('src/lib/supabase.ts', 'utf8');
const URL_ = src.match(/SUPABASE_URL = '([^']+)'/)[1], KEY = src.match(/'(eyJ[^']+)'/)[1];
const COLORS = JSON.parse(fs.readFileSync('src/lib/project-colors.json', 'utf8'));
const rest = async (q) => { const r = await fetch(`${URL_}/rest/v1/${q}`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } }); if (!r.ok) throw new Error(`HTTP ${r.status} ${q}`); return r.json(); };
// no one-letter word at the end of a line
const esc = (t) => String(t).replace(/(^|\s)([aiouwz])\s/gi, '$1$2\u00a0').replace(/&/g, '&amp;').replace(/</g, '&lt;');

const mascot = (n) => fs.readFileSync(`public/assets/mascot/${n}.svg`, 'utf8').replace('<svg', '<svg class="m"');
const star = fs.readFileSync('public/assets/img/logo.svg', 'utf8').replace('<svg', '<svg class="star"');
const brand = `<div class="brand">${star}<b>barabashflow</b></div>`;
const fileUri = (p) => 'file://' + encodeURI(path.resolve(p));

const home = `<section class="home"><i></i><h1>Strony, sklepy<br>i platformy<br>na zamówienie</h1>
<div class="win"><span>steadd.pl</span><img src="${fileUri('public/assets/img/hero/steadd.webp')}"></div>
${star}<b>barabashflow</b>${mascot('01-coding')}</section>`;
// [file, mascot, title, line under it]
const PAGES = [
  ['uslugi', '14-maintenance', 'Usługi: strony, sklepy, platformy i opieka', 'Wycena w 24 godziny'],
  ['strony-internetowe', '01-coding', 'Strony internetowe dla firm', 'Projekt, kod na miarę i własny CMS'],
  ['sklepy-internetowe', '24-ecommerce', 'Sklepy internetowe', 'Produkty, koszyk i płatności'],
  ['platformy-i-aplikacje', '07-layers', 'Platformy i aplikacje webowe', 'Logowanie, panel i logika Twojej firmy'],
  ['cms-seo-opieka', '29-seo', 'CMS, SEO i opieka', 'Strona, która działa i jest widoczna'],
  ['abonament', '17-hosting', 'Strona w abonamencie: 0 zł na start', 'Hosting i opieka w cenie'],
  ['cennik', '20-strategy', 'Ile kosztuje strona internetowa', 'Cennik, przykłady i kalkulator'],
  ['projekty', '05-search', 'Projekty: strony, sklepy, portale i SaaS', 'Zobacz, co już działa'],
  ['blog', '12-typography', 'Blog o stronach, platformach i SEO', 'Praktycznie, dla właścicieli firm'],
  ['o-mnie', '02-welcome', 'Damian Barabash, web developer', 'Założyciel BarabashFlow, Warszawa'],
  ['kontakt', '21-email', 'Porozmawiajmy o Twoim projekcie', 'office@barabashflow.pl'],
];
const page = ([, art, title, sub]) => `<section class="page"><i></i>${brand}<h1>${esc(title)}</h1><p>${esc(sub)}</p>${mascot(art)}</section>`;
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const project = (p) => {
  const bg = COLORS[p.slug] || '#17171c', fg = 1.05 / (lum(bg) + 0.05) >= 3.4 ? '#fff' : '#17171c';
  return `<section class="proj" style="background:${bg};color:${fg}"><img src="${URL_}/storage/v1/object/public/media/${p.cover_path}"><h1 style="font-size:${p.title_pl.length > 22 ? 50 : 60}px">${esc(p.title_pl.replace(' · ', ' '))}</h1>${brand}</section>`;
};

const CSS = `*{box-sizing:border-box;margin:0}body{width:1200px;font-family:'Wix Madefor Display',sans-serif;color:#17171c}
section{position:relative;width:1200px;height:630px;overflow:hidden;background:#e3e3de}
i{position:absolute;inset:14px;border-radius:26px;background:#fff}h1{position:absolute;font-weight:500;letter-spacing:-.036em;line-height:1.02;text-wrap:balance}
svg,b,p{position:absolute}
.home h1{left:54px;top:50px;font-size:68px}.home>b{left:174px;bottom:12px;font-weight:600;font-size:158px;line-height:1;letter-spacing:-.035em;white-space:nowrap}
.home>.star{left:54px;bottom:36px;width:106px;height:auto}.home .m{left:570px;bottom:122px;width:226px;height:auto;filter:drop-shadow(3px 0 #fff) drop-shadow(-3px 0 #fff) drop-shadow(0 -3px #fff)}
.win{position:absolute;right:46px;top:46px;width:440px;height:330px;border-radius:16px;overflow:hidden;background:#efefec;box-shadow:0 0 0 1px rgba(23,23,28,.12),0 34px 60px -34px rgba(23,23,28,.55)}
.win span{display:grid;place-items:center;height:36px;font-size:16px;font-weight:500}.win img{display:block;width:100%;height:294px;object-fit:cover;object-position:50% 0}
.brand{position:absolute;display:flex;align-items:center;gap:9px}.brand svg,.brand b{position:static}.brand svg{width:30px;height:auto}.brand b{font-weight:600;font-size:34px;letter-spacing:-.035em;line-height:1}
.page .brand{left:58px;top:56px}.page h1{left:58px;bottom:118px;width:690px;font-size:80px}.page p{left:60px;bottom:58px;font-size:30px;color:#5c5c62;letter-spacing:-.01em}
.page .m{right:62px;bottom:58px;width:340px;height:440px}
.proj img{position:absolute;left:0;top:32px;width:1200px;height:750px}.proj h1{left:76px;bottom:528px;line-height:1;white-space:nowrap}.proj .brand{right:76px;top:56px}.proj .brand svg *{fill:currentColor}`;

const all = (await rest('projects?select=slug,title_pl,cover_path&is_published=eq.true&order=sort_order.asc')).filter((p) => p.cover_path);
const cards = [['home', home], ...PAGES.map((p) => [p[0], page(p)]), ...all.map((p) => [`projekt-${p.slug}`, project(p)])];

fs.mkdirSync(OUT, { recursive: true });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bf-og-'));
for (let i = 0; i < cards.length; i += 8) {
  const part = cards.slice(i, i + 8), h = path.join(dir, `${i}.html`), shot = path.join(dir, `${i}.png`);
  fs.writeFileSync(h, `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Wix+Madefor+Display:wght@500;600&display=block"><style>${CSS}</style>${part.map((c) => c[1]).join('')}`);
  execFileSync(CHROME, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', `--window-size=1200,${630 * part.length}`, '--virtual-time-budget=9000', `--user-data-dir=${dir}/p`, `--screenshot=${shot}`, `file://${h}`], { stdio: 'ignore', timeout: 60000 });
  for (const [n, [name]] of part.entries()) {
    const cut = sharp(shot).extract({ left: 0, top: 630 * n, width: 1200, height: 630 });
    await cut.clone().jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT, `${name}.jpg`));
    if (name === 'home') await cut.clone().png({ palette: true, quality: 95 }).toFile('public/assets/img/og.png');
  }
}
console.log(`${cards.length} images, ${Math.round(fs.readdirSync(OUT).reduce((a, f) => a + fs.statSync(path.join(OUT, f)).size, 0) / 1024)} KB`);
