// The first screen's logo. Two things happen to it:
//  1. scroll: every part (star, "barabash", "flow") shrinks on its baseline and
//     lands exactly on the brand link in the header, which then takes over;
//  2. pointer or finger: letters behave like springy keys, and the mascot
//     sitting on them rides along.
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function setupHero() {
  const root = document.querySelector<HTMLElement>('.hx');
  const header = document.querySelector<HTMLElement>('.site-header');
  const brand = header?.querySelector<HTMLElement>('.brand');
  if (!root || !header || !brand) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parts = [...root.querySelectorAll<HTMLElement>('[data-part]')];
  const keys = [...root.querySelectorAll<HTMLElement>('.hx-k')];
  const sites = [...root.querySelectorAll<HTMLElement>('.hx-show')];
  const copy = [...root.querySelectorAll<HTMLElement>('.hx-copy > *')];
  const wordEl = root.querySelector<HTMLElement>('.hx-word')!;
  const fig = root.querySelector<HTMLElement>('.hx-fig')!;
  const bImg = brand.querySelector('img')!, bTxt = brand.querySelector('span')!;

  let F = 0, B0 = 0, S = 1, xh = 0, floor = 0, figX = 0, figH = 0, B0seat = 0, e = 0, ride = false, wide = 0, down = 0, seat: number[] = [];
  let P: { x: number; y: number; x1: number; y1: number; k: number }[] = [];
  let kx: number[] = [];
  const pos = keys.map(() => 0), vel = keys.map(() => 0);

  const measure = () => {
    const st = getComputedStyle(wordEl), f = parseFloat(getComputedStyle(bTxt).fontSize);
    F = parseFloat(st.fontSize);
    const cx = document.createElement('canvas').getContext('2d')!;
    cx.font = `600 100px ${st.fontFamily}`;
    const m = cx.measureText('x'), up = m.fontBoundingBoxAscent / 100, dn = m.fontBoundingBoxDescent / 100;
    const base = up + (1 - up - dn) / 2;             // baseline inside a line-height: 1 box
    xh = (m.actualBoundingBoxAscent / 100) * F;
    const off = (el: HTMLElement) => ({ x: wordEl.offsetLeft + el.offsetLeft, y: wordEl.offsetTop + el.offsetTop, w: el.offsetWidth });
    const o = parts.map(off);
    const host = root.getBoundingClientRect(), hy = host.top + scrollY;
    // The bar sticks to the top, so its viewport box is where it lands.
    const head = header.getBoundingClientRect();
    const rel = (r: DOMRect) => ({ x: r.left - host.left, y: r.top - head.top, w: r.width });
    const bi = rel(bImg.getBoundingClientRect()), bt = rel(bTxt.getBoundingClientRect());
    B0 = o[2].y + base * F;
    const B1 = bt.y + base * f, k = f / F;
    P = o.map((p, i) => i === 0
      ? { x: p.x, y: p.y - B0, x1: bi.x, y1: bi.y - B1, k: bi.w / p.w }
      : { x: p.x, y: p.y - B0, x1: bt.x + (i === 2 ? o[1].w * k : 0), y1: bt.y - B1, k });
    wide = o[1].w;
    S = Math.max(1, hy + B0 - B1);
    kx = keys.map((el) => { const p = el.parentElement as HTMLElement; return wordEl.offsetLeft + p.offsetLeft + el.offsetLeft + el.offsetWidth / 2; });
    // Free low letters: "ow" at the end of the line, on phones "ara".
    seat = o[2].y > o[1].y + 4 ? [1, 2, 3] : [10, 11];
    const mid = seat.reduce((a, i) => a + kx[i], 0) / seat.length;
    figH = fig.offsetHeight;
    ride = seat.length === 3;
    figX = mid - fig.offsetWidth / 2 + F * (ride ? -0.07 : 0.15);
    B0seat = o[1].y + base * F;
    floor = root.offsetHeight - B0seat;
    // The window may not reach the text above it.
    sites.forEach((el) => {
      const l = el.offsetLeft, r = l + el.offsetWidth;
      let under = 24;
      for (const c of copy) {
        const range = document.createRange(); range.selectNodeContents(c);
        for (const b of range.getClientRects()) if (b.right - host.left > l - 16 && b.left - host.left < r + 16) under = Math.max(under, b.bottom - host.top + 26);
      }
      el.style.setProperty('--cap', `${Math.max(0, root.offsetHeight - under)}px`);
    });
    header.style.setProperty('--brand-w', `${brand.offsetWidth - 12}px`);
  };

  const draw = () => {
    const p = clamp(scrollY / S / 0.96);
    e = calm ? 0 : p * p * (3 - 2 * p);
    const xs = P.map((q) => mix(q.x, q.x1, e)), ys = P.map((q) => mix(q.y, q.y1, e));
    if (ride) {
      // Two lines become one: "flow" steps out to the right first, then
      // "barabash" comes down between it and the star.
      const s = mix(1, P[1].k, e);
      xs[2] = mix(P[2].x, xs[1] + wide * s, clamp(e / 0.6));
      down = clamp((e - 0.68) / 0.32) ** 2;
      ys[1] = (P[1].y - P[2].y) * s * (1 - down) + ys[2];
    }
    P.forEach((q, i) => { parts[i].style.transform = e ? `translate3d(${xs[i] - q.x}px, ${ys[i] - q.y}px, 0) scale(${mix(1, q.k, e)})` : ''; });
    const star = parts[0].firstElementChild as HTMLElement;
    star.style.transform = e ? `rotate(${360 * e}deg)` : '';
    keys.forEach((el, i) => { el.style.transform = Math.abs(pos[i]) > 0.05 ? `translate3d(0, ${pos[i]}px, 0)` : ''; });
    const lift = seat.reduce((a, i) => a + pos[i], 0) / (seat.length || 1);
    const lean = seat.length ? (pos[seat[seat.length - 1]] - pos[seat[0]]) / F * 14 : 0;
    if (ride) {
      // Phone: the mascot stays on its letters and shrinks away with them.
      const q = P[1], s = mix(1, q.k, e), cx0 = figX + fig.offsetWidth / 2;
      const x = xs[1] + (cx0 - q.x) * s - cx0;
      const y = B0 + (B0seat - B0) * s * (1 - down) - xh * s;
      fig.style.transform = `translate3d(${figX + x}px, ${y - figH + 1 + lift}px, 0) rotate(${lean}deg) scale(${s})`;
      fig.style.opacity = String(1 - clamp((e - 0.5) / 0.3));
    } else {
      // Desktop: the letters leave from under the mascot, then it drops to the floor.
      const fall = clamp((e - 0.17) / 0.17) ** 2;
      fig.style.transform = `translate3d(${figX}px, ${B0seat - figH + mix(-xh * (1 - e) + lift + 1, floor, fall)}px, 0) rotate(${lean * (1 - fall)}deg)`;
      fig.style.opacity = '';
    }
    const docked = scrollY >= S;
    root.classList.toggle('is-docked', docked);
    header.style.setProperty('--dock', String(calm ? (docked ? 1 : 0) : e));
  };

  // ── springy keys ─────────────────────────────────────────────────────────
  let at: number | null = null, raf = 0, last = 0, wave = -1, moved = 0, quiet = performance.now();
  const step = (now: number) => {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now;
    const src = wave >= 0 ? wave : at;
    if (wave >= 0) { wave += dt * root.offsetWidth * 1.1; if (wave > root.offsetWidth * 1.15) wave = -1; }
    let busy = src !== null;
    for (let i = 0; i < keys.length; i++) {
      const d = src === null ? 9 : (kx[i] - src) / (F * 0.62);
      const to = -F * (wave >= 0 ? 0.07 : 0.13) * Math.exp(-d * d) * (1 - clamp(e * 5));
      vel[i] += ((to - pos[i]) * 190 - vel[i] * 15) * dt;
      pos[i] += vel[i] * dt;
      if (Math.abs(vel[i]) > 1 || Math.abs(pos[i] - to) > 0.1) busy = true;
    }
    if (scrollY < S) draw();
    // Pointer resting on a letter: settled, nothing left to animate.
    const still = src === at && keys.every((_, i) => Math.abs(vel[i]) < 1);
    raf = busy && !(still && wave < 0 && now - moved > 600) ? requestAnimationFrame(step) : 0;
  };
  const wake = () => { if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const local = (ev: PointerEvent) => { const r = root.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
  const near = (y: number) => y > wordEl.offsetTop - F * 0.35;
  root.addEventListener('pointermove', (ev) => {
    if (ev.pointerType === 'touch') return;
    const { x, y } = local(ev);
    at = near(y) ? x : null; wave = -1; moved = quiet = performance.now(); wake();
  }, { passive: true });
  root.addEventListener('pointerleave', () => { at = null; moved = performance.now(); wake(); });
  // A press pushes the key down; it springs back and nudges its neighbours.
  root.addEventListener('pointerdown', (ev) => {
    const { x, y } = local(ev);
    if (!near(y)) return;
    keys.forEach((_, i) => { const d = (kx[i] - x) / (F * 0.6); const row = keys[i].parentElement!.offsetTop > 4 ? 1 : 0; const mine = seat.length === 3 ? (y - wordEl.offsetTop > F * 0.86 ? 1 : 0) : row; if (row === mine) vel[i] += F * 3.4 * Math.exp(-d * d); });
    moved = quiet = performance.now(); wake();
  }, { passive: true });

  let queued = false;
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } }, { passive: true });
  const again = () => { measure(); draw(); };
  let lastW = 0;
  new ResizeObserver(() => { if (root.offsetWidth !== lastW || !raf) { lastW = root.offsetWidth; again(); } }).observe(root);
  new ResizeObserver(() => { if (root.classList.contains('is-ready')) again(); }).observe(root.querySelector('.hx-copy')!); // language switch
  fig.querySelector('img')?.addEventListener('load', again);

  // ── the browser window: the mascot types an address, then the site opens ──
  const showSites = () => {
    const show = sites[0], all = [...root.querySelectorAll<HTMLElement>('.hx-site')];
    const bar = root.querySelector<HTMLElement>('.hx-bar span');
    if (!show || !bar || all.length < 2) return;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const away = () => document.hidden || !onScreen || show.matches(':hover, :focus-within');
    let cur = 0, z = 1, onScreen = true;
    new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; }, { threshold: 0.5 }).observe(show);
    const loop = async () => {
      for (;;) {
        await wait(3800);
        const next = all[(cur + 1) % all.length], prev = all[cur], pic = next.querySelector('img')!;
        pic.loading = 'eager';
        if (away() || !pic.complete) continue;
        show.classList.add('is-typing');
        const url = next.dataset.url || '';
        bar.textContent = '';
        for (let i = 1; i <= url.length; i++) { await wait(45 + Math.random() * 50); bar.textContent = url.slice(0, i); }
        await wait(260);
        show.classList.remove('is-typing');
        next.style.zIndex = String(++z);
        next.classList.add('is-on'); next.inert = false; prev.inert = true;
        await next.animate([{ translate: '0 100%' }, { translate: '0 0' }], { duration: 900, easing: 'cubic-bezier(.7, 0, .2, 1)' }).finished.catch(() => {});
        prev.classList.remove('is-on');
        cur = all.indexOf(next);
      }
    };
    loop();
  };

  const start = () => {
    again();
    root.classList.add('is-ready');
    if (calm || scrollY > 40) return;
    root.classList.add('is-intro');
    // The mascot lands: the letters under it give way.
    setTimeout(() => { seat.forEach((i) => { vel[i] += F * 2.6; }); moved = performance.now(); wake(); }, 1390);
    setTimeout(() => root.classList.remove('is-intro'), 1900);
    // One wave through the letters, so touch visitors see that they move.
    setTimeout(() => { if (scrollY < 40 && at === null && performance.now() - quiet > 3000) { wave = -F; wake(); } }, 5200);
    setTimeout(showSites, 1900);
  };
  Promise.race([document.fonts.load('600 100px "Wix Madefor Display"', 'barabashflow'), new Promise((r) => setTimeout(r, 1200))]).then(start, start);
  document.fonts.ready.then(() => { if (root.classList.contains('is-ready')) again(); });
}
