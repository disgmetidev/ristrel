// The drawing language of the icons. A drawing is a list of pieces separated by ";":
//
//   l 4,6 20,6 20,9        lines through the points
//   p 4,4 20,4,3 20,20 z   the same with rounded corners: 1.5, or the third number of a point; z closes it
//   r 3 5 18 14 3          rectangle: x, y, width, height, corner radius (3 when it is left out)
//   o 12 12 9              circle: center and radius
//   e 12 6 8 3             ellipse: center and the two radii
//   . 12 16                dot
//   M5 4H9A3 3 0 0 1 ...   path data, absolute, with M L H V A C Z
//   star 12 12 9 4 5 1     star: center, outer and inner radius, points, corner radius
//   gear 12 12 6.5 9 8     gear: center, inner and outer radius, teeth
//   seal 12 12 9 8         badge with a wavy edge: center, radius, waves
//   *4 l 12,3 12,6         the piece four times around the center
//   =file                  the pieces of another icon; =file~x mirrors them left to right, =file~y top to bottom, =file~45 turns them
//   /                      a line across the icon, with what was drawn before it cut on one side
//
// A shape is { closed, segments }. A segment is a line, an arc of a circle or a cubic curve.

const TAU = Math.PI * 2;
export const DOT = 0.5;
const near = (a, b) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;
const line = (a, b) => ({ type: 'L', a, b });
const arc = (c, r, from, sweep) => ({ type: 'A', c, r, from, sweep });
const on = (c, r, angle) => [c[0] + r * Math.cos(angle), c[1] + r * Math.sin(angle)];

/** Point of a segment at t, from 0 to 1. */
export function pointAt(s, t) {
  if (s.type === 'L') return [s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t];
  if (s.type === 'A') return on(s.c, s.r, s.from + s.sweep * t);
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * s.a[k] + 3 * u * u * t * s.p[k] + 3 * u * t * t * s.q[k] + t * t * t * s.b[k]);
}

export const lengthOf = (s) => {
  if (s.type === 'L') return Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
  if (s.type === 'A') return s.r * Math.abs(s.sweep);
  let total = 0;
  for (let i = 0, last = s.a; i < 16; i++) { const next = pointAt(s, (i + 1) / 16); total += Math.hypot(next[0] - last[0], next[1] - last[1]); last = next; }
  return total;
};

/** Points along a shape, not further apart than step. */
export function sample(shape, step = 0.25) {
  const out = [];
  for (const s of shape.segments) {
    const n = Math.max(1, Math.ceil(lengthOf(s) / step));
    for (let i = out.length ? 1 : 0; i <= n; i++) out.push(pointAt(s, i / n));
  }
  return out;
}

// The arc of path data: end points, radius and flags to center and angles.
export function fromFlags(a, b, radius, large, sweep) {
  const dx = (a[0] - b[0]) / 2, dy = (a[1] - b[1]) / 2, half = Math.hypot(dx, dy);
  const r = Math.max(radius, half);
  const h = Math.sqrt(Math.max(0, r * r - half * half)) / half * (large === sweep ? -1 : 1);
  const c = [(a[0] + b[0]) / 2 + h * dy, (a[1] + b[1]) / 2 - h * dx];
  const from = Math.atan2(a[1] - c[1], a[0] - c[0]);
  let turn = Math.atan2(b[1] - c[1], b[0] - c[0]) - from;
  if (sweep && turn < 0) turn += TAU;
  if (!sweep && turn > 0) turn -= TAU;
  return arc(c, r, from, turn);
}

/** Reads path data into shapes: M L H V A C Z, absolute or relative. */
export function readPath(d) {
  const tokens = d.match(/[MLHVACZ]|-?(?:\d+\.?\d*|\.\d+)/gi) ?? [];
  const shapes = [];
  let at = [0, 0], start = at, shape = null, command = '', base = [0, 0], relative = false;
  for (let i = 0; i < tokens.length;) {
    if (/[A-Z]/i.test(tokens[i])) { command = tokens[i].toUpperCase(); relative = command !== tokens[i++]; }
    base = relative ? at : [0, 0];
    const numbers = (n) => tokens.slice(i, i += n).map(Number);
    const take = (n) => numbers(n).map((v, k) => v + base[k % 2]);
    if (command === 'Z') {
      if (!near(at, start)) shape.segments.push(line(at, start));
      shape.closed = true;
      at = start;
      command = '';
      continue;
    }
    if (command === 'M') { at = start = take(2); shape = { closed: false, segments: [] }; shapes.push(shape); command = 'L'; continue; }
    const from = at;
    if (command === 'L') at = take(2);
    else if (command === 'H') at = [take(1)[0], from[1]];
    else if (command === 'V') at = [from[0], numbers(1)[0] + base[1]];
    else if (command === 'A') {
      const [rx, , , large, sweep] = numbers(5);
      at = take(2);
      shape.segments.push(fromFlags(from, at, rx, large, sweep));
      continue;
    } else if (command === 'C') {
      const [a, b, c, e, x, y] = take(6);
      at = [x, y];
      shape.segments.push({ type: 'C', a: from, p: [a, b], q: [c, e], b: at });
      continue;
    } else throw new Error(`path data: ${tokens[i] ?? command}`);
    if (!near(from, at)) shape.segments.push(line(from, at));
  }
  return shapes;
}

// Lines through points. A corner with a radius becomes an arc that touches both sides.
function rounded(points, closed) {
  const n = points.length, segments = [];
  const corner = points.map((p, i) => {
    const r = p[2] ?? 0;
    if (!r || (!closed && (i === 0 || i === n - 1))) return { in: p, out: p };
    const [before, after] = [points[(i - 1 + n) % n], points[(i + 1) % n]];
    const unit = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
    const [u, v] = [unit(before), unit(after)];
    const angle = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])));
    if (angle > Math.PI - 1e-3) return { in: p, out: p };
    const cut = r / Math.tan(angle / 2);
    const a = [p[0] + u[0] * cut, p[1] + u[1] * cut], b = [p[0] + v[0] * cut, p[1] + v[1] * cut];
    const clockwise = u[0] * v[1] - u[1] * v[0] < 0 ? 1 : 0;
    return { in: a, out: b, arc: fromFlags(a, b, r, 0, clockwise) };
  });
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const to = corner[(i + 1) % n];
    if (!near(corner[i].out, to.in)) segments.push(line(corner[i].out, to.in));
    if (to.arc && (closed || i < n - 2)) segments.push(to.arc);
  }
  return { closed, segments };
}

const circle = (x, y, r) => ({ closed: true, segments: [arc([x, y], r, 0, TAU / 2), arc([x, y], r, TAU / 2, TAU / 2)] });

function ellipse(x, y, rx, ry) {
  const k = 0.5523;
  const at = (a, b) => [x + a * rx, y + b * ry];
  const quarter = (a, p, q, b) => ({ type: 'C', a, p, q, b });
  return { closed: true, segments: [
    quarter(at(1, 0), at(1, k), at(k, 1), at(0, 1)), quarter(at(0, 1), at(-k, 1), at(-1, k), at(-1, 0)),
    quarter(at(-1, 0), at(-1, -k), at(-k, -1), at(0, -1)), quarter(at(0, -1), at(k, -1), at(1, -k), at(1, 0)),
  ] };
}

function star(x, y, outer, inner, points, radius) {
  const at = Array.from({ length: points * 2 }, (_, i) => [...on([x, y], i % 2 ? inner : outer, -Math.PI / 2 + i * Math.PI / points), i % 2 ? 0 : radius]);
  return rounded(at, true);
}

function gear(x, y, inner, outer, teeth) {
  const step = TAU / teeth, points = [];
  for (let i = 0; i < teeth; i++) {
    const middle = -Math.PI / 2 + i * step;
    for (const [r, part, round] of [[inner, -0.3, 0], [outer, -0.17, 1], [outer, 0.17, 1], [inner, 0.3, 0]]) points.push([...on([x, y], r, middle + part * step), round]);
  }
  return rounded(points, true);
}

function seal(x, y, r, waves) {
  const step = TAU / waves, base = r * 0.89, segments = [];
  for (let i = 0; i < waves; i++) {
    const a = on([x, y], base, (i - 0.5) * step - Math.PI / 2), b = on([x, y], base, (i + 0.5) * step - Math.PI / 2);
    const chord = Math.hypot(a[0] - b[0], a[1] - b[1]) / 2, rise = r - base * Math.cos(step / 2);
    segments.push(fromFlags(a, b, (chord * chord + rise * rise) / (2 * rise), 0, 1));
  }
  return { closed: true, segments };
}

const mapped = (shape, f, turn) => ({ closed: shape.closed, segments: shape.segments.map((s) => {
  if (s.type === 'L') return line(f(s.a), f(s.b));
  if (s.type === 'C') return { type: 'C', a: f(s.a), p: f(s.p), q: f(s.q), b: f(s.b) };
  return arc(f(s.c), s.r, turn(s.from), s.sweep * (turn(1) - turn(0)));
}) });
const rotate = (shape, angle) => {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return mapped(shape, ([x, y]) => [12 + (x - 12) * cos - (y - 12) * sin, 12 + (x - 12) * sin + (y - 12) * cos], (a) => a + angle);
};
const change = { x: (shape) => mapped(shape, ([x, y]) => [24 - x, y], (a) => Math.PI - a), y: (shape) => mapped(shape, ([x, y]) => [x, 24 - y], (a) => -a) };

// The part of a segment between two values of t.
export function part(s, t0, t1) {
  if (s.type === 'L') return line(pointAt(s, t0), pointAt(s, t1));
  if (s.type === 'A') return arc(s.c, s.r, s.from + s.sweep * t0, s.sweep * (t1 - t0));
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const split = (c, t) => {
    const ab = mix(c.a, c.p, t), bc = mix(c.p, c.q, t), cd = mix(c.q, c.b, t), abc = mix(ab, bc, t), bcd = mix(bc, cd, t), m = mix(abc, bcd, t);
    return [{ type: 'C', a: c.a, p: ab, q: abc, b: m }, { type: 'C', a: m, p: bcd, q: cd, b: c.b }];
  };
  const tail = t0 > 0 ? split(s, t0)[1] : s;
  return t1 < 1 ? split(tail, (t1 - t0) / (1 - t0))[0] : tail;
}

// Takes away what lies on the upper right side of the line from 4,4 to 20,20, closer to it than the gap.
const GAP = 3;
const inGap = ([x, y]) => { const d = (x - y) / Math.SQRT2; return d > 1e-6 && d < GAP - 1e-6; };
function slashed(shapes) {
  const out = [];
  for (const shape of shapes) {
    let run = null;
    const runs = [];
    for (const s of shape.segments) {
      const n = Math.max(8, Math.ceil(lengthOf(s) * 8));
      const edge = (lo, hi) => { const state = inGap(pointAt(s, lo)); for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (inGap(pointAt(s, mid)) === state) lo = mid; else hi = mid; } return (lo + hi) / 2; };
      const cuts = [0];
      for (let i = 0; i < n; i++) if (inGap(pointAt(s, i / n)) !== inGap(pointAt(s, (i + 1) / n))) cuts.push(edge(i / n, (i + 1) / n));
      cuts.push(1);
      for (let i = 0; i < cuts.length - 1; i++) {
        if (cuts[i + 1] - cuts[i] < 1e-6) continue;
        if (inGap(pointAt(s, (cuts[i] + cuts[i + 1]) / 2))) { run = null; continue; }
        if (!run) { run = []; runs.push(run); }
        run.push(part(s, cuts[i], cuts[i + 1]));
      }
    }
    if (shape.closed && runs.length > 1 && run && near(pointAt(runs.at(-1).at(-1), 1), pointAt(runs[0][0], 0))) runs[0].unshift(...runs.pop());
    const whole = shape.closed && runs.length === 1 && near(pointAt(runs[0].at(-1), 1), pointAt(runs[0][0], 0));
    // A crumb shorter than the line is wide reads as dirt.
    for (const segments of runs) if (whole || segments.reduce((sum, s) => sum + lengthOf(s), 0) > 1.5) out.push({ closed: whole, segments });
  }
  return [...out, { closed: false, segments: [line([4, 4], [20, 20])] }];
}

/** Turns a drawing into shapes. find(name) gives the drawing of another icon. */
export function draw(text, find = () => { throw new Error('no other icons'); }) {
  let shapes = [];
  for (const piece of text.split(';').map((p) => p.trim()).filter(Boolean)) {
    if (piece === '/') { shapes = slashed(shapes); continue; }
    if (piece[0] === '=') {
      const [name, ...changes] = piece.slice(1).split('~');
      let other = draw(find(name), find);
      for (const c of changes) other = other.map(change[c] ?? ((shape) => rotate(shape, Number(c) * Math.PI / 180)));
      shapes.push(...other);
      continue;
    }
    const repeat = piece.match(/^\*(\d+) (.*)$/);
    if (repeat) {
      const one = draw(repeat[2], find);
      for (let i = 0; i < Number(repeat[1]); i++) shapes.push(...one.map((shape) => rotate(shape, i * TAU / repeat[1])));
      continue;
    }
    if (piece[0] === 'M') { shapes.push(...readPath(piece)); continue; }
    const [kind, ...rest] = piece.split(/\s+/);
    const n = rest.map(Number);
    const points = (corner) => rest.filter((w) => w !== 'z').map((w) => { const [x, y, r = corner] = w.split(',').map(Number); return [x, y, r]; });
    if (kind === 'l') shapes.push(rounded(points(0), rest.at(-1) === 'z'));
    else if (kind === 'p') shapes.push(rounded(points(1.5), rest.at(-1) === 'z'));
    else if (kind === 'r') { const [x, y, w, h, r = 3] = n; shapes.push(rounded([[x, y, r], [x + w, y, r], [x + w, y + h, r], [x, y + h, r]], true)); }
    else if (kind === 'o') shapes.push(circle(...n));
    else if (kind === 'e') shapes.push(ellipse(...n));
    else if (kind === '.') shapes.push({ ...circle(n[0], n[1], DOT), dot: true });
    else if (kind === 'star') shapes.push(star(...n));
    else if (kind === 'gear') shapes.push(gear(...n));
    else if (kind === 'seal') shapes.push(seal(...n));
    else throw new Error(`unknown piece: ${piece}`);
  }
  return shapes;
}

const round = (v) => Math.round(v * 100) / 100;
const num = (v) => String(round(v)).replace(/^(-?)0\./, '$1.').replace(/^-0$/, '0');
const list = (values) => values.map(num).join(' ').replace(/ -/g, '-');

/** Writes shapes as path data. A curve is relative to the point before it, a line is whatever is shorter. */
export function write(shapes) {
  let at = [0, 0];
  const go = (p) => { at = [round(p[0]), round(p[1])]; };
  const from = (p) => [round(p[0]) - at[0], round(p[1]) - at[1]];
  const line = (letter, absolute, relative) => (list(relative).length < list(absolute).length ? letter.toLowerCase() + list(relative) : letter + list(absolute));
  return shapes.map(({ closed, segments }) => {
    const first = pointAt(segments[0], 0);
    let d = `M${list(first)}`;
    go(first);
    segments.forEach((s, i) => {
      const end = pointAt(s, 1), by = from(end);
      if (closed && i === segments.length - 1 && s.type === 'L') return;
      // Rounding moves the center of a half circle a lot. A radius that is a little short is stretched to fit by the browser.
      const r = Math.abs(Math.abs(s.sweep) - Math.PI) < 0.05 ? Math.floor(s.r * 100 - 1e-6) / 100 : s.r;
      if (s.type === 'A') d += `a${list([r, r, 0, Math.abs(s.sweep) > Math.PI + 1e-6 ? 1 : 0, s.sweep > 0 ? 1 : 0, ...by])}`;
      else if (s.type === 'C') d += `c${list([...from(s.p), ...from(s.q), ...by])}`;
      else if (!round(by[1])) d += line('H', [end[0]], [by[0]]);
      else if (!round(by[0])) d += line('V', [end[1]], [by[1]]);
      else d += line('L', end, by);
      go(end);
    });
    return closed ? `${d}z` : d;
  }).join('');
}
