// Depth under the mouse and the finger. One spring per block, no libraries.
//   [data-depth]         the block tilts by a few degrees, its layers part, a
//                        soft shadow appears. The angle follows from the size:
//                        no edge ever travels more than EDGE px, so a card
//                        turns ~3°, a full-width tile under 1°, and nothing
//                        reaches the neighbour across the 8 px gap.
//   [data-depth="flat"]  the surface stays put, only the layers move (sections
//                        with big headings or text to read).
//   [data-surface]       child that tilts instead of the block (a cover inside
//                        a card whose caption stays still).
//   [data-z="n"]         layer: shifts up to n px with the pointer.
//   [data-zoom]          layer that fills its frame: grows a little as it moves
//                        so that its edge never shows (wrap it in .clip).
// Mouse: follows and springs back. Finger: sinks where it is pressed, lets go
// with a spring; layers also drift slightly with the scroll. Keyboard: a focused
// block lifts. Listeners are passive and never touch the default action. Only
// `transform` and `opacity` are written, and both are removed at rest, so text
// stays sharp. lib/parallax.ts writes `translate`/`scale`, so the two add up.
const EDGE = 5.5, PERSPECTIVE = 1200, MAX_DEG = 4, TOUCH_DELAY = 70, MIN_PRESS = 130;

type Axis = { v: number; to: number; s: number };
type Layer = { el: HTMLElement; z: number; zoom: boolean };
type Block = {
  el: HTMLElement; surface: HTMLElement; flat: boolean; pressable: boolean;
  layers: Layer[]; scenes: HTMLElement[]; shadow: HTMLElement | null;
  x: Axis; y: Axis; lift: Axis; press: Axis; scroll: number;
  rect: DOMRect | null; deg: number; sink: number; awake: boolean;
};

const axis = (): Axis => ({ v: 0, to: 0, s: 0 });
const clamp = (v: number) => Math.max(-1, Math.min(1, v));

export function setupDepth() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const blocks = new WeakMap<Element, Block>();
  const awake = new Set<Block>();
  let raf = 0, last = 0;

  const blockOf = (target: EventTarget | null): Block | null => {
    const el = (target as Element | null)?.closest?.<HTMLElement>('[data-depth]');
    if (!el || reduced.matches) return null;
    let b = blocks.get(el);
    if (!b) {
      const flat = el.dataset.depth === 'flat';
      b = {
        el, flat, surface: el.querySelector<HTMLElement>('[data-surface]') || el,
        pressable: !flat || el.matches('a, button'),
        layers: Array.from(el.querySelectorAll<HTMLElement>('[data-z]')).map((l) => ({ el: l, z: Number(l.dataset.z), zoom: 'zoom' in l.dataset })),
        scenes: Array.from(el.querySelectorAll<HTMLElement>('[data-scene]')), shadow: null,
        x: axis(), y: axis(), lift: axis(), press: axis(), scroll: 0,
        rect: null, deg: 0, sink: 0, awake: false,
      };
      blocks.set(el, b);
    }
    return b;
  };

  const measure = (b: Block) => {
    b.rect = b.surface.getBoundingClientRect();
    const half = Math.max(b.rect.width, b.rect.height) / 2 || 1;
    b.deg = b.flat ? 0 : Math.min(MAX_DEG, (Math.asin(Math.min(1, (EDGE * PERSPECTIVE) / (half * (b.rect.width + b.rect.height) / 2))) * 180) / Math.PI);
    b.sink = Math.min(0.02, 5 / half);
  };

  const wake = (b: Block) => {
    if (!b.awake) {
      b.awake = true;
      awake.add(b);
      if (!b.flat) {
        if (!b.shadow) {
          b.shadow = document.createElement('i');
          b.shadow.className = 'd-shadow';
          b.shadow.setAttribute('aria-hidden', 'true');
          b.surface.append(b.shadow);
        }
        b.el.classList.add('is-lifted');
      }
      if (b.pressable) b.surface.style.willChange = 'transform';
      b.layers.forEach((l) => { l.el.style.willChange = 'transform'; });
    }
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  };

  const aim = (b: Block, e: PointerEvent, k = 1) => {
    if (!b.rect) measure(b);
    const r = b.rect!;
    b.x.to = clamp(((e.clientX - r.left) / r.width) * 2 - 1) * k;
    b.y.to = clamp(((e.clientY - r.top) / r.height) * 2 - 1) * k;
    b.lift.to = 1;
    wake(b);
  };
  const rest = (b: Block | null) => {
    if (!b) return;
    b.x.to = b.y.to = b.lift.to = b.press.to = 0;
    b.rect = null;
    wake(b);
  };

  const spring = (a: Axis, k: number, c: number, dt: number) => {
    for (let left = dt; left > 0; left -= 0.008) {
      const h = Math.min(0.008, left);
      a.s += ((a.to - a.v) * k - a.s * c) * h;
      a.v += a.s * h;
    }
    if (Math.abs(a.to - a.v) < 0.002 && Math.abs(a.s) < 0.02) { a.v = a.to; a.s = 0; return false; }
    return true;
  };

  function frame(t: number) {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
    last = t;
    awake.forEach((b) => {
      const held = b.lift.to > 0;
      const k = held ? 170 : 120, c = held ? 23 : 16;
      let moving = spring(b.x, k, c, dt);
      moving = spring(b.y, k, c, dt) || moving;
      moving = spring(b.lift, 150, 24, dt) || moving;
      moving = (b.press.to ? spring(b.press, 700, 50, dt) : spring(b.press, 260, 17, dt)) || moving;
      const x = b.x.v, y = b.y.v, lift = Math.max(0, b.lift.v);
      const idle = !moving && !held && !b.press.to;
      if (b.pressable) {
        b.surface.style.transform = idle ? '' : `perspective(${PERSPECTIVE}px) rotateX(${(-y * b.deg).toFixed(3)}deg) rotateY(${(x * b.deg).toFixed(3)}deg) scale(${(1 - b.press.v * b.sink).toFixed(4)})`;
      }
      b.layers.forEach((l) => {
        const dx = l.z * x, dy = l.z * (y + (l.zoom ? 0 : b.scroll));
        if (idle) {
          // whole pixels at rest: no half-pixel text
          l.el.style.transform = Math.round(dy) ? `translateY(${Math.round(dy)}px)` : '';
          l.el.style.willChange = '';
        } else l.el.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)${l.zoom ? ` scale(${(1 + 0.05 * lift).toFixed(4)})` : ''}`;
      });
      b.scenes.forEach((s) => { s.style.setProperty('--px', x.toFixed(3)); s.style.setProperty('--py', y.toFixed(3)); });
      if (b.shadow) {
        b.shadow.style.opacity = (lift * (1 - 0.45 * Math.max(0, b.press.v))).toFixed(3);
        b.shadow.style.transform = `translate(${(-x * 7).toFixed(2)}px, ${(-y * 6).toFixed(2)}px)`;
      }
      if (!moving) awake.delete(b), (b.awake = false);
      if (idle) {
        if (b.pressable) b.surface.style.willChange = '';
        b.el.classList.remove('is-lifted');
      }
    });
    raf = awake.size ? requestAnimationFrame(frame) : 0;
  }

  // ── small controls: links, buttons, options, FAQ rows only get `.is-down` ──
  // (main.css scales them). Not :active: that one also fires while scrolling.
  let ctl: Element | null = null, ctlId = -1, ctlDelay = 0, ctlSince = 0;
  const ctlDown = () => { ctlSince = performance.now(); ctl?.classList.add('is-down'); };
  const ctlUp = (tap: boolean) => {
    clearTimeout(ctlDelay);
    const c = ctl;
    if (c && !ctlSince && tap) ctlDown();
    const wait = tap ? Math.max(0, MIN_PRESS - (performance.now() - ctlSince)) : 0;
    if (c) setTimeout(() => c.classList.remove('is-down'), wait);
    ctl = null; ctlId = -1; ctlSince = 0;
  };
  document.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button) return;
    ctlUp(false);
    const c = (e.target as Element | null)?.closest?.('a, button, label, summary');
    if (!c || c.matches('[data-depth]')) return;
    ctl = c; ctlId = e.pointerId;
    if (e.pointerType === 'touch') ctlDelay = window.setTimeout(ctlDown, TOUCH_DELAY); else ctlDown();
  }, { passive: true });
  document.addEventListener('pointerup', (e) => { if (e.pointerId === ctlId) ctlUp(true); }, { passive: true });
  document.addEventListener('pointercancel', (e) => { if (e.pointerId === ctlId) ctlUp(false); }, { passive: true });

  // ── mouse and pen ─────────────────────────────────────────────────────────
  let over: Block | null = null, down: Block | null = null, finger: Block | null = null;
  let fingerId = -1, delay = 0, since = 0;
  const on = { passive: true } as const;
  const isTouch = (e: PointerEvent) => e.pointerType === 'touch';
  // A press on a button inside a block belongs to the button alone.
  const ownPress = (b: Block, target: EventTarget | null) => {
    const ctl = (target as Element | null)?.closest?.('a, button, input, textarea, summary, label');
    return b.pressable && (!ctl || ctl === b.el || !b.el.contains(ctl));
  };

  document.addEventListener('pointermove', (e) => {
    if (isTouch(e)) { if (finger && e.pointerId === fingerId && since) aim(finger, e, 0.7); return; }
    const b = blockOf(e.target);
    if (b !== over) { rest(over); over = b; }
    if (b) aim(b, e);
  }, on);
  document.documentElement.addEventListener('pointerleave', (e) => { if (!isTouch(e)) { rest(over); over = null; } }, on);

  const letGo = () => {
    clearTimeout(delay);
    const b = finger;
    finger = null; fingerId = -1;
    if (b && since) setTimeout(() => { if (finger !== b) rest(b); }, Math.max(0, MIN_PRESS - (performance.now() - since)));
    since = 0;
  };

  // ── press: mouse button or finger ─────────────────────────────────────────
  document.addEventListener('pointerdown', (e) => {
    const b = blockOf(e.target);
    if (!isTouch(e)) { if (b && !e.button && ownPress(b, e.target)) { down = b; b.press.to = 1; wake(b); } return; }
    if (!e.isPrimary) return;
    letGo();
    if (!b) return;
    finger = b; fingerId = e.pointerId;
    const start = () => { since = performance.now(); b.rect = null; aim(b, e, 0.7); if (ownPress(b, e.target)) b.press.to = 1; };
    // a flick that starts on a card is a scroll, not a press
    delay = window.setTimeout(start, TOUCH_DELAY);
    b.el.addEventListener('pointerup', () => { if (finger === b && !since) { clearTimeout(delay); start(); } }, { once: true, passive: true });
  }, on);
  document.addEventListener('pointerup', (e) => {
    if (isTouch(e)) { if (e.pointerId === fingerId) letGo(); } else if (down) { down.press.to = 0; wake(down); down = null; }
  }, on);
  document.addEventListener('pointercancel', (e) => { if (e.pointerId === fingerId) letGo(); if (down) { down.press.to = 0; wake(down); down = null; } }, on);

  // ── keyboard ──────────────────────────────────────────────────────────────
  document.addEventListener('focusin', (e) => {
    const b = blockOf(e.target);
    if (!b || b === over || !(e.target as Element).matches(':focus-visible') || e.target !== b.el) return;
    measure(b); b.x.to = 0; b.y.to = -0.6; b.lift.to = 1; wake(b);
  });
  document.addEventListener('focusout', (e) => { const b = blockOf(e.target); if (b && b !== over && b !== finger) rest(b); });

  // ── scroll: fresh rects for the mouse, a slight drift of layers on touch ──
  const coarse = matchMedia('(hover: none)');
  const seen = new Set<Block>();
  let ask = 0;
  const onScroll = () => {
    if (over) over.rect = null;
    if (!coarse.matches || ask || reduced.matches) return;
    ask = requestAnimationFrame(() => {
      ask = 0;
      const H = innerHeight;
      const vs = Array.from(seen, (b) => { const r = b.el.getBoundingClientRect(); return clamp((r.top + r.height / 2 - H / 2) / (H / 2 + r.height / 2)) * 0.6; });
      let i = 0;
      seen.forEach((b) => { b.scroll = vs[i++]; wake(b); });
    });
  };
  addEventListener('scroll', onScroll, on);
  addEventListener('resize', () => { if (over) over.rect = null; onScroll(); }, on);
  if (coarse.matches) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { const b = blockOf(e.target); if (b && b.layers.length) { if (e.isIntersecting) seen.add(b); else seen.delete(b); } });
      onScroll();
    });
    document.querySelectorAll('[data-depth]').forEach((el) => io.observe(el));
  }

  const reset = () => { ctlUp(false); rest(over); rest(down); letGo(); over = down = null; };
  addEventListener('pagehide', reset);
  addEventListener('blur', reset);
  reduced.addEventListener('change', reset);
}
