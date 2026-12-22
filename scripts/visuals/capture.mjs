// Captures live screenshots for portfolio visuals.
//   node scripts/visuals/capture.mjs <outDir> [slug ...]
// Desktop: 1440×900 @2 (hero + 3 sections for the cascade).
// Mobile: 390×797 @3 = iPhone 390×844 minus the 47 pt status bar the mockup draws itself,
// so the site never sits under the Dynamic Island.
// Playwright is not a project dependency: PLAYWRIGHT=<path to playwright package> or global install.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { PROJECTS } from './projects.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/homebrew/lib/node_modules/playwright');

const out = process.argv[2];
const only = process.argv.slice(3);
if (!out) { console.error('usage: capture.mjs <outDir> [slug…]'); process.exit(1); }

// Only refuses: "necessary only" where offered; a notice without that choice is hidden.
const COOKIE_RE = /^(tylko niezb|odrzu|nie zgadzam|tylko wymagane|reject|decline|only necessary|necessary only|refuse)/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function dismiss(page) {
  for (const b of await page.$$('button, a[role=button], [role=button]')) {
    const t = ((await b.innerText().catch(() => '')) || '').trim();
    if (t && t.length < 40 && COOKIE_RE.test(t) && await b.isVisible().catch(() => false)) { await b.click({ timeout: 1500 }).catch(() => {}); await sleep(400); }
  }
  await page.addStyleTag({ content: '[class*=cookie i],[id*=cookie i],[class*=consent i],[id*=consent i]{display:none!important}' }).catch(() => {});
}

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 25000 }).catch(() => {});
  await sleep(2500);
  await dismiss(page);
  // walk the page so lazy images and reveal-on-scroll content are in place
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = page.viewportSize().height;
  for (let y = 0; y < h; y += vh * 0.6) { await page.evaluate((y) => window.scrollTo(0, y), y); await sleep(220); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(1200);
  await dismiss(page); // some notices appear late
  await page.keyboard.press('Escape').catch(() => {});
}

async function contrast(buf) {
  const s = await sharp(buf).resize(200).stats();
  return s.channels.slice(0, 3).reduce((a, c) => a + c.stdev, 0) / 3;
}

// screenshot at a scroll offset; if the frame is nearly empty, move further down
async function shotAt(page, y, file) {
  const vh = page.viewportSize().height;
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  let buf;
  for (let k = 0; k < 4; k++) {
    const yy = Math.max(0, Math.min(max, Math.round(y + k * vh * 0.45)));
    await page.evaluate((v) => window.scrollTo(0, v), yy);
    await sleep(1100);
    buf = await page.screenshot();
    if ((await contrast(buf)) > 14) break;
  }
  fs.writeFileSync(file, buf);
}

async function capture(browser, p) {
  const dir = path.join(out, p.slug);
  fs.mkdirSync(dir, { recursive: true });

  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'pl-PL' });
  const dp = await desk.newPage();
  await dp.goto(p.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(dp);
  await shotAt(dp, 0, path.join(dir, 'd-0.png'));
  const pages = p.pages || [p.url, p.url, p.url];
  for (let i = 0; i < 3; i++) {
    if (p.pages) { await dp.goto(pages[i], { waitUntil: 'domcontentloaded', timeout: 60000 }); await settle(dp); }
    const h = await dp.evaluate(() => document.documentElement.scrollHeight);
    const y = p.pages ? (i === 0 ? 0 : 900) : [900, h * 0.42, h * 0.68][i];
    await shotAt(dp, y, path.join(dir, `d-${i + 1}.png`));
  }
  await desk.close();

  if (p.app) return; // phones use native app screens
  const mob = await browser.newContext({
    viewport: { width: 390, height: 797 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'pl-PL',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  });
  const mp = await mob.newPage();
  const mpages = p.mobilePages || [p.url];
  await mp.goto(mpages[0], { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(mp);
  const mh = await mp.evaluate(() => document.documentElement.scrollHeight);
  // m-0 = hero (centre phone), m-1 / m-2 = sections further down
  await shotAt(mp, 0, path.join(dir, 'm-0.png'));
  for (let i = 1; i < 3; i++) {
    if (p.mobilePages) { await mp.goto(mpages[i], { waitUntil: 'domcontentloaded', timeout: 60000 }); await settle(mp); await shotAt(mp, 0, path.join(dir, `m-${i}.png`)); continue; }
    await shotAt(mp, i === 1 ? Math.min(mh * 0.3, 797 * 1.3) : mh * 0.55, path.join(dir, `m-${i}.png`));
  }
  await mob.close();
}

const browser = await chromium.launch();
for (const p of PROJECTS.filter((p) => !only.length || only.includes(p.slug))) {
  const t = Date.now();
  try { await capture(browser, p); console.log('ok', p.slug, ((Date.now() - t) / 1000).toFixed(0) + 's'); }
  catch (e) { console.log('FAIL', p.slug, e.message.split('\n')[0]); }
}
await browser.close();
