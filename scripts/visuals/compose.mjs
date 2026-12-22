// Builds the 3 portfolio images per project (2000×1250 WebP) from capture.mjs shots.
//   node scripts/visuals/compose.mjs <shotsDir> <outDir> [slug ...]
// v4 look (2026-12-22): nothing but the work. No labels, grids, brand blocks or tilt: the
// project's name is always next to the picture on the page.
// cover   = one large browser + phone on the project's own flat colour (project-colors.json)
// cascade = the page further down: one wide window running off the bottom edge
// phones  = 3 upright phones on ink (dark sites: on warm grey)
// The phone mockup draws its own iOS status bar (time, signal, battery) with the Dynamic
// Island inside it; the screen content starts below, so nothing is hidden by the island.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { PROJECTS, domainOf } from './projects.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/homebrew/lib/node_modules/playwright');

const [shotsDir, outDir, ...only] = process.argv.slice(2);
if (!shotsDir || !outDir) { console.error('usage: compose.mjs <shotsDir> <outDir> [slug…]'); process.exit(1); }
fs.mkdirSync(outDir, { recursive: true });

const W = 2000, H = 1250;
const COLORS = JSON.parse(fs.readFileSync(new URL('../../src/lib/project-colors.json', import.meta.url), 'utf8'));
const SB = 47; // status bar height, pt

const uri = (f) => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;
const lum = ({ r, g, b }) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
const hex = ({ r, g, b }) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

async function band(file, top, h) {
  const m = await sharp(file).metadata();
  const s = await sharp(file).extract({ left: 0, top: top < 0 ? m.height + top : top, width: m.width, height: h }).stats();
  return { r: s.channels[0].mean, g: s.channels[1].mean, b: s.channels[2].mean };
}

// one screen = { src, bar, fg, home, scale, top } ; website shots fill 390×797 below the bar
async function screenOf(file, app) {
  if (app) {
    const top = await band(file, 0, 30);
    return { src: uri(file), bar: app.bg, fg: '#111', home: '#111', w: 374, left: 8, top: 35, bg: app.bg };
  }
  const top = await band(file, 0, 18);
  const bot = await band(file, -40, 40);
  return { src: uri(file), bar: hex(top), fg: lum(top) < 0.55 ? '#fff' : '#111', home: lum(bot) < 0.55 ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.8)', w: 390, left: 0, top: SB, bg: hex(top) };
}

const statusIcons = (c) => `
<svg class="sb-r" viewBox="0 0 78 14" fill="${c}">
  <rect x="0" y="9" width="3.2" height="4.6" rx=".8"/><rect x="4.8" y="6.6" width="3.2" height="7" rx=".8"/><rect x="9.6" y="4" width="3.2" height="9.6" rx=".8"/><rect x="14.4" y="1.2" width="3.2" height="12.4" rx=".8"/>
  <path d="M31.4 3.2a11 11 0 0 1 7.6 3l1.3-1.3A12.9 12.9 0 0 0 31.4 1.3a12.9 12.9 0 0 0-8.9 3.6l1.3 1.3a11 11 0 0 1 7.6-3zm0 3.7a7.3 7.3 0 0 1 5 2l1.3-1.3a9.2 9.2 0 0 0-12.6 0l1.3 1.3a7.3 7.3 0 0 1 5-2zm0 3.7a3.6 3.6 0 0 1 2.4.9l-2.4 2.5-2.4-2.5a3.6 3.6 0 0 1 2.4-.9z"/>
  <rect x="47" y="1.6" width="25" height="11.6" rx="3.4" fill="none" stroke="${c}" stroke-opacity=".4" stroke-width="1"/>
  <rect x="49" y="3.6" width="21" height="7.6" rx="2"/>
  <path d="M73.6 5.6v3.6c.8-.3 1.3-1 1.3-1.8s-.5-1.5-1.3-1.8z" fill-opacity=".45"/>
</svg>`;

const phone = (s) => `
<div class="phone">
  <i class="btn b1"></i><i class="btn b2"></i><i class="btn b3"></i><i class="btn b4"></i>
  <div class="screen" style="background:${s.bg}">
    <img class="site" src="${s.src}" style="width:${s.w}px;left:${s.left}px;top:${s.top}px">
    <div class="sb" style="background:${s.bar};color:${s.fg}"><span class="time">9:41</span>${statusIcons(s.fg)}</div>
    <div class="island"></div>
    <div class="home" style="background:${s.home}"></div>
  </div>
</div>`;

const browserWin = (src, domain, cls = '') => `
<div class="win ${cls}"><div class="bar"><i></i><i></i><i></i><span>${domain}</span></div><img src="${src}"></div>`;

const CSS = `
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:-apple-system,system-ui,sans-serif}
/* browser */
.win{position:absolute;border-radius:22px;overflow:hidden;background:#fff;box-shadow:0 60px 110px -40px rgba(23,23,28,.42),0 8px 24px -10px rgba(23,23,28,.16)}
.win .bar{position:relative;height:50px;background:#fafaf8;display:flex;align-items:center;gap:9px;padding:0 22px}
.win .bar i{width:12px;height:12px;border-radius:50%;background:#d2d2cd}
.win .bar span{position:absolute;left:0;right:0;text-align:center;font-size:17px;font-weight:500;color:#6b6c72}
.win img{display:block;width:100%}
/* phone: 390×844 screen + 12px bezel, scaled from outside */
.phone{position:absolute;width:414px;height:868px;border-radius:66px;background:#0c0c0e;padding:12px;transform-origin:0 0;
  box-shadow:inset 0 0 0 2px #3a3b3f,inset 0 0 0 4px #0c0c0e,0 50px 90px -25px rgba(0,0,0,.55),0 18px 30px -12px rgba(0,0,0,.35)}
.phone .btn{position:absolute;width:5px;background:#2a2b2f;border-radius:2px}
.phone .b1{left:-3px;top:150px;height:34px}.phone .b2{left:-3px;top:210px;height:64px}.phone .b3{left:-3px;top:290px;height:64px}.phone .b4{right:-3px;top:240px;height:100px}
.screen{position:relative;width:390px;height:844px;border-radius:54px;overflow:hidden}
.screen .site{position:absolute;display:block}
.sb{position:absolute;left:0;top:0;width:390px;height:${SB}px;font-family:-apple-system,'SF Pro Text',system-ui,sans-serif}
.sb .time{position:absolute;left:52px;top:16px;font-size:16.5px;font-weight:600;letter-spacing:-.2px}
.sb-r{position:absolute;right:30px;top:18px;width:76px;height:14px}
.island{position:absolute;left:50%;top:11px;width:124px;height:36px;margin-left:-62px;background:#000;border-radius:20px}
.home{position:absolute;left:50%;bottom:8px;width:134px;height:5px;margin-left:-67px;border-radius:3px}
`;

const page = (body, vars) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body style="${vars}">${body}</body></html>`;

const BG = { grey: '#cfcfc9', light: '#e9e9e5', ink: '#17171c' };
const at = (html, l, t, w, extra = '') => html.replace('class="win ', `style="left:${l}px;top:${t}px;width:${w}px;${extra}" class="win `);

function cover(p, d0, m0) {
  const S = 0.86;
  return page(`
  ${at(browserWin(d0, domainOf(p)), 130, 128, 1500)}
  <div style="position:absolute;left:${W - 130 - 414 * S}px;top:${H - 868 * S - 128}px;transform:scale(${S});transform-origin:0 0">${phone(m0)}</div>`,
  `background:${COLORS[p.slug] || BG.grey}`);
}

function cascade(p, ds) {
  const dom = domainOf(p);
  return page(`
  ${at(browserWin(ds[0], dom), 130, 128, W - 260)}`,
  `background:${BG.light}`);
}

// upright phones, bottoms cropped by the frame, the middle one in front
async function phones(p, ms, darkSite) {
  const S = 1.18, w = 414 * S, gap = 74, top = 150;
  const x = [W / 2 - w * 1.5 - gap, W / 2 - w / 2, W / 2 + w / 2 + gap];
  const order = [ms[1], ms[0], ms[2]];
  const ph = x.map((l, i) => `<div style="position:absolute;left:${l}px;top:${i === 1 ? top : top + 120}px;transform:scale(${S});transform-origin:0 0">${phone(order[i])}</div>`).join('');
  return page(ph, `background:${darkSite ? BG.grey : BG.ink}`);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const pg = await ctx.newPage();
async function render(html, file) {
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(150);
  const png = await pg.screenshot();
  await sharp(png).webp({ quality: 82, effort: 5 }).toFile(file);
}

for (const p of PROJECTS.filter((p) => !only.length || only.includes(p.slug))) {
  const dir = path.join(shotsDir, p.slug);
  if (!fs.existsSync(path.join(dir, 'd-0.png'))) { console.log('skip (no shots)', p.slug); continue; }
  const ds = [1, 2, 3].map((i) => uri(path.join(dir, `d-${i}.png`)));
  const mfiles = p.app ? p.app.shots.map((f) => path.join(p.app.dir, f)) : [0, 1, 2].map((i) => path.join(dir, `m-${i}.png`));
  const ms = await Promise.all(mfiles.map((f) => screenOf(f, p.app)));
  const o = path.join(outDir, p.slug); fs.mkdirSync(o, { recursive: true });
  await render(cover(p, uri(path.join(dir, 'd-0.png')), ms[0]), path.join(o, 'cover.webp'));
  await render(cascade(p, ds), path.join(o, 'cascade.webp'));
  const b0 = await band(mfiles[0], 0, 1500);
  await render(await phones(p, ms, lum(b0) < 0.4), path.join(o, 'phones.webp'));
  console.log('ok', p.slug);
}
await browser.close();
