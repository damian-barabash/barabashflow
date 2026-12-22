import { t } from './i18n';
// Motion layer (2026-11-07): page prefetch, the full-screen
// menu origin, showreel, project covers. Everything degrades to static content without
// JS or with prefers-reduced-motion.

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = () => window.matchMedia('(hover: none), (pointer: coarse)').matches;

// ── page transitions ────────────────────────────────────────────────────────
// The motion itself is a native cross-document view transition (main.css), so
// it runs on the compositor and there is no script to wait for. Here pages are
// only fetched a moment early: Chrome does it from the speculation rules in
// Base.astro, other browsers on hover / touch.
export function setupPrefetch() {
  if ((HTMLScriptElement as any).supports?.('speculationrules') || (navigator as any).connection?.saveData) return;
  const done = new Set<string>();
  const warm = (e: Event) => {
    const a = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('a[href]');
    if (!a || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname || done.has(url.pathname) || /^\/admin|\.\w+$/.test(url.pathname)) return;
    done.add(url.pathname);
    fetch(url.pathname, { credentials: 'same-origin' }).catch(() => {});
  };
  document.addEventListener('pointerover', warm, { passive: true });
  document.addEventListener('touchstart', warm, { passive: true });
}

// ── full-screen menu: circle grows from the burger ──────────────────────────
export function setMenuOrigin() {
  const btn = document.getElementById('nav-burger');
  if (!btn) return;
  const r = btn.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const root = document.documentElement.style;
  root.setProperty('--menu-x', `${x}px`);
  root.setProperty('--menu-y', `${y}px`);
  root.setProperty('--menu-r', `${Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)))}px`);
}

// ── showreel player: full-screen dialog, HD on desktop, 720p on phones ─────
export function setupReel() {
  const box = document.getElementById('reel');
  const video = box?.querySelector('video');
  if (!box || !video) return;
  let last: HTMLElement | null = null;
  const open = (from: HTMLElement) => {
    last = from;
    if (!video.src) video.src = (window.innerWidth < 900 ? video.dataset.srcSd : video.dataset.srcHd) || '';
    const r = from.getBoundingClientRect();
    box.style.setProperty('--rx', `${r.left + r.width / 2}px`); box.style.setProperty('--ry', `${r.top + r.height / 2}px`);
    document.querySelectorAll<HTMLVideoElement>('.ri-video').forEach((v) => v.pause());
    box.hidden = false; document.body.classList.add('nav-locked');
    requestAnimationFrame(() => box.classList.add('is-open'));
    video.play().catch(() => {});
    box.querySelector<HTMLElement>('[data-reel-close]')?.focus({ preventScroll: true });
  };
  const close = () => {
    if (box.hidden) return;
    video.pause(); box.classList.remove('is-open'); document.body.classList.remove('nav-locked');
    document.dispatchEvent(new Event('bf:reel-closed'));
    setTimeout(() => { box.hidden = true; }, reduced() ? 0 : 520);
    last?.focus({ preventScroll: true });
  };
  document.querySelectorAll<HTMLElement>('[data-reel]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); open(b); }));
  box.querySelector('[data-reel-close]')?.addEventListener('click', close);
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}

// ── inline showreel: autoplay muted while on screen, vertical cut on phones ─
export function setupReelInline() {
  const video = document.querySelector<HTMLVideoElement>('.ri-video');
  if (!video) return;
  const wrap = video.closest<HTMLElement>('.reel-inline')!;
  const phone = window.matchMedia('(max-width: 760px)').matches;
  if (phone && video.dataset.v) {
    wrap.classList.add('is-v');
    if (video.dataset.vPoster) video.poster = video.dataset.vPoster;
  }
  const src = () => (phone && video.dataset.v) || (window.innerWidth >= 1100 ? video.dataset.hd : video.dataset.sd) || '';
  let inView = false, modal = false;
  const saver = !!(navigator as any).connection?.saveData;
  const play = () => { if (saver && video.muted) return; if (!video.src) video.src = src(); if ((!reduced() && !saver) || !video.muted) video.play().catch(() => {}); };
  new IntersectionObserver(([en]) => {
    inView = en.isIntersecting;
    if (inView && !modal) play(); else video.pause();
  }, { threshold: 0.25 }).observe(wrap);
  document.querySelectorAll<HTMLElement>('[data-reel]').forEach((b) => b.addEventListener('click', () => { modal = true; }));
  document.addEventListener('bf:reel-closed', () => { modal = false; if (inView) play(); });
  const btn = wrap.querySelector<HTMLButtonElement>('[data-ri-sound]');
  btn?.addEventListener('click', () => {
    video.muted = !video.muted;
    btn.setAttribute('aria-pressed', String(!video.muted));
    wrap.classList.toggle('is-sound', !video.muted);
    if (!video.muted) { if (!video.src) video.src = src(); video.play().catch(() => {}); }
  });
  video.addEventListener('playing', () => wrap.classList.add('is-playing'));
}

// ── project cards: second frame on hover
export function setupProjectCards() {
  const cards = document.querySelectorAll<HTMLElement>('.pcard');
  if (!cards.length || touch()) return;
  cards.forEach((c) => {
    const alt = c.querySelector<HTMLImageElement>('.pcard-alt');
    c.addEventListener('pointerenter', () => { if (alt && !alt.src && alt.dataset.src) alt.src = alt.dataset.src; });
  });
}

// ── /projekty/: a round "open" label follows the mouse over the pictures
export function setupProjectCursor() {
  const list = document.querySelector<HTMLElement>('[data-projects]');
  if (!list || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dot = document.createElement('div');
  dot.className = 'pcur'; dot.setAttribute('aria-hidden', 'true');
  document.body.append(dot);
  let x = 0, y = 0, tx = 0, ty = 0, k = 0, on = false, raf = 0;
  const tick = () => {
    const f = calm ? 1 : 0.2;
    x += (tx - x) * f; y += (ty - y) * f; k += ((on ? 1 : 0) - k) * (calm ? 1 : 0.18);
    dot.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${0.3 + k * 0.7})`;
    dot.style.opacity = String(k < 0.02 ? 0 : Math.min(1, k * 1.6));
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 || Math.abs((on ? 1 : 0) - k) > 0.01 ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const probe = (el: Element | null) => { const was = on; on = !!el?.closest('.prow-pic, .pcard-media'); if (on && !was && k < 0.05) { x = tx; y = ty; dot.textContent = t('projects.open'); } wake(); };
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; probe(e.target as Element); }, { passive: true });
  addEventListener('scroll', () => { if (tx || ty) probe(document.elementFromPoint(tx, ty)); }, { passive: true });
  document.addEventListener('pointerleave', () => { on = false; wake(); });
}

// ── case page: photos open full-screen ─────────
export function setupCaseMedia() {
  const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('.proj-cover img, .gallery-1 img, .gallery-2 img'));
  if (!imgs.length) return;
  const box = document.createElement('div');
  box.className = 'lb'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<button class="lb-x" type="button" aria-label="Zamknij">✕</button><button class="lb-nav is-prev" type="button" aria-label="Poprzednie">‹</button><img alt="" /><button class="lb-nav is-next" type="button" aria-label="Następne">›</button><span class="lb-count"></span>';
  document.body.appendChild(box);
  const big = box.querySelector('img')!, count = box.querySelector<HTMLElement>('.lb-count')!;
  let i = 0;
  const show = (n: number) => { i = (n + imgs.length) % imgs.length; big.src = imgs[i].currentSrc || imgs[i].src; big.alt = imgs[i].alt; count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`; };
  let from: HTMLElement | null = null;
  const open = (n: number) => { from = imgs[n]; show(n); box.hidden = false; box.querySelector<HTMLElement>('.lb-x')!.focus({ preventScroll: true }); document.body.classList.add('nav-locked'); requestAnimationFrame(() => box.classList.add('is-open')); };
  const close = () => { box.classList.remove('is-open'); document.body.classList.remove('nav-locked'); setTimeout(() => { box.hidden = true; }, 300); from?.focus({ preventScroll: true }); };
  imgs.forEach((im, n) => {
    im.style.cursor = 'zoom-in'; im.tabIndex = 0; im.setAttribute('role', 'button');
    im.addEventListener('click', () => open(n));
    im.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n); } });
  });
  box.querySelector('.lb-x')!.addEventListener('click', close);
  box.querySelector('.is-prev')!.addEventListener('click', () => show(i - 1));
  box.querySelector('.is-next')!.addEventListener('click', () => show(i + 1));
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  window.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Tab') { // stay inside the dialog
      const b = Array.from(box.querySelectorAll<HTMLElement>('button')), at = b.indexOf(document.activeElement as HTMLElement);
      e.preventDefault(); b[(at + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    } else if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(i - 1); else if (e.key === 'ArrowRight') show(i + 1);
  });
  let sx = 0;
  box.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) show(i + (d < 0 ? 1 : -1)); });
}
