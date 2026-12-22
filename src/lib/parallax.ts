// Parallax. Everything is eased towards its target, so a coarse mouse wheel
// still looks smooth, and only compositor properties are written.
//   [data-scene]       --sy (place in the viewport), -1…1; layers inside multiply
//                      it by their own --d. The pointer part (--px/--py) comes
//                      from lib/depth.ts. `is-live` starts the one-off animation.
//   [data-drift="n"]   moves n px against its parent: +n when the parent enters
//                      at the bottom, 0 in the middle, -n when it leaves.
//   [data-sink="k"]    falls behind the scroll by k (first screens).
//   [data-grow]        grows to full width on its way to the middle.
type Item = { el: HTMLElement; ref: HTMLElement; kind: 'scene' | 'drift' | 'sink' | 'grow'; k: number; now: number; to: number };

export function setupParallax() {
  const all = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s));
  const scenes = all('[data-scene]');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { scenes.forEach((s) => s.classList.add('is-live')); return; }
  const small = matchMedia('(max-width: 760px)');
  const items: Item[] = [
    ...scenes.map((el) => ({ el, ref: el, kind: 'scene' as const, k: 1 })),
    ...all('[data-drift]').map((el) => ({ el, ref: el.parentElement || el, kind: 'drift' as const, k: Number(el.dataset.drift) })),
    ...all('[data-sink]').map((el) => ({ el, ref: el.parentElement || el, kind: 'sink' as const, k: Number(el.dataset.sink) })),
    ...all('[data-grow]').map((el) => ({ el, ref: el.parentElement || el, kind: 'grow' as const, k: 0.14 })),
  ].filter((it) => it.k).map((it) => ({ ...it, now: NaN, to: 0 }));
  if (!items.length) return;

  const byRef = new Map<HTMLElement, Item[]>();
  items.forEach((it) => byRef.set(it.ref, [...(byRef.get(it.ref) || []), it]));
  const seen = new Set<HTMLElement>();
  const clamp = (v: number, a = -1, b = 1) => Math.max(a, Math.min(b, v));
  let raf = 0;

  const paint = () => {
    raf = 0;
    const H = innerHeight, f = small.matches ? 0.45 : 1;
    // read first, write after: no layout thrash
    seen.forEach((ref) => {
      const r = ref.getBoundingClientRect();
      const v = clamp((r.top + r.height / 2 - H / 2) / (H / 2 + r.height / 2));
      byRef.get(ref)!.forEach((it) => {
        it.to = it.kind === 'scene' ? v : it.kind === 'drift' ? v * it.k * f
          : it.kind === 'sink' ? clamp(scrollY, 0, H) * it.k * f
          : 1 - it.k * f * clamp((r.top - H * 0.12) / (H * 0.88), 0, 1);
      });
    });
    let moving = false;
    seen.forEach((ref) => byRef.get(ref)!.forEach((it) => {
      const eps = it.kind === 'scene' || it.kind === 'grow' ? 0.0008 : 0.08;
      if (Number.isNaN(it.now)) it.now = it.to;
      else if (Math.abs(it.to - it.now) < eps) it.now = it.to;
      else { it.now += (it.to - it.now) * 0.16; moving = true; }
      if (it.kind === 'scene') it.el.style.setProperty('--sy', it.now.toFixed(4));
      else if (it.kind === 'grow') it.el.style.scale = it.now.toFixed(4);
      else it.el.style.translate = `0 ${it.now.toFixed(2)}px`;
    }));
    if (moving) raf = requestAnimationFrame(paint);
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };

  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) seen.add(e.target as HTMLElement); else seen.delete(e.target as HTMLElement); });
    ask();
  }, { rootMargin: '80px 0px' });
  byRef.forEach((_, ref) => io.observe(ref));
  const live = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-live'); live.unobserve(e.target); } }), { threshold: 0.35 });
  scenes.forEach((s) => live.observe(s));
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
}
