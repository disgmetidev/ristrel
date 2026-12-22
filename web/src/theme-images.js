// The pictures of the themes page. Each one is drawn here, from numbers and a seeded generator, and written inline into the
// page as a data URI: no file is fetched and none is a photograph. ASSETS.md lists them with the technique and the seed.

// A small seeded generator (mulberry32): the same seed always draws the same picture.
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const n = (value) => +value.toFixed(1);
const svg = (width, height, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;

// Three studio cases: flat shapes in black, white, magenta and yellow.
function orbit() {
  const r = random(41);
  const rings = Array.from({ length: 9 }, (_, i) => `<circle cx="${n(300 + i * 6)}" cy="${n(250 - i * 4)}" r="${n(40 + i * 26)}" fill="none" stroke="${i % 3 === 0 ? '#ff2bd1' : '#ffffff'}" stroke-width="${i % 3 === 0 ? 10 : 3}"/>`).join('');
  const dots = Array.from({ length: 14 }, () => `<circle cx="${n(r() * 600)}" cy="${n(r() * 500)}" r="${n(3 + r() * 8)}" fill="#ffe500"/>`).join('');
  return svg(600, 500, `<rect width="600" height="500" fill="#0b0b0b"/>${rings}${dots}`);
}
function stripe() {
  const r = random(7);
  const bars = Array.from({ length: 12 }, (_, i) => `<rect x="${i * 50}" y="0" width="${n(18 + r() * 28)}" height="500" fill="${i % 4 === 1 ? '#ff2bd1' : '#0b0b0b'}"/>`).join('');
  return svg(600, 500, `<rect width="600" height="500" fill="#ffffff"/>${bars}<circle cx="430" cy="170" r="120" fill="#ffe500"/><rect x="60" y="300" width="300" height="120" fill="#0b0b0b"/>`);
}
function grid() {
  const r = random(19);
  const cells = Array.from({ length: 36 }, (_, i) => {
    const x = (i % 6) * 100;
    const y = Math.floor(i / 6) * 83;
    const pick = r();
    const fill = pick < 0.2 ? '#ff2bd1' : pick < 0.4 ? '#ffe500' : pick < 0.7 ? '#ffffff' : '#0b0b0b';
    return pick < 0.5 ? `<rect x="${x}" y="${y}" width="100" height="83" fill="${fill}"/>` : `<circle cx="${x + 50}" cy="${n(y + 41.5)}" r="${n(14 + r() * 28)}" fill="${fill}"/>`;
  }).join('');
  return svg(600, 500, `<rect width="600" height="500" fill="#2a2a2a"/>${cells}`);
}

// A topographic map for the article: closed contour lines, each one a wobble of the one before.
function contours() {
  const r = random(23);
  const paths = Array.from({ length: 12 }, (_, i) => {
    const radius = 20 + i * 24;
    const points = Array.from({ length: 24 }, (_, k) => {
      const angle = (k / 24) * Math.PI * 2;
      const wobble = radius * (1 + 0.16 * Math.sin(angle * 3 + i * 0.4) + 0.07 * (r() - 0.5));
      return [n(480 + Math.cos(angle) * wobble * 1.5), n(180 + Math.sin(angle) * wobble * 0.8)];
    });
    return `<path d="M${points.map((p) => p.join(' ')).join('L')}Z" fill="${i % 4 === 0 ? '#d6dfcf' : 'none'}" stroke="#4b6a55" stroke-width="${i % 4 === 0 ? 2 : 1}"/>`;
  }).join('');
  return svg(960, 360, `<rect width="960" height="360" fill="#eee8d8"/>${paths}`);
}

// A glazed bowl: two ellipses, a gradient for the light, a blurred shadow and turbulence for the glaze.
function bowl() {
  return svg(600, 600, `<defs><filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.09" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.3  0 0 0 0 0.12  0 0 0 0.55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter><filter id="b"><feGaussianBlur stdDeviation="14"/></filter><linearGradient id="l" x1="0" x2="1"><stop offset="0" stop-color="#e9c48f"/><stop offset="0.55" stop-color="#c58a4d"/><stop offset="1" stop-color="#7d4a22"/></linearGradient></defs><rect width="600" height="600" fill="#e8d9bd"/><ellipse cx="310" cy="470" rx="230" ry="38" fill="#3a2a16" opacity="0.5" filter="url(#b)"/><path d="M80 250 Q90 470 300 480 Q510 470 520 250Z" fill="url(#l)"/><path d="M80 250 Q90 470 300 480 Q510 470 520 250Z" fill="#fff" filter="url(#g)"/><ellipse cx="300" cy="250" rx="220" ry="62" fill="#e9c48f"/><ellipse cx="300" cy="256" rx="196" ry="50" fill="#6b3b18"/><ellipse cx="270" cy="242" rx="90" ry="14" fill="#a8662f" opacity="0.7"/>`);
}

// Confetti for the event: rectangles, circles and triangles on violet, thrown from the generator.
function confetti() {
  const r = random(88);
  const colors = ['#ffd23f', '#ff5fa2', '#3bd6c6', '#ffffff', '#7a3cff'];
  const pieces = Array.from({ length: 70 }, () => {
    const x = n(r() * 960);
    const y = n(r() * 360);
    const fill = colors[Math.floor(r() * colors.length)];
    const kind = r();
    const turn = Math.floor(r() * 180);
    if (kind < 0.35) return `<rect x="${x}" y="${y}" width="${n(10 + r() * 22)}" height="${n(6 + r() * 10)}" rx="3" fill="${fill}" transform="rotate(${turn} ${x} ${y})"/>`;
    if (kind < 0.7) return `<circle cx="${x}" cy="${y}" r="${n(5 + r() * 12)}" fill="${fill}"/>`;
    return `<path d="M${x} ${y}l${n(10 + r() * 14)} ${n(18 + r() * 8)}h${-n(20 + r() * 10)}z" fill="${fill}" transform="rotate(${turn} ${x} ${y})"/>`;
  }).join('');
  return svg(960, 360, `<defs><linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b1d8f"/><stop offset="1" stop-color="#b33fd1"/></linearGradient></defs><rect width="960" height="360" fill="url(#v)"/>${pieces}`);
}

// Name, what the picture shows for the alt text, how it is made (listed in ASSETS.md), the drawing.
export const IMAGES = {
  'agency-orbit': { alt: 'Concentric rings in magenta and white on black, with yellow dots', technique: 'concentric circles, seeded dots', seed: 41, draw: orbit },
  'agency-stripe': { alt: 'Black and magenta vertical bars with a yellow disc and a black block', technique: 'bars of random width, one disc, one block', seed: 7, draw: stripe },
  'agency-grid': { alt: 'A grid of black, white, yellow and magenta squares and dots', technique: 'a 6 by 6 grid, each cell a square or a dot', seed: 19, draw: grid },
  'article-contours': { alt: 'Contour lines of a hill on warm paper', technique: 'closed paths, each a wobble of a sine and a seeded offset', seed: 23, draw: contours },
  'craft-bowl': { alt: 'A glazed clay bowl on a pale table', technique: 'ellipses, a linear gradient, blur and feTurbulence for the glaze', seed: 12, draw: bowl },
  'event-confetti': { alt: 'Confetti in yellow, pink, teal and white on violet', technique: 'seeded rectangles, circles and triangles on a gradient', seed: 88, draw: confetti },
};
export const NAMES = Object.keys(IMAGES);

export const imageUri = (name) => `data:image/svg+xml,${encodeURIComponent(IMAGES[name].draw())}`;
// An img tag: the name goes in data-asset so ASSETS.md can be checked against what the page uses.
export const picture = (name, attributes = '') => `<img data-asset="${name}" src="${imageUri(name)}" alt="${IMAGES[name].alt.replace(/"/g, '&quot;')}" ${attributes} loading="lazy">`;
