// Solid variants. The silhouette is the outline icon with its line: the shape grown by half a line. A mark inside, such as
// the tick of success, is a hole as wide as the line. The result is one path with a fill and no stroke.
import { draw, fromFlags, part, pointAt, sample } from './shapes.js';

export const LINE = 1.5;
const close = (a, b, by = 1e-3) => Math.hypot(a[0] - b[0], a[1] - b[1]) < by;
const start = (s) => pointAt(s, 0), end = (s) => pointAt(s, 1);

const reversed = (s) => {
  if (s.type === 'L') return { ...s, a: s.b, b: s.a };
  if (s.type === 'C') return { type: 'C', a: s.b, p: s.q, q: s.p, b: s.a };
  return { ...s, from: s.from + s.sweep, sweep: -s.sweep };
};
const backwards = (segments) => segments.map(reversed).reverse();

function area(segments) {
  const points = sample({ segments });
  return points.reduce((sum, p, i) => { const q = points[(i + 1) % points.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
}
const clockwise = (segments, yes = true) => ((area(segments) > 0) === yes ? segments : backwards(segments));

const direction = (s, t) => { const [a, b] = [pointAt(s, Math.max(0, t - 1e-4)), pointAt(s, Math.min(1, t + 1e-4))]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
// The left side of the direction of travel: outside, for a clockwise shape.
const shift = (p, [x, y], h) => [p[0] + y * h, p[1] - x * h];

function moved(s, h) {
  if (s.type === 'A') return { ...s, r: s.r + (s.sweep > 0 ? h : -h) };
  const [u, v] = [direction(s, 0), direction(s, 1)];
  if (s.type === 'L') return { type: 'L', a: shift(s.a, u, h), b: shift(s.b, v, h) };
  const m = direction(s, 0.5), n = [(u[0] + m[0]) / 2, (u[1] + m[1]) / 2], k = [(v[0] + m[0]) / 2, (v[1] + m[1]) / 2];
  return { type: 'C', a: shift(s.a, u, h), p: shift(s.p, n, h), q: shift(s.q, k, h), b: shift(s.b, v, h) };
}

// Where two neighbors cross after they were moved, as t on each.
function crossing(one, two) {
  const n = 200;
  let best = [Infinity, 1, 0];
  const b = Array.from({ length: n + 1 }, (_, i) => pointAt(two, i / n));
  for (let i = 0; i <= n; i++) { const p = pointAt(one, i / n); b.forEach((q, j) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, i / n, j / n]; }); }
  let [, t, u] = best, step = 1 / n;
  for (let k = 0; k < 40; k++) {
    for (const [dt, du] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const [tt, uu] = [t + dt * step, u + du * step].map((v) => Math.max(0, Math.min(1, v)));
      const [p, q] = [pointAt(one, tt), pointAt(two, uu)], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d < best[0]) { best = [d, tt, uu]; }
    }
    if (best[1] === t && best[2] === u) step /= 2;
    [, t, u] = best;
  }
  return best;
}

/** The segments moved to their left by h. Outer corners are round, inner ones are trimmed. */
function offset(segments, closed, h) {
  const list = segments.map((s) => moved(s, h)).map((s, i) => ({ s, source: segments[i], join: null }));
  const last = closed ? list.length : list.length - 1;
  for (let i = 0; i < last; i++) {
    const [one, two] = [list[i], list[(i + 1) % list.length]];
    if (close(end(one.s), start(two.s))) continue;
    const [u, v] = [direction(one.source, 1), direction(two.source, 0)];
    if (u[0] * v[1] - u[1] * v[0] > 0) one.join = fromFlags(end(one.s), start(two.s), h, 0, 1);
    else {
      const [, t, k] = crossing(one.s, two.s);
      one.s = part(one.s, 0, t);
      two.s = part(two.s, k, 1);
    }
  }
  return list.flatMap(({ s, join }) => (join ? [s, join] : [s]));
}

/** The outline of an open line of width 2h, with round ends. */
function band(segments, h) {
  const [there, back] = [offset(segments, false, h), offset(backwards(segments), false, h)];
  return [...there, fromFlags(end(there.at(-1)), start(back[0]), h, 1, 1), ...back, fromFlags(end(back.at(-1)), start(there[0]), h, 1, 1)];
}

export function solid(silhouette, marks, find) {
  const h = LINE / 2, out = [];
  for (const shape of draw(silhouette, find)) out.push({ closed: true, segments: shape.closed ? offset(clockwise(shape.segments), true, h) : clockwise(band(shape.segments, h)) });
  for (const mark of marks ? draw(marks, find) : []) {
    const hole = mark.dot ? offset(clockwise(mark.segments), true, h) : mark.closed ? mark.segments : band(mark.segments, h);
    out.push({ closed: true, segments: clockwise(hole, false) });
  }
  return out;
}
