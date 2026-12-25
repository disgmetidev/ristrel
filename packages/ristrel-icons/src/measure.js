// Measures of a drawing, from its geometry: ink on a pixel grid, limits, balance and the space between lines.
import { sample } from './shapes.js';

// Lines closer than this meet.
const TOUCH = 0.35;

const distance = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
};

/** Ink of each pixel, 0 to 1, at a size in pixels. Sixteen points a pixel. */
export function raster(shapes, size, stroke) {
  const scale = 24 / size, fine = 4, grid = new Uint8Array((size * fine) ** 2), half = stroke / 2;
  for (const shape of shapes) {
    const points = sample(shape, 0.3);
    for (let i = 0; i < points.length - 1; i++) {
      const [a, b] = [points[i], points[i + 1]];
      const to = (v) => Math.floor(v / scale * fine);
      const [x0, x1] = [to(Math.min(a[0], b[0]) - half), to(Math.max(a[0], b[0]) + half)], [y0, y1] = [to(Math.min(a[1], b[1]) - half), to(Math.max(a[1], b[1]) + half)];
      for (let y = Math.max(0, y0); y <= Math.min(size * fine - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(size * fine - 1, x1); x++) {
        if (distance([(x + 0.5) / fine * scale, (y + 0.5) / fine * scale], a, b) <= half) grid[y * size * fine + x] = 1;
      }
    }
  }
  const out = new Float32Array(size * size);
  for (let y = 0; y < size * fine; y++) for (let x = 0; x < size * fine; x++) if (grid[y * size * fine + x]) out[Math.floor(y / fine) * size + Math.floor(x / fine)] += 1 / (fine * fine);
  return out;
}

/** Left, top, right and bottom of the center lines. */
export function box(shapes) {
  const all = shapes.flatMap((s) => sample(s, 0.1));
  return [Math.min(...all.map((p) => p[0])), Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[0])), Math.max(...all.map((p) => p[1]))];
}

/** Center of the ink and the share of the 24 by 24 box that it covers. */
export function balance(shapes, stroke) {
  const ink = raster(shapes, 48, stroke);
  let sum = 0, sx = 0, sy = 0;
  ink.forEach((v, i) => { sum += v; sx += v * (i % 48 + 0.5); sy += v * (Math.floor(i / 48) + 0.5); });
  return { x: sx / sum / 2, y: sy / sum / 2, ink: sum / ink.length };
}

/** The smallest distance between the center lines of two parts of a drawing. Shapes that touch are one part. */
export function clearance(shapes) {
  const lines = shapes.map((s) => sample(s, 0.2)), part = shapes.map((_, i) => i), apart = [];
  const gap = (one, two) => {
    let d = Infinity;
    for (const [a, b] of [[one, two], [two, one]]) for (const p of a) for (let k = 0; k < b.length - 1; k++) d = Math.min(d, distance(p, b[k], b[k + 1]));
    return d;
  };
  for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
    const d = gap(lines[i], lines[j]);
    if (d > TOUCH) apart.push([d, i, j]);
    else { const [from, to] = [part[j], part[i]]; part.forEach((v, k) => { if (v === from) part[k] = to; }); }
  }
  return Math.min(Infinity, ...apart.filter(([, i, j]) => part[i] !== part[j]).map(([d]) => d));
}

/** How alike two rasters are: 1 for the same ink, 0 for none in common. */
export function similarity(a, b) {
  let both = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) { both += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i]; }
  return both / Math.sqrt(aa * bb);
}
