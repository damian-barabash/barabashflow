// Splits a single-path potrace drawing into its closed contours (absolute, in
// 640×640 user space) and works out how they nest: even depth = ink, odd = hole.
import fs from 'node:fs';
export const SRC = new URL('./src/', import.meta.url);
export const names = () => fs.readdirSync(SRC).filter((f) => f.endsWith('.svg')).sort().map((f) => f.slice(0, -4));
export function parse(name) {
  const raw = fs.readFileSync(new URL(`${name}.svg`, SRC), 'utf8');
  const tf = raw.match(/transform="([^"]+)"/)[1];
  const k = +tf.match(/scale\(([\d.]+) -/)[1];
  const tr = [...tf.matchAll(/translate\(([-\d.]+)[ ,]([-\d.]+)\)/g)].map((m) => [+m[1], +m[2]]);
  // translate(a) scale(k,-k) translate(b) scale(.1)
  const X = (x) => tr[0][0] + k * (x * 0.1 + tr[1][0]), Y = (y) => tr[0][1] - k * (y * 0.1 + tr[1][1]);
  const d = raw.match(/ d="([^"]+)"/)[1];
  const tok = d.match(/[a-zA-Z]|-?\d*\.?\d+/g);
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, cur = null; const subs = [];
  const n = () => +tok[i++];
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase(); const c = cmd.toLowerCase(); const ox = rel ? x : 0, oy = rel ? y : 0;
    if (c === 'm') { x = ox + n(); y = oy + n(); sx = x; sy = y; cur = { segs: [], start: [X(x), Y(y)] }; subs.push(cur); cmd = rel ? 'l' : 'L'; }
    else if (c === 'l') { x = ox + n(); y = oy + n(); cur.segs.push([X(x), Y(y)]); }
    else if (c === 'h') { x = ox + n(); cur.segs.push([X(x), Y(y)]); }
    else if (c === 'v') { y = oy + n(); cur.segs.push([X(x), Y(y)]); }
    else if (c === 'c') { const p = [n(), n(), n(), n(), n(), n()]; cur.segs.push([X(ox + p[0]), Y(oy + p[1]), X(ox + p[2]), Y(oy + p[3]), X(ox + p[4]), Y(oy + p[5])]); x = ox + p[4]; y = oy + p[5]; }
    else if (c === 'z') { x = sx; y = sy; if (i < tok.length && !/[mM]/.test(tok[i])) { cur = { segs: [], start: [X(x), Y(y)] }; subs.push(cur); } }
    else throw new Error(name + ' cmd ' + cmd);
  }
  const f = (v) => +v.toFixed(1);
  subs.forEach((s) => {
    const pts = [s.start]; let [px, py] = s.start;
    for (const g of s.segs) {
      if (g.length === 2) pts.push(g); else for (let t = 1; t <= 6; t++) { const u = t / 6, v = 1 - u; pts.push([v ** 3 * px + 3 * v * v * u * g[0] + 3 * v * u * u * g[2] + u ** 3 * g[4], v ** 3 * py + 3 * v * v * u * g[1] + 3 * v * u * u * g[3] + u ** 3 * g[5]]); }
      [px, py] = g.slice(-2);
    }
    s.pts = pts; let a = 0; for (let j = 0; j < pts.length; j++) { const p = pts[j], q = pts[(j + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } s.area = Math.abs(a / 2);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); s.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    let [cx, cy] = s.start; const F = (a2, b) => `${f(a2)} ${f(b)}`;
    s.d = `M${F(...s.start)}` + s.segs.map((g) => { if (g.length === 2) return `L${F(...g)}`; return `C${F(g[0], g[1])} ${F(g[2], g[3])} ${F(g[4], g[5])}`; }).join('') + 'Z';
  });
  const list = subs.filter((s) => s.area > 0.5).sort((a, b) => b.area - a.area);
  const inside = (p, poly) => { let r = false; for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) { const [xi, yi] = poly[a], [xj, yj] = poly[b]; if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) r = !r; } return r; };
  list.forEach((s, id) => { s.id = id; s.parent = -1; for (let j = id - 1; j >= 0; j--) { const o = list[j]; const hits = [0, 0.25, 0.5, 0.75].filter((q) => inside(s.pts[Math.floor(q * s.pts.length)], o.pts)).length; if (hits >= 3) { s.parent = j; break; } } s.depth = s.parent < 0 ? 0 : list[s.parent].depth + 1; });
  return list;
}
