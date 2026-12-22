// Mascot pipeline: src/*.svg (one-colour drawings) → public/assets/mascot/*.svg
// Every enclosed region gets its own colour, some parts are animated with CSS
// inside the file (works in <img>, respects prefers-reduced-motion).
//   node scripts/mascot/build.mjs
// Region numbers = contour ids from parse.mjs (sorted by area, 0 = biggest).
import fs from 'node:fs';
import { parse, names } from './parse.mjs';

// Monochrome on purpose: the drawings stay as drawn, ink lines on white paper.
// Every region is white; g / h are greys for the few moving details.
const W0 = '#ffffff';
const C = { ink: '#17171c', g: '#c9c9c5', h: '#8d8d92', ...Object.fromEntries([...'STADYZLGNWOKMP'].map((k) => [k, W0])) };

// [colours], anim: list of { ids | cut | whole, cls, o:[x,y] }, under / over: raw svg
const spark = (...ids) => ids.map((id, i) => ({ ids: [id], cls: 'spark', d: i * 0.12 }));
const speed = (...ids) => ids.map((id, i) => ({ ids: [id], cls: 'speed', d: i * -0.23 }));
const bar = (x, y, w, c, d, cls = 'type') => `<rect class="${cls}" style="animation-delay:${d}s" x="${x}" y="${y}" width="${w}" height="9" rx="4.5" fill="${c}"/>`;
const F = {
  '01-coding': { c: 'S:4,7,3,31 T:1,20,30 A:2 N:21 L:10 W:6,9,17,22,25,27,28,32,37,41 O:12,14 K:8', hide: [15, 16, 18],
    over: [[446, 262, 46, 'ink', 0], [446, 240, 78, 'g', 0.35], [446, 218, 30, 'h', 0.7], [486, 218, 44, 'ink', 0.95], [446, 196, 60, 'g', 1.3]].map(([x, y, w, c, d]) => bar(x, y, w, C[c], d, 'code')).join('') },
  '02-welcome': { c: 'S:5,6,3,4 T:2,32 A:1 W:7,8,17,21 K:14,19 O:10,12', whole: 'sway', anim: spark(13, 15, 16) },
  '03-wireframe': { c: 'S:8,15,5,6,67,73 T:3,19 N:1 A:2,7 Y:39,56,57,63 L:28,31,32,33,34,35,36,38,42,43,44,45 W:14,17,46 K:30,26 O:20,25 W:60,62,64 X:13',
    anim: [...spark(29, 37, 48), ...[12, 21, 27, 23, 24].map((id, i) => ({ ids: [id], cls: 'draw', d: i * 0.28 }))] },
  '04-paper-plane': { c: 'S:8,11,6,7 T:4 N:1,2 L:5,16 W:10,28,21,26 K:20,27 O:17,22 X:3', whole: 'fly', anim: speed(12, 13, 15, 19) },
  '05-search': { c: 'S:8,11,6,9 T:3,12 L:7 Y:4 A:20,33,30,40,37 N:2,23 W:10,14 O:18,19 K:21,22',
    anim: [...spark(24, 26, 27), { ids: [32], cls: 'glint' }, { ids: [34], cls: 'glint' }],
    over: bar(362, 467, 72, C.ink, 0, 'type') + bar(442, 467, 46, C.h, 0.5, 'type') + bar(496, 467, 58, C.ink, 0.9, 'type') },
  '06-cloud': { c: 'S:7,10,5,6 T:2 L:1,4 A:3 D:13 N:24 W:9 O:12 K:11 X:14', whole: 'float', anim: spark(16, 17, 18) },
  '07-layers': { c: 'S:10,18,9,8 T:3 A:12 N:6 Y:34,5 N:39,40,42,43,44,45,47,38,49,50,51,52 L:7 W:11,13 K:31 O:21,23',
    anim: [...spark(24, 26, 27), { ids: [1], cls: 'lift', d: 0 }, { ids: [2], cls: 'lift', d: 0.18 }, { ids: [4], cls: 'lift', d: 0.36 }] },
  '08-mobile': { c: 'S:7,6,5 T:3 A:1 L:2,4 Y:13 N:15,27,28 W:9,11 O:14,16 K:12 S:8', under: `<path fill="${C.S}" d="M362 98l18-18 34-8 22 6-6 22-40 10z"/>`,
    anim: spark(22, 23, 24),
    over: `<g class="like"><circle cx="196" cy="100" r="25" fill="${C.ink}"/><path d="M196 114c-9-7-14-11-14-18a7.500 7.500 0 0 1 14-3.700 7.500 7.500 0 0 1 14 3.700c0 7-5 11-14 18z" fill="#fff"/></g>` , hide: [22, 23, 24] },
  '09-colors': { c: 'S:6,14,4,9,26,29 T:3 g:2,5 Y:15,27 W:8,7 O:11,10 K:12,13 X:16', anim: spark(17, 18, 19) },
  '10-pen': { c: 'S:5,18,2,9 T:3,13,24 A:1,6,10,14 Y:20,21,22 N:4 W:8,7 O:15,11 K:17,12', whole: 'run', anim: [...spark(29, 32, 33), ...speed(16, 25, 19, 27)] },
  '11-ui-kit': { c: 'S:7,21,6,8 T:5,9 Y:13,14 Z:11,16 L:3 Y:25 A:4 W:12,15 O:17,20 K:34,26 X:10',
    anim: [...spark(27, 28, 29), ...[39, 41, 43, 38, 46, 47, 36, 42, 45, 37, 40, 44].map((id, i) => ({ ids: [id], cls: 'march', d: i * 0.1 }))] },
  '12-typography': { c: 'S:6,14,3,23,25,26,28 T:2,7,17 Y:1,13,15 W:9,8 O:12,11 K:22,21', anim: [...spark(18, 19, 20), { ids: [4], cls: 'hop' }, { ids: [5], cls: 'hop', d: 0.5 }] },
  '13-launch': { c: 'S:7,12,5,3,30 T:2,15 N:1 L:10,6 A:9,4 W:11 O:16 K:21', whole: 'rumble', anim: [...spark(19, 22, 23), ...speed(13, 14, 17)],
    under: `<g class="flame"><path d="M212 478l-62 74 34-6-8 44 34-22 4 34 36-70z" fill="${C.Y}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><path d="M222 494l-34 42 18-2-2 24 18-14 6 18 18-38z" fill="${C.g}"/></g>` },
  '14-maintenance': { c: 'S:5,11,8,4,22 T:2,6 Y:1 N:3 G:7 W:10,9 O:12,13 K:17', under: `<path fill="${C.T}" d="M113 314L84 372l42 6V300z"/>`, anim: spark(14, 15, 18),
    over: `<g class="bolt" style="transform-origin:446.500px 357px"><path d="M446.500 328l25 14.500v29l-25 14.500-25-14.500v-29z" fill="${C.A}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/><path d="M434 357h25" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/></g>` },
  '15-development': { c: 'S:6,9,5,22,20,24 A:4 Y:2 A:3 W:7,8 O:10,11 K:13,19', hide: [28],
    under: `<path fill="${C.T}" d="M200 186L215 178 240 174 262 192 285 193 294 186 298 175 322 188 352 222 348 232 330 300 322 345 260 345 210 300 225 262 172 250 180 232z"/>`, anim: spark(14, 16, 17) },
  '16-debugging': { c: 'S:6,12,2 T:1 N:46,34,26,27,21,20,41,35,25,18,17,39,32,23,19 L:7 Y:3,30 A:9,37 W:10,8 O:14,11 K:16,31', anim: [{ ids: [4], cls: 'bug' }], hide: [28, 29, 33] },
  '17-hosting': { c: 'S:8,16,6,7 T:4 Y:9 N:3,5,14,1 L:2,10 W:13,11 O:31,20 K:32,23 T:33 M:43,44,42 T:45,47,48', leds: [43, 44, 42, 45, 47, 48], anim: [{ ids: [30], cls: 'steam' }, { ids: [35], cls: 'steam', d: -1.1 }] },
  '18-security': { c: 'S:8,9,4,11 T:3 A:2 L:1,6 Y:7 W:10 O:12', anim: [...spark(14, 15, 16), { ids: [5], cls: 'beat' }] },
  '19-growth': { c: 'S:9,12,7,8 T:5 L:6,4,2,1 W:10,11 O:13,14 K:19,15 X:3', rise: [[6, 'g'], [4, 'g'], [2, 'g'], [1, 'h']], anim: spark(16, 17, 21) },
  '20-strategy': { c: 'S:4,12,2,3 T:1 A:13,5,26 Y:19 L:23 W:7,6 O:14,11 K:22,15 X:8,9', anim: spark(17, 18, 21), whole: 'sway' },
  '21-email': { c: 'S:6,12,2,4,24,28 T:1 N:3,9 Y:5 W:8,7 O:11,10 K:17,14', whole: 'run', anim: [...spark(19, 20, 21), ...speed(13, 15, 16)] },
  '22-marketing': { c: 'S:5,12,2,4,22,24,25,26,28 T:1 A:3,21 L:7 W:8,6 O:13,11 K:18,14 X:10', anim: [19, 15, 16].map((id, i) => ({ ids: [id], cls: 'shout', d: i * 0.12 })) },
  '23-time': { c: 'S:6,15,4,9,13 T:3 A:2,18 N:1 Y:19 W:10,8 O:17 K:12,14 X:11,16,7', anim: [...spark(23, 24, 25), { ids: [5], cls: 'clock', o: [296.5, 441.5], clip: 1 }] },
  '24-ecommerce': { c: 'S:8,42,6,9 T:3 N:1,39,40 A:5,7 L:4 Y:49 Y:17,18,20,21,22,23,24,25,26,27,28,29,30,31,32,33,35,41 A:37,19,51,14,44 L:53,54,55,56,57,59,60,61,62,63,67,68 W:15,16 O:36,38 K:43,45 X:10', whole: 'roll', anim: spark(46, 47, 48) },
  '25-support': { c: 'S:6,12,5,9 T:2 Y:3,19,21,24,15,25 N:30,32,4,31,22 L:7,8 A:1 D:10 W:11,13 O:18,26 K:23,27 X:17', hide: [28, 29, 33],
    over: `<g><path d="M440 48h112a22 22 0 0 1 22 22v44a22 22 0 0 1-22 22h-70l-30 26v-26h-12a22 22 0 0 1-22-22V70a22 22 0 0 1 22-22z" fill="#fff" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>${[0, 1, 2].map((i) => `<circle class="dot" style="animation-delay:${i * 0.16}s" cx="${466 + i * 30}" cy="92" r="8" fill="${C.ink}"/>`).join('')}</g>` },
  '26-checklist': { c: 'S:6,13,3,8 T:2,7 N:1 A:4 L:9 W:11,14 O:21,22 K:32 Y:34 X:29', anim: spark(27, 28, 30),
    over: `<path class="tickd" d="M324 486l15 17 42-46" fill="none" stroke="${C.ink}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>` },
  '27-sketch': { c: 'S:5,8,3 T:1,6 A:2 N:4 Y:14,25 W:7,11 O:12,18 K:9,15', skinIn: [1, '383,245 470,250 480,480 432,446 404,404 392,356 372,326'], anim: spark(19, 21, 22) },
  '28-connection': { c: 'S:8,15,7,9 T:3,12,16 A:5 D:18 G:20,19 Y:2 N:6 W:11,10 O:14,13 K:21,17', anim: spark(24, 25, 26) },
  '29-seo': { c: 'S:8,19,5,7 T:3,13,18 A:6,21,25,33 A:4 N:2 Y:23 M:14,20 Z:17 W:11,9 O:16,15 K:22',
    cut: [{ poly: '452,222 600,222 600,322 452,322', cls: 'grow', o: [514, 324], under: 1 }], anim: [...spark(27, 28, 30), ...[26, 35, 36, 37].map((id, i) => ({ ids: [id], cls: 'drip', d: i * 0.22 }))] },
  '30-success': { c: 'S:4,9,3,5,17 T:1 Y:2,16,18,14 W:7,6 O:13,12 K:11 X:26,27', whole: 'jump', anim: [...spark(20, 22, 24), ...speed(8, 10)] },
};

// Rule: a body part is never cut out and moved on its own (seams, torn outlines).
// Whole figures, props and loose strokes move.
const CSS = {
  sway: ['.sway{transform-origin:50% 100%;animation:sway 3.4s ease-in-out infinite alternate}', '@keyframes sway{from{transform:rotate(-1.2deg)}to{transform:rotate(1.4deg)}}'],
  // the figure stands still on its feet and only its chest rises
  breath: ['.breath{transform-origin:50% 100%;animation:breath 3.8s ease-in-out infinite alternate}', '@keyframes breath{to{transform:scaleY(1.014)}}'],
  spark: ['.spark{transform-box:fill-box;transform-origin:center;animation:spark 2.8s infinite}', '@keyframes spark{0%,58%,100%{transform:none;opacity:1}66%{transform:scale(.5);opacity:0}74%{transform:scale(1.18);opacity:1}82%{transform:none}}'],
  speed: ['.speed{animation:speed 1.1s linear infinite}', '@keyframes speed{0%{transform:translate(26px,-7px);opacity:0}35%{opacity:1}100%{transform:translate(-22px,7px);opacity:0}}'],
  code: ['.code{transform-box:fill-box;transform-origin:0 50%;animation:code 4.8s cubic-bezier(.2,.8,.2,1) infinite both}', '@keyframes code{0%{transform:scaleX(0)}12%,82%{transform:none;opacity:1}92%,100%{transform:translateY(-14px);opacity:0}}'],
  draw: ['.draw{transform-box:fill-box;transform-origin:0 50%;animation:draw 5s cubic-bezier(.3,.7,.2,1) infinite both}', '@keyframes draw{0%,100%{transform:none}8%{transform:scaleX(.62)}26%{transform:none}}'],
  fly: ['.fly{transform-origin:50% 60%;animation:fly 4.4s ease-in-out infinite}', '@keyframes fly{0%,100%{transform:translateY(5px) rotate(1deg)}50%{transform:translateY(-12px) rotate(-2.500deg)}}'],
  float: ['.float{animation:float 5s ease-in-out infinite}', '@keyframes float{0%,100%{transform:translateY(5px)}50%{transform:translateY(-9px)}}'],
  run: ['.run{animation:run .56s ease-in-out infinite alternate}', '@keyframes run{from{transform:translateY(5px) rotate(.6deg)}to{transform:translateY(-8px) rotate(-.6deg)}}.run{transform-origin:50% 60%}'],
  roll: ['.roll{animation:roll 1.4s ease-in-out infinite alternate}', '@keyframes roll{from{transform:translateX(-7px)}to{transform:translateX(7px)}}'],
  rumble: ['.rumble{animation:rumble 1.8s ease-in-out infinite}', '@keyframes rumble{0%,100%{transform:translate(-4px,5px)}50%{transform:translate(6px,-8px)}}'],
  jump: ['.jump{animation:jump 1.8s cubic-bezier(.35,0,.35,1) infinite}', '@keyframes jump{0%,100%{transform:translateY(12px)}50%{transform:translateY(-14px)}}'],
  type: ['.type{transform-box:fill-box;transform-origin:0 50%;animation:type 5s steps(9) infinite both}', '@keyframes type{0%{transform:scaleX(0)}14%,100%{transform:none}}'],
  glint: ['.glint{animation:glint 3.4s ease-in-out infinite}', '@keyframes glint{0%,55%,100%{transform:none}75%{transform:translate(-16px,16px)}}'],
  lift: ['.lift{animation:lift 3.6s ease-in-out infinite}', '@keyframes lift{0%,100%{transform:none}50%{transform:translateY(-8px)}}'],
  like: ['.like{transform-box:fill-box;transform-origin:70% 100%;animation:like 3.4s cubic-bezier(.3,1.300,.4,1) infinite both}', '@keyframes like{0%,60%,100%{transform:none}70%{transform:scale(1.14)}80%{transform:scale(.97)}}'],
  march: ['.march{animation:march 1.2s linear infinite}', '@keyframes march{0%,60%,100%{opacity:1}20%{opacity:.35}}'],
  hop: ['.hop{transform-box:fill-box;transform-origin:50% 100%;animation:hop 2.8s cubic-bezier(.35,0,.3,1) infinite}', '@keyframes hop{0%,40%,100%{transform:none}10%{transform:scaleY(.86)}22%{transform:translateY(-10px) rotate(-3deg)}34%{transform:scaleY(.95)}}'],
  flame: ['.flame{transform-origin:230px 482px;animation:flame .4s ease-in-out infinite alternate}', '@keyframes flame{from{transform:scale(.92)}to{transform:scale(1.05)}}'],
  bolt: ['.bolt{animation:bolt 3s cubic-bezier(.5,0,.2,1) infinite}', '@keyframes bolt{0%,12%{transform:none}40%,52%{transform:rotate(60deg)}80%,100%{transform:rotate(120deg)}}'],
  bug: ['.bug{transform-box:fill-box;transform-origin:center;animation:bug 4.6s ease-in-out infinite}', '@keyframes bug{0%,100%{transform:none}20%{transform:translate(8px,-12px) rotate(12deg)}40%{transform:translate(-6px,6px) rotate(-10deg)}60%{transform:translate(9px,22px) rotate(14deg)}80%{transform:translate(-4px,10px) rotate(-6deg)}}'],
  steam: ['.steam{animation:steam 2.2s ease-in-out infinite}', '@keyframes steam{0%{transform:translateY(12px);opacity:0}40%{opacity:1}100%{transform:translateY(-16px);opacity:0}}'],
  beat: ['.beat{transform-box:fill-box;transform-origin:center;animation:beat 3s cubic-bezier(.3,1.300,.4,1) infinite}', '@keyframes beat{0%,60%,100%{transform:none}70%{transform:scale(.93)}82%{transform:scale(1.04)}}'],
  shout: ['.shout{animation:shout 1.300s ease-out infinite}', '@keyframes shout{0%{transform:translateX(-16px);opacity:0}30%{opacity:1}100%{transform:translateX(22px);opacity:0}}'],
  clock: ['.clock{animation:clock 9s linear infinite}', '@keyframes clock{to{transform:rotate(360deg)}}'],
  dot: ['.dot{animation:dot 1s ease-in-out infinite}', '@keyframes dot{0%,60%,100%{transform:none}30%{transform:translateY(-9px)}}'],
  tickd: ['.tickd{stroke-dasharray:1 2;animation:tickd 5s ease-out infinite both}', '@keyframes tickd{0%,24%{stroke-dashoffset:1.200}36%,100%{stroke-dashoffset:0}}'],
  grow: ['.grow{animation:grow 5s ease-in-out infinite}', '@keyframes grow{0%,50%,100%{transform:none}25%{transform:rotate(3deg)}75%{transform:rotate(-3deg)}}'],
  drip: ['.drip{animation:drip 1.300s ease-in infinite}', '@keyframes drip{0%{transform:translate(-8px,-14px);opacity:0}30%{opacity:1}100%{transform:translate(12px,34px);opacity:0}}'],
  led: ['.led{animation:led 1.6s steps(1) infinite}', '@keyframes led{0%,55%{opacity:1}56%,100%{opacity:.25}}'],
  rise: ['.rise{transform-box:fill-box;transform-origin:50% 100%;animation:rise 5s cubic-bezier(.3,.8,.2,1) infinite both}', '@keyframes rise{0%,3%{transform:scaleY(0)}22%,92%{transform:none}100%{transform:scaleY(0)}}'],
};

const OUT = new URL('../../public/assets/mascot/', import.meta.url);
fs.mkdirSync(OUT, { recursive: true });
let total = 0; const boxes = {};
for (const name of names()) {
  const L = parse(name), f = F[name]; if (!f) throw new Error('no recipe: ' + name);
  const col = {}; for (const g of f.c.split(' ')) { const [k, ids] = g.split(':'); for (const i of ids.split(',')) col[i] = k; }
  const kids = (id) => L.filter((s) => s.parent === id);
  const used = new Set(); const defs = []; const hide = new Set(f.hide || []);
  const anim = new Map(); (f.anim || []).forEach((a) => a.ids.forEach((id) => anim.set(id, a)));
  const st = (a) => { const o = (a.o ? `transform-origin:${a.o[0]}px ${a.o[1]}px;` : '') + (a.d ? `animation-delay:${a.d}s` : ''); return o ? ` style="${o}"` : ''; };
  // hole = coloured region + whatever sits inside; ink = contour with its holes punched out
  const hole = (s) => {
    const k = col[s.id] || 'P'; let out = '';
    if (k !== 'X') {
      let cls = '', extra = '';
      if (f.cycle?.includes(s.id)) { cls = 'cyc'; } if (f.leds?.includes(s.id)) { cls = 'led'; extra = ` style="animation-delay:${(f.leds.indexOf(s.id) * -0.37).toFixed(2)}s"`; }
      if (f.blink?.includes(s.id)) { cls = 'blink'; extra = ` style="animation-delay:${f.blink.indexOf(s.id) * 0.4}s"`; }
      if (cls) used.add(cls);
      out += `<path${cls ? ` class="${cls}"` : ''}${extra} fill="${C[k]}" d="${s.d}"/>`;
      const r = f.rise?.findIndex(([id]) => id === s.id) ?? -1;
      if (r >= 0) { used.add('rise'); const [x0, y0, x1, y1] = s.box; defs.push(`<clipPath id="r${s.id}"><path d="${s.d}"/></clipPath>`); out += `<g clip-path="url(#r${s.id})"><rect class="rise" style="animation-delay:${r * 0.22}s" x="${x0.toFixed(0)}" y="${y0.toFixed(0)}" width="${(x1 - x0 + 1).toFixed(0)}" height="${(y1 - y0 + 1).toFixed(0)}" fill="${C[f.rise[r][1]]}"/></g>`; }
      if (f.skinIn?.[0] === s.id) { defs.push(`<clipPath id="k"><path d="${s.d}"/></clipPath>`); out += `<polygon clip-path="url(#k)" fill="${C.S}" points="${f.skinIn[1]}"/>`; }
    }
    return out + kids(s.id).map(ink).join('');
  };
  const ink = (s) => {
    if (hide.has(s.id)) return '';
    const h = kids(s.id); const fills = h.map((x) => holeFill(x)).join(''); const inner = h.map((x) => holeKids(x)).join('');
    const cut = h.filter((x) => col[x.id] === 'X').map((x) => x.d).join('');
    let g = `<path fill="${C.ink}"${cut ? ' fill-rule="evenodd"' : ''} d="${s.d}${cut}"/>` + fills + inner;
    const a = anim.get(s.id);
    if (a) { used.add(a.cls); g = `<g class="${a.cls}"${st(a)}>${g}</g>`; if (a.clip) { const p = L[s.parent]; defs.push(`<clipPath id="c${s.id}"><path d="${p.d}"/></clipPath>`); g = `<g clip-path="url(#c${s.id})">${g}</g>`; } }
    return g;
  };
  const holeFill = (s) => { const full = hole(s); const ks = kids(s.id).map(ink).join(''); return ks ? full.slice(0, full.length - ks.length) : full; };
  const holeKids = (s) => kids(s.id).map(ink).join('');
  const roots = L.filter((s) => s.parent < 0); const loose = (s) => ['speed', 'spark', 'drip', 'shout', 'steam'].includes(anim.get(s.id)?.cls);
  let fig = (f.under || '') + roots.filter((s) => !loose(s)).map(ink).join('') + (f.cut ? '' : f.over || '');
  const lines = roots.filter((s) => anim.get(s.id)?.cls === 'speed').map(ink).join('');
  const marks = roots.filter((s) => loose(s) && anim.get(s.id).cls !== 'speed').map(ink).join('');
  for (const m of (f.under || '').concat(f.over || '').matchAll(/class="([^"]+)"/g)) used.add(m[1]);
  const cuts = (f.cut || []).filter((c) => !c.skip);
  if (cuts.length) {
    /* plain copies, not <use>: Safari drops animated or masked <use> clones */ let a = '', b = '';
    cuts.forEach((c, i) => { used.add(c.cls); const P = c.poly.split(' ').map((q) => q.split(',').map(Number)), mx = P.reduce((t, q) => t + q[0], 0) / P.length, my = P.reduce((t, q) => t + q[1], 0) / P.length, gr = c.under ? 9 : 5;
      const big = P.map(([x, y]) => { const l = Math.hypot(x - mx, y - my); return `${(x + ((x - mx) / l) * gr).toFixed(1)},${(y + ((y - my) / l) * gr).toFixed(1)}`; }).join(' ');
      /* mask, not clipPath: clips are antialiased per shape and leave an ink hairline */ defs.push(`<mask id="p${i}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="720" height="720"><polygon points="${big}" fill="#fff"/></mask>`); const part = `<g class="${c.cls}"${st(c)}><g mask="url(#p${i})">${fig}</g></g>`; if (c.under) a += part; else b += part; });
    defs.push(`<mask id="m" maskUnits="userSpaceOnUse" x="-40" y="-40" width="720" height="720"><rect x="-40" y="-40" width="720" height="720" fill="#fff"/>${cuts.map((c) => `<polygon points="${c.poly}" fill="#000"/>`).join('')}</mask>`);
    fig = a + `<g mask="url(#m)">${fig}</g>` + b + (f.over || '');
  }
  { const w = f.whole || 'breath'; used.add(w); fig = `<g class="${w}">${fig}${marks}</g>`; }
  // tight viewBox so the figure can stand on the edge of a tile
  const bx = L.reduce((o, s) => [Math.min(o[0], s.box[0]), Math.min(o[1], s.box[1]), Math.max(o[2], s.box[2]), Math.max(o[3], s.box[3])], [999, 999, 0, 0]);
  const pad = f.whole ? 16 : 8; const vb = [bx[0] - pad, bx[1] - pad, bx[2] - bx[0] + 2 * pad, bx[3] - bx[1] + (f.whole ? 2 : 1) * pad].map((v) => Math.round(v));
  boxes[name] = [vb[2], vb[3]];
  const css = [...used].map((u) => { if (!CSS[u]) throw new Error('no css ' + u); return CSS[u].join(''); }).join('') + '@media(prefers-reduced-motion:reduce){*{animation:none!important}}';
  const body = (halo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}"><style>${css}</style>${defs.length ? `<defs>${defs.join('')}</defs>` : ''}${halo}${lines}${fig}</svg>`;
  const svg = body('').replace(/(\d\.\d*?[1-9])0+(?=[^\d])/g, '$1');
  fs.writeFileSync(new URL(`${name}.svg`, OUT), svg); total += svg.length;
}
fs.writeFileSync(new URL('../../src/lib/mascot-sizes.json', import.meta.url), JSON.stringify(boxes));
console.log(names().length, 'files', (total / 1024).toFixed(0) + ' KB');
