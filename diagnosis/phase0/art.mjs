// Art drawn by code for the diagnosis pages. No photographs, no third-party images: shapes and gradients only.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const svg = (w, h, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`;
const grad = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

export function draw(dir) {
  mkdirSync(dir, { recursive: true });
  const out = (name, text) => writeFileSync(join(dir, name), text);

  // Fashion: a warm studio wall with a coat shape and a round hat.
  out('hero-coat.svg', svg(1200, 900,
    `<rect width="1200" height="900" fill="url(#w)"/><circle cx="820" cy="470" r="330" fill="#e9d6c2"/><path d="M640 330 L780 270 L920 330 L1010 760 L900 790 L880 520 L840 880 L700 880 L660 520 L640 790 L530 760 Z" fill="#3c4a3f"/><path d="M780 270 L820 360 L860 270 Z" fill="#e9d6c2"/><circle cx="820" cy="215" r="58" fill="#c79a7c"/><path d="M730 200 Q820 120 910 200 Q820 170 730 200 Z" fill="#7b2d26"/><rect x="0" y="860" width="1200" height="40" fill="#cfb9a1"/>`,
    grad('w', '#f3e8dc', '#dcc7b2')));

  const cats = [['cat-coats', '#9aa89a', '#3c4a3f'], ['cat-knits', '#d9a58f', '#7b2d26'], ['cat-small', '#b9c4d6', '#2f3f5c']];
  for (const [name, bg, fg] of cats) out(`${name}.svg`, svg(800, 600,
    `<rect width="800" height="600" fill="${bg}"/><circle cx="560" cy="250" r="190" fill="${fg}" opacity=".18"/><path d="M250 180 L360 140 L470 180 L540 520 L450 540 L430 340 L410 560 L310 560 L290 340 L270 540 L180 520 Z" fill="${fg}"/>`));

  const tiles = [['tile-1', '#e6dccf', '#3c4a3f', 'coat'], ['tile-2', '#d9c1bb', '#7b2d26', 'knit'], ['tile-3', '#cfd6df', '#2f3f5c', 'scarf'], ['tile-4', '#e5e0c8', '#6b6a2f', 'hat']];
  for (const [name, bg, fg, kind] of tiles) {
    const shape = { coat: '<path d="M170 150 L300 110 L430 150 L500 560 L400 585 L380 330 L360 640 L240 640 L220 330 L200 585 L100 560 Z"/>', knit: '<path d="M180 160 L420 160 L520 330 L430 370 L400 300 L400 620 L200 620 L200 300 L170 370 L80 330 Z"/>', scarf: '<path d="M240 120 H360 V520 L300 600 L240 520 Z"/><path d="M160 130 H440 V200 H160 Z"/>', hat: '<ellipse cx="300" cy="470" rx="250" ry="50"/><path d="M170 470 Q180 250 300 250 Q420 250 430 470 Z"/>' }[kind];
    out(`${name}.svg`, svg(600, 750, `<rect width="600" height="750" fill="${bg}"/><g fill="${fg}">${shape}</g>`));
  }

  // Travel: a sky, layered hills and three balloons.
  const balloon = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="90" ry="110" fill="${a}"/><path d="M-90 0 Q-40 -110 0 -110 Q-30 0 0 110 Q-90 80 -90 0 Z" fill="${b}"/><rect x="-22" y="150" width="44" height="30" fill="#5b3a29"/><path d="M-50 90 L-22 150 M50 90 L22 150" stroke="#5b3a29" stroke-width="4" fill="none"/></g>`;
  out('hero-sky.svg', svg(1600, 900,
    `<rect width="1600" height="900" fill="url(#s)"/><circle cx="1180" cy="250" r="90" fill="#fbe7b0" opacity=".9"/>${balloon(380, 330, 1.6, '#d1493f', '#f2b134')}${balloon(1000, 420, 1.1, '#2f6f8f', '#e9f1f4')}${balloon(1330, 560, 0.8, '#7a4b9a', '#f2b134')}<path d="M0 760 Q300 650 620 740 T1240 720 T1600 700 V900 H0 Z" fill="#315c4a"/><path d="M0 830 Q400 760 800 830 T1600 800 V900 H0 Z" fill="#1f3d31"/>`,
    grad('s', '#4f9bb5', '#cfe6ec')));
  const dests = [['dest-bay', '#4f9bb5', '#cfe6ec', '#c79a5a'], ['dest-cliff', '#6b8aa8', '#e5d9c8', '#5a6b5a'], ['dest-tower', '#c9a15a', '#f1e3bd', '#2f3f5c']];
  for (const [name, a, b, c] of dests) out(`${name}.svg`, svg(800, 1000, `<rect width="800" height="1000" fill="url(#g)"/><path d="M0 760 Q200 600 420 700 T800 640 V1000 H0 Z" fill="${c}"/><rect x="520" y="300" width="60" height="360" fill="${c}"/><circle cx="200" cy="220" r="70" fill="#fff" opacity=".55"/>`, grad('g', a, b)));
  const offers = [['offer-1', '#2f6f8f'], ['offer-2', '#c9863a']];
  for (const [name, c] of offers) out(`${name}.svg`, svg(400, 300, `<rect width="400" height="300" fill="${c}"/><path d="M0 220 Q100 140 200 200 T400 170 V300 H0 Z" fill="#fff" opacity=".35"/><circle cx="300" cy="90" r="40" fill="#fff" opacity=".6"/>`));

  // Tech: a dark field of rings and a grid, to sit behind a headline.
  const lines = Array.from({ length: 17 }, (_, i) => `<path d="M${i * 100} 0 V900" stroke="#fff" stroke-opacity=".05"/>`).join('') + Array.from({ length: 10 }, (_, i) => `<path d="M0 ${i * 100} H1600" stroke="#fff" stroke-opacity=".05"/>`).join('');
  out('tech-field.svg', svg(1600, 900, `<rect width="1600" height="900" fill="url(#t)"/>${lines}<circle cx="800" cy="900" r="620" fill="none" stroke="#7fd4da" stroke-opacity=".25" stroke-width="2"/><circle cx="800" cy="900" r="460" fill="none" stroke="#7fd4da" stroke-opacity=".35" stroke-width="2"/><circle cx="800" cy="900" r="300" fill="none" stroke="#7fd4da" stroke-opacity=".5" stroke-width="2"/>`, grad('t', '#14171c', '#0a0b0e')));
  out('tech-wave.svg', svg(800, 600, `<rect width="800" height="600" fill="url(#t)"/><path d="M0 420 Q100 300 200 400 T400 380 T600 360 T800 340" fill="none" stroke="#7fd4da" stroke-width="3"/><path d="M0 470 Q100 360 200 450 T400 430 T600 410 T800 390" fill="none" stroke="#7fd4da" stroke-opacity=".5" stroke-width="3"/>`, grad('t', '#23262c', '#101216')));
}
