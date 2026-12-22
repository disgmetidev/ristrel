// Writes docs/examples/blocks.html. Run: node scripts/blocks/page.mjs, then node scripts/blocks/doc.mjs.
// Every picture is an SVG drawn here, with its name and seed listed in ASSETS.md. None is a photograph.
import { writeFileSync } from 'node:fs';
const enc = (svg) => 'data:image/svg+xml,' + svg.replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/"/g, "'").replace(/\s+/g, ' ');
const svg = (w, h, body) => enc(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='xMidYMid slice'>${body}</svg>`);
const grain = (id, opacity, freq) => `<filter id='${id}' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#${id})' opacity='${opacity}' style='mix-blend-mode:overlay'/>`;
const woodFilter = (id, seed, lo, hi, freq = '0.005 0.2') => `<filter id='${id}' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='4' seed='${seed}'/><feColorMatrix values='1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1'/><feComponentTransfer><feFuncR type='table' tableValues='${lo[0]} ${hi[0]}'/><feFuncG type='table' tableValues='${lo[1]} ${hi[1]}'/><feFuncB type='table' tableValues='${lo[2]} ${hi[2]}'/></feComponentTransfer></filter>`;
const OAK = [[0.42, 0.26, 0.13], [0.82, 0.58, 0.32]], PINE = [[0.62, 0.45, 0.25], [0.93, 0.8, 0.55]], DARK = [[0.16, 0.1, 0.06], [0.42, 0.29, 0.18]];
const lin = (id, x1, y1, x2, y2, stops) => `<linearGradient id='${id}' x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}'>${stops.map(([o, c, a]) => `<stop offset='${o}' stop-color='${c}' stop-opacity='${a}'/>`).join('')}</linearGradient>`;
const rad = (id, cx, cy, r, color, a) => `<radialGradient id='${id}' cx='${cx}' cy='${cy}' r='${r}'><stop offset='0' stop-color='${color}' stop-opacity='${a}'/><stop offset='1' stop-color='${color}' stop-opacity='0'/></radialGradient><rect width='100%' height='100%' fill='url(#${id})'/>`;

// Hero: a mesh of three soft lights on a dark ground, a faint shaft of light and grain.
const hero = svg(1600, 900, `<rect width='1600' height='900' fill='#0a161b'/>${rad('a', 0.15, 0.85, 0.75, '#2aa5aa', 1)}${rad('b', 0.88, 0.12, 0.6, '#e3a04a', 0.9)}${rad('c', 0.55, 1, 0.55, '#6a4fb0', 0.75)}${lin('s', 0, 0, 1, 1, [[0, '#ffffff', 0.16], [1, '#ffffff', 0]])}<polygon points='980,0 1240,0 700,900 380,900' fill='url(#s)'/>${grain('g', 0.35, 0.7)}`);

// Four boards, each with its own grain, a bright edge and a shadow under it.
const planks = (seedBase, tint, bg) => {
  const rows = [90, 270, 450, 630].map((y, i) => `<rect x='40' y='${y + 12}' width='560' height='150' fill='#000' opacity='.35' filter='url(#blur)'/><g clip-path='url(#p${i})'><rect x='40' y='${y}' width='560' height='150' filter='url(#w${i})'/><rect x='40' y='${y}' width='560' height='150' fill='url(#sh)'/></g><rect x='40' y='${y}' width='560' height='3' fill='#fff' opacity='.28'/>`).join('');
  const defs = [0, 1, 2, 3].map((i) => `${woodFilter('w' + i, seedBase + i * 7, tint[0], tint[1])}<clipPath id='p${i}'><rect x='40' y='${90 + i * 180}' width='560' height='150'/></clipPath>`).join('');
  return svg(640, 800, `<defs>${defs}<filter id='blur'><feGaussianBlur stdDeviation='9'/></filter>${lin('sh', 0, 0, 0, 1, [[0, '#fff', 0.18], [0.5, '#000', 0], [1, '#000', 0.35]])}${lin('bg', 0, 0, 0, 1, bg.map((c, i) => [i, c, 1]))}</defs><rect width='640' height='800' fill='url(#bg)'/>${rows}${grain('gr', 0.18, 0.9)}`);
};

// End grain of three pine rounds: rings that wobble, a bark edge, a soft shadow.
const rounds = () => {
  const ring = (cx, cy) => Array.from({ length: 15 }, (_, i) => `<circle cx='${cx}' cy='${cy}' r='${10 + i * 9}' fill='none' stroke='#7a4f24' stroke-width='${i % 3 ? 1.5 : 2.5}' opacity='${i % 2 ? 0.22 : 0.4}'/>`).join('');
  const one = (cx, cy) => `<ellipse cx='${cx}' cy='${cy + 140}' rx='150' ry='26' fill='#000' opacity='.3' filter='url(#blur)'/><circle cx='${cx}' cy='${cy}' r='148' fill='url(#core)' transform='translate(${cx - cx} 0)'/><g filter='url(#wobble)'>${ring(cx, cy)}</g><circle cx='${cx}' cy='${cy}' r='146' fill='none' stroke='#4e3520' stroke-width='9'/><circle cx='${cx}' cy='${cy}' r='5' fill='#5a3a1c'/>`;
  return svg(640, 800, `<defs><filter id='blur'><feGaussianBlur stdDeviation='10'/></filter><filter id='wobble'><feTurbulence baseFrequency='.018' numOctaves='2' seed='4'/><feDisplacementMap in='SourceGraphic' scale='9'/></filter><radialGradient id='core' cx='.4' cy='.35' r='.8'><stop offset='0' stop-color='#f0d6a2'/><stop offset='1' stop-color='#c9975a'/></radialGradient>${lin('bg', 0, 0, 0, 1, [[0, '#dfe6e6', 1], [1, '#b7c3c4', 1]])}</defs><rect width='640' height='800' fill='url(#bg)'/>${one(200, 230)}${one(440, 380)}${one(230, 590)}${grain('gr', 0.2, 0.9)}`);
};

// Beams in front of a harbour haze, dark oak, lit from the left.
const beams = () => svg(640, 480, `<defs>${woodFilter('w0', 3, DARK[0], DARK[1], '0.004 0.16')}${woodFilter('w1', 9, DARK[0], DARK[1], '0.004 0.16')}${lin('bg', 0, 0, 0, 1, [[0, '#c9d4d6', 1], [1, '#8fa3a6', 1]])}${lin('light', 0, 0, 1, 0, [[0, '#fff', 0.3], [0.6, '#fff', 0], [1, '#000', 0.4]])}<filter id='blur'><feGaussianBlur stdDeviation='8'/></filter><clipPath id='b0'><rect x='-20' y='150' width='700' height='120'/></clipPath><clipPath id='b1'><rect x='-20' y='290' width='700' height='120'/></clipPath></defs><rect width='640' height='480' fill='url(#bg)'/><rect y='270' width='640' height='14' fill='#000' opacity='.35' filter='url(#blur)'/><g clip-path='url(#b0)'><rect x='-20' y='150' width='700' height='120' filter='url(#w0)'/><rect x='-20' y='150' width='700' height='120' fill='url(#light)'/></g><rect y='150' width='640' height='3' fill='#fff' opacity='.3'/><rect y='410' width='640' height='14' fill='#000' opacity='.35' filter='url(#blur)'/><g clip-path='url(#b1)'><rect x='-20' y='290' width='700' height='120' filter='url(#w1)'/><rect x='-20' y='290' width='700' height='120' fill='url(#light)'/></g><rect y='290' width='640' height='3' fill='#fff' opacity='.3'/>${grain('gr', 0.22, 0.9)}`);

// An isometric slab: three faces with different light, cut clean, on a pale ground with a soft shadow.
const slab = () => {
  const top = '110,330 400,215 560,285 270,405', left = '110,330 270,405 270,500 110,425', right = '270,405 560,285 560,380 270,500';
  const face = (pts, id, seed, tint, shade) => `<clipPath id='c${id}'><polygon points='${pts}'/></clipPath>${woodFilter('f' + id, seed, tint[0], tint[1], id === 'r' ? '0.2 0.01' : '0.006 0.2')}`;
  const draw = (pts, id, shade) => `<g clip-path='url(#c${id})'><rect width='640' height='800' filter='url(#f${id})'/><rect width='640' height='800' fill='#000' opacity='${shade}'/></g>`;
  return svg(640, 800, `<defs>${lin('bg', 0, 0, 0, 1, [[0, '#efe8d9', 1], [1, '#cfc5b0', 1]])}<filter id='blur'><feGaussianBlur stdDeviation='14'/></filter>${face(top, 't', 5, PINE)}${face(left, 'l', 6, OAK)}${face(right, 'r', 8, OAK)}${lin('tl', 0, 0, 1, 1, [[0, '#fff', 0.35], [1, '#fff', 0]])}</defs><rect width='640' height='800' fill='url(#bg)'/><polygon points='120,520 600,400 640,470 200,600' fill='#000' opacity='.35' filter='url(#blur)'/>${draw(left, 'l', 0.15)}${draw(right, 'r', 0.4)}${draw(top, 't', 0)}<polygon points='${top}' fill='url(#tl)'/><polyline points='110,330 400,215 560,285' fill='none' stroke='#fff' stroke-width='2' opacity='.5'/>${grain('gr', 0.18, 0.9)}`);
};

// Rounds: a list of [x, y, radius]; each gets rings that wobble, a bark edge and a shadow.
const roundsAt = (seed, pts, core, bark, bg) => {
  const one = ([cx, cy, r], i) => { const n = Math.floor(r / 9); const rings = Array.from({ length: n }, (_, k) => `<circle cx='${cx}' cy='${cy}' r='${6 + k * 9}' fill='none' stroke='${bark}' stroke-width='${k % 3 ? 1.4 : 2.4}' opacity='${k % 2 ? 0.2 : 0.38}'/>`).join('');
    return `<ellipse cx='${cx}' cy='${cy + r - 8}' rx='${r}' ry='${r / 6}' fill='#000' opacity='.3' filter='url(#blur)'/><circle cx='${cx}' cy='${cy}' r='${r}' fill='url(#core)'/><g filter='url(#wob${i})'>${rings}</g><circle cx='${cx}' cy='${cy}' r='${r - 2}' fill='none' stroke='${bark}' stroke-width='9'/><circle cx='${cx + 4}' cy='${cy - 3}' r='4' fill='${bark}'/>`; };
  const defs = pts.map((_, i) => `<filter id='wob${i}'><feTurbulence baseFrequency='.02' numOctaves='2' seed='${seed + i * 3}'/><feDisplacementMap in='SourceGraphic' scale='${6 + i * 3}'/></filter>`).join('');
  return svg(640, 800, `<defs><filter id='blur'><feGaussianBlur stdDeviation='10'/></filter>${defs}<radialGradient id='core' cx='.4' cy='.35' r='.8'><stop offset='0' stop-color='${core[0]}'/><stop offset='1' stop-color='${core[1]}'/></radialGradient>${lin('bg', 0, 0, 0, 1, bg.map((c, i) => [i, c, 1]))}</defs><rect width='640' height='800' fill='url(#bg)'/>${pts.map(one).join('')}${grain('gr', 0.2, 0.9)}`);
};

// The ends of a stack of square beams, each a little different.
const stackEnds = (seed, palette, bg) => {
  const cells = []; let k = seed;
  const rnd = () => { k = (k * 9301 + 49297) % 233280; return k / 233280; };
  for (let row = 0; row < 5; row++) for (let col = 0; col < 4; col++) {
    const x = 40 + col * 145, y = 60 + row * 145, c = palette[Math.floor(rnd() * palette.length)], cx = x + 30 + rnd() * 70, cy = y + 30 + rnd() * 70;
    cells.push(`<rect x='${x + 5}' y='${y + 7}' width='132' height='132' fill='#000' opacity='.3' filter='url(#blur)'/><rect x='${x}' y='${y}' width='132' height='132' fill='${c}'/>${[16, 30, 44, 58, 72].map((r) => `<circle cx='${cx}' cy='${cy}' r='${r}' fill='none' stroke='#4e3520' stroke-width='1.4' opacity='.28' clip-path='url(#c${row}${col})'/>`).join('')}<clipPath id='c${row}${col}'><rect x='${x}' y='${y}' width='132' height='132'/></clipPath><rect x='${x}' y='${y}' width='132' height='4' fill='#fff' opacity='.3'/>`);
  }
  return svg(640, 800, `<defs><filter id='blur'><feGaussianBlur stdDeviation='6'/></filter>${lin('bg', 0, 0, 0, 1, bg.map((c, i) => [i, c, 1]))}</defs><rect width='640' height='800' fill='url(#bg)'/>${cells.join('')}${grain('gr', 0.2, 0.9)}`);
};

// One wide board with knots, lit from above.
const board = (seed, tint, bg) => svg(640, 800, `<defs>${woodFilter('w', seed, tint[0], tint[1], '0.004 0.14')}<filter id='blur'><feGaussianBlur stdDeviation='12'/></filter><clipPath id='bd'><rect x='60' y='150' width='520' height='500'/></clipPath>${lin('bg', 0, 0, 0, 1, bg.map((c, i) => [i, c, 1]))}${lin('sh', 0, 0, 0, 1, [[0, '#fff', 0.2], [0.6, '#000', 0], [1, '#000', 0.32]])}</defs><rect width='640' height='800' fill='url(#bg)'/><rect x='70' y='175' width='520' height='500' fill='#000' opacity='.35' filter='url(#blur)'/><g clip-path='url(#bd)'><rect x='60' y='150' width='520' height='500' filter='url(#w)'/>${[[180, 300, 34], [420, 470, 26], [330, 580, 18]].map(([x, y, r]) => [r, r * 0.7, r * 0.45, r * 0.2].map((q, i) => `<ellipse cx='${x}' cy='${y}' rx='${q * 1.7}' ry='${q}' fill='none' stroke='#3c2512' stroke-width='3' opacity='${0.55 - i * 0.1}'/>`).join('') + `<ellipse cx='${x}' cy='${y}' rx='${r * 0.3}' ry='${r * 0.2}' fill='#2e1a0c' opacity='.7'/>`).join('')}<rect x='60' y='150' width='520' height='500' fill='url(#sh)'/></g><rect x='60' y='150' width='520' height='3' fill='#fff' opacity='.3'/>${grain('gr', 0.18, 0.9)}`);

const P = { hero, p1: planks(2, OAK, ['#d9cdb6', '#a99b82']), p2: roundsAt(4, [[200, 230, 148], [440, 380, 148], [230, 590, 148]], ['#f0d6a2', '#c9975a'], '#4e3520', ['#dfe6e6', '#b7c3c4']), p4: board(11, PINE, ['#cfd6d3', '#97a3a0']), slab: slab(),
  yard1: beams(), yard2: stackEnds(5, ['#8a5a30', '#6f4524', '#a06a3a', '#5a3820'], ['#c9c4b8', '#8e897d']), yard3: roundsAt(21, [[320, 300, 200], [470, 610, 110]], ['#e8c98c', '#b98746'], '#5a3a1c', ['#d4d8cf', '#a4ac9f']),
  g1: stackEnds(9, ['#d8b27a', '#c99b5c', '#e2c08a', '#b98746'], ['#d9d3c2', '#a79f8b']), g2: planks(44, DARK, ['#d3cdbf', '#9a9382']), g3: roundsAt(33, [[210, 260, 120], [430, 300, 150], [300, 600, 170]], ['#efd9ab', '#c49353'], '#4e3520', ['#dfe3e0', '#b1bbb8']), g4: board(23, OAK, ['#e0d8c6', '#b3a88f']),
  };

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Blocks</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="../../packages/ristrel/dist/ristrel.css">
  <link rel="stylesheet" href="../../packages/ristrel/dist/ristrel-primitives.min.css">
  <link rel="stylesheet" href="../../packages/ristrel/dist/ristrel-labels.min.css">
  <link rel="stylesheet" href="../../packages/ristrel/dist/ristrel-surfaces.min.css">
  <link rel="stylesheet" href="../../packages/ristrel/dist/ristrel-overlay.min.css">
</head>
<body>
<!-- A fictional timber yard. The pictures are SVG made by code for this page: noise for grain and wood, soft gradients for light, plain shapes for the objects. They are not photographs. Each block between recipe markers is copied into docs/site/blocks.md. -->

<!-- recipe: header -->
<header class="rl-page">
  <nav class="rl-row" aria-label="Main">
    <a href="#top"><strong>Hill Mill</strong></a>
    <a href="#timber">Timber</a>
    <a href="#prices">Prices</a>
    <a href="#visit">Visit</a>
    <a class="rl-button" data-rl-emphasis="solid" href="#order">Order a cut</a>
  </nav>
</header>
<!-- /recipe -->

<main id="top">
<!-- recipe: hero -->
<section class="rl-media" data-rl-scrim="bottom" aria-labelledby="hero-title">
  <img data-asset="hero-light" src="${P.hero}" alt="" width="1600" height="900">
  <div class="rl-overlay rl-stack">
    <h1 class="rl-display" id="hero-title">Timber, cut to order</h1>
    <p class="rl-lead">Oak, pine and ash from three yards, planed the day you ask.</p>
    <p class="rl-row"><a class="rl-button" data-rl-emphasis="solid" href="#order">Order a cut</a> <a class="rl-button" href="#timber">See the timber</a></p>
  </div>
</section>
<!-- /recipe -->

<section class="rl-band" data-rl-fill="plane" id="order" aria-labelledby="search-title">
<!-- recipe: search -->
<form class="rl-surface rl-stack" role="search" action="#order" aria-labelledby="search-title">
  <h2 id="search-title">Find a board</h2>
  <div class="rl-row" data-rl-align="end">
    <div class="rl-field"><label class="rl-label" for="species">Species</label><input class="rl-input" id="species" name="species" autocomplete="off"></div>
    <div class="rl-field"><label class="rl-label" for="length">Length in metres</label><input class="rl-input" id="length" name="length" inputmode="decimal" autocomplete="off"></div>
    <button class="rl-button" data-rl-emphasis="solid" type="submit">Search</button>
  </div>
</form>
<!-- /recipe -->
</section>

<section class="rl-band" data-rl-theme="dark" data-rl-size="small" aria-labelledby="stats-title">
  <h2 id="stats-title">The yards in numbers</h2>
<!-- recipe: stats -->
<dl class="rl-grid" data-rl-columns="3">
  <div class="rl-stack"><dt>Boards cut a week</dt><dd class="rl-display">1,200</dd></div>
  <div class="rl-stack"><dt>Years in business</dt><dd class="rl-display">38</dd></div>
  <div class="rl-stack"><dt>Same-day orders</dt><dd class="rl-display">9 in 10</dd></div>
</dl>
<!-- /recipe -->
</section>

<section class="rl-band" id="timber" aria-labelledby="timber-title">
  <h2 id="timber-title">This week's timber</h2>
<!-- recipe: product -->
<ul class="rl-grid" data-rl-columns="3" data-rl-orphan="span" style="--rl-grid-column-min: 9rem; --rl-grid-column-gap: var(--rl-space-4)">
  <li class="rl-surface rl-stack" data-rl-elevation="1">
    <div class="rl-ratio" data-rl-ratio="1x1"><img data-asset="oak-planks" src="${P.p1}" alt="Four oak planks stacked, 40 mm thick" width="640" height="800"></div>
    <p><span class="rl-badge" data-rl-tone="accent">In stock</span></p>
    <h3><a href="#timber">Oak plank, 40 mm</a></h3>
    <p class="rl-row"><span class="rl-rating" role="img" aria-label="4.5 out of 5" data-rl-value="4.5"></span> <span>(212)</span></p>
    <p class="rl-lead"><data value="38.50">38.50 EUR</data> a metre</p>
    <p data-rl-anchor="end"><button class="rl-button" data-rl-emphasis="solid" type="button">Add to order</button></p>
  </li>
  <li class="rl-surface rl-stack" data-rl-elevation="1">
    <div class="rl-ratio" data-rl-ratio="1x1"><img data-asset="pine-rounds" src="${P.p2}" alt="Three pine rounds showing their rings" width="640" height="800"></div>
    <p><span class="rl-badge">Back on Monday</span></p>
    <h3><a href="#timber">Pine round, 120 mm</a></h3>
    <p class="rl-row"><span class="rl-rating" role="img" aria-label="4 out of 5" data-rl-value="4"></span> <span>(87)</span></p>
    <p class="rl-lead"><data value="12.00">12.00 EUR</data> a metre</p>
    <p data-rl-anchor="end"><button class="rl-button" type="button">Tell me when it is back</button></p>
  </li>
  <li class="rl-surface rl-stack" data-rl-elevation="1">
    <div class="rl-ratio" data-rl-ratio="1x1"><img data-asset="pine-board" src="${P.p4}" alt="Four pine boards, planed" width="640" height="800"></div>
    <p><span class="rl-badge" data-rl-tone="accent">In stock</span></p>
    <h3><a href="#timber">Pine board, 25 mm, planed on both sides, in lengths up to four metres</a></h3>
    <p class="rl-row"><span class="rl-rating" role="img" aria-label="5 out of 5" data-rl-value="5"></span> <span>(31)</span></p>
    <p class="rl-lead"><data value="9.80">9.80 EUR</data> a metre</p>
    <p data-rl-anchor="end"><button class="rl-button" data-rl-emphasis="solid" type="button">Add to order</button></p>
  </li>
</ul>
<!-- /recipe -->
</section>

<section class="rl-band" data-rl-fill="plane" aria-labelledby="split-title">
<!-- recipe: split -->
<div class="rl-grid" data-rl-columns="2">
  <div class="rl-ratio" data-rl-ratio="1x1"><img data-asset="timber-slab" src="${P.slab}" alt="A slab of oak and pine, cut square, lit from the left" width="640" height="800"></div>
  <div class="rl-stack">
    <h2 id="split-title">Cut square, planed true</h2>
    <p class="rl-lead">Every board leaves the saw to within a millimetre, and goes through the planer the same day.</p>
    <ul><li>Lengths from 0.5 to 4 metres</li><li>Thickness from 20 to 120 mm</li><li>Ready by four o'clock if ordered before ten</li></ul>
    <p><a class="rl-button" data-rl-emphasis="solid" href="#order">Order a cut</a></p>
  </div>
</div>
<!-- /recipe -->
</section>

<section class="rl-band" aria-labelledby="yards-title">
  <h2 id="yards-title">Three yards</h2>
<!-- recipe: card -->
<ul class="rl-grid" data-rl-columns="3">
  <li class="rl-surface rl-stack rl-stretch">
    <div class="rl-ratio" data-rl-ratio="4x3"><img data-asset="harbour-beams" src="${P.yard1}" alt="Seasoned beams stacked at the harbour yard" width="640" height="480"></div>
    <h3><a class="rl-stretched" href="#visit">Harbour yard</a></h3>
    <p>Beams and posts, seasoned for two years.</p>
  </li>
  <li class="rl-surface rl-stack rl-stretch">
    <div class="rl-ratio" data-rl-ratio="4x3"><img data-asset="hill-stack" src="${P.yard2}" alt="Dark oak boards stacked at the hill mill" width="640" height="800"></div>
    <h3><a class="rl-stretched" href="#visit">Hill mill</a></h3>
    <p>Where the oak is cut and planed. Open Monday to Saturday, with a small shop at the door for offcuts and fixings.</p>
  </li>
  <li class="rl-surface rl-stack rl-stretch">
    <div class="rl-ratio" data-rl-ratio="4x3"><img data-asset="north-rounds" src="${P.yard3}" alt="Pine rounds at the north yard" width="640" height="800"></div>
    <h3><a class="rl-stretched" href="#visit">North yard</a></h3>
    <p>Pine and larch, cut to length while you wait.</p>
  </li>
</ul>
<!-- /recipe -->
</section>

<section class="rl-band" data-rl-fill="plane" id="prices" aria-labelledby="prices-title">
  <h2 id="prices-title">Cutting plans</h2>
<!-- recipe: pricing -->
<ul class="rl-grid" data-rl-columns="3">
  <li class="rl-surface rl-stack">
    <h3>Single cut</h3>
    <p><span class="rl-display"><data value="6">6</data></span> <small>EUR a month</small></p>
    <ul><li>One cut to length</li><li>Ready in 2 days</li></ul>
    <p data-rl-anchor="end"><a class="rl-button" href="#order">Choose single</a></p>
  </li>
  <li class="rl-surface rl-stack" data-rl-elevation="2">
    <h3>Workshop <span class="rl-badge" data-rl-tone="accent">Most chosen</span></h3>
    <p><span class="rl-display"><data value="45">45</data></span> <small>EUR a month</small></p>
    <ul><li>Up to 20 cuts a month</li><li>Planed the same day</li><li>One free delivery a month</li></ul>
    <p data-rl-anchor="end"><a class="rl-button" data-rl-emphasis="solid" href="#order">Choose workshop</a></p>
  </li>
  <li class="rl-surface rl-stack">
    <h3>Builder</h3>
    <p><span class="rl-display"><data value="120">120</data></span> <small>EUR a month</small></p>
    <ul><li>Unlimited cuts</li><li>Delivery included</li></ul>
    <p data-rl-anchor="end"><a class="rl-button" href="#order">Choose builder</a></p>
  </li>
</ul>
<!-- /recipe -->
</section>

<section class="rl-band" aria-labelledby="voices-title">
  <h2 id="voices-title">What builders say</h2>
<!-- recipe: testimonials -->
<ul class="rl-grid" data-rl-columns="3">
  <li class="rl-surface">
    <figure class="rl-stack">
      <blockquote class="rl-quote"><p>The boards came square and planed, and the invoice matched the quote.</p></blockquote>
      <figcaption>Marta Ibarra, joiner</figcaption>
    </figure>
  </li>
  <li class="rl-surface">
    <figure class="rl-stack">
      <blockquote class="rl-quote"><p>I order before ten and build with it after lunch. That changed how I plan a job.</p></blockquote>
      <figcaption>Tomas Rey, house builder</figcaption>
    </figure>
  </li>
  <li class="rl-surface">
    <figure class="rl-stack">
      <blockquote class="rl-quote"><p>They told me the pine would move, and showed me how to stack it. It did not.</p></blockquote>
      <figcaption>Lucia Vega, furniture maker</figcaption>
    </figure>
  </li>
</ul>
<!-- /recipe -->
</section>

<section class="rl-band" data-rl-fill="plane" aria-labelledby="quotes-title">
  <h2 id="quotes-title">In their words</h2>
<!-- recipe: testimonials-avatar -->
<ul class="rl-grid" data-rl-columns="2">
  <li class="rl-stack">
    <figure class="rl-stack">
      <blockquote class="rl-quote"><p>“The boards came square and planed, and the invoice matched the quote. I have not checked a delivery since.”</p></blockquote>
      <figcaption class="rl-row"><span class="rl-avatar" aria-hidden="true">MI</span> <span>Marta Ibarra, joiner</span></figcaption>
    </figure>
  </li>
  <li class="rl-stack">
    <figure class="rl-stack">
      <blockquote class="rl-quote"><p>“They told me the pine would move, and showed me how to stack it. It did not move.”</p></blockquote>
      <figcaption class="rl-row"><span class="rl-avatar" aria-hidden="true">LV</span> <span>Lucia Vega, furniture maker</span></figcaption>
    </figure>
  </li>
</ul>
<!-- /recipe -->
</section>

<section class="rl-band" aria-labelledby="terms-title">
  <h2 id="terms-title">How an order goes</h2>
<!-- recipe: editorial-list -->
<div class="rl-stack">
  <article class="rl-grid" data-rl-columns="2">
    <h3>Order</h3>
    <p>Tell us the species, the thickness and the lengths. We quote the same hour and hold the boards for two days.</p>
  </article>
  <hr class="rl-rule">
  <article class="rl-grid" data-rl-columns="2">
    <h3>Cut and plane</h3>
    <p>Each board is cut square to within a millimetre and planed the day it is ordered, before ten.</p>
  </article>
  <hr class="rl-rule">
  <article class="rl-grid" data-rl-columns="2">
    <h3>Collect or deliver</h3>
    <p>Collect from any of the three yards, or have it delivered. Delivery is free over 300 EUR.</p>
  </article>
</div>
<!-- /recipe -->
</section>

<section class="rl-band" data-rl-size="small" aria-labelledby="offcuts-title">
  <h2 id="offcuts-title">Offcuts</h2>
  <ul class="rl-scroll-row" data-rl-hint="fade" tabindex="0" aria-labelledby="offcuts-title">
    <li class="rl-surface rl-stack"><h3>Oak</h3><p>40 mm, 1.2 m</p></li>
    <li class="rl-surface rl-stack"><h3>Pine</h3><p>25 mm, 2.0 m</p></li>
    <li class="rl-surface rl-stack"><h3>Ash</h3><p>30 mm, 0.9 m</p></li>
    <li class="rl-surface rl-stack"><h3>Larch</h3><p>35 mm, 1.5 m</p></li>
    <li class="rl-surface rl-stack"><h3>Elm</h3><p>45 mm, 0.8 m</p></li>
    <li class="rl-surface rl-stack"><h3>Beech</h3><p>20 mm, 1.1 m</p></li>
  </ul>
</section>

<!-- recipe: gallery -->
<div class="rl-grid" data-rl-columns="4" style="--rl-grid-column-min: 9rem; --rl-grid-column-gap: 0px; --rl-grid-row-gap: 0px">
  <div class="rl-ratio" data-rl-ratio="1x1"><img data-asset="gallery-stack" src="${P.g1}" alt="Ends of square oak beams in a stack" width="640" height="800"></div>
  <div class="rl-ratio" data-rl-ratio="1x1"><img data-asset="gallery-dark-oak" src="${P.g2}" alt="Dark oak boards, lit from the left" width="640" height="800"></div>
  <div class="rl-ratio" data-rl-ratio="1x1"><img data-asset="gallery-rounds" src="${P.g3}" alt="Three pine rounds of different sizes" width="640" height="800"></div>
  <div class="rl-ratio" data-rl-ratio="1x1"><img data-asset="gallery-oak-board" src="${P.g4}" alt="One oak board with three knots" width="640" height="800"></div>
</div>
<!-- /recipe -->

<section class="rl-band" data-rl-fill="plane" data-rl-size="small" aria-labelledby="drawer-title">
  <h2 id="drawer-title">Header with a drawer menu</h2>
<!-- recipe: header-drawer -->
<header class="rl-row">
  <a href="#top"><strong>Hill Mill</strong></a>
  <button class="rl-button" type="button" id="menu-open" command="show-modal" commandfor="menu">Menu</button>
</header>
<dialog class="rl-dialog" id="menu" data-rl-side="end" aria-labelledby="menu-title">
  <form method="dialog" class="rl-stack">
    <h2 id="menu-title">Menu</h2>
    <nav aria-label="Menu"><ul class="rl-stack"><li><a href="#timber">Timber</a></li><li><a href="#prices">Prices</a></li><li><a href="#visit">Visit</a></li></ul></nav>
    <button class="rl-button" value="close">Close</button>
  </form>
</dialog>
<!-- /recipe -->
</section>
</main>

<!-- recipe: footer -->
<footer class="rl-band" data-rl-theme="dark" id="visit" aria-labelledby="visit-title">
  <h2 id="visit-title">Hill Mill</h2>
  <div class="rl-grid" data-rl-columns="3">
    <div class="rl-stack"><h3>Visit</h3><p>Open Monday to Saturday, 7:00 to 17:00. Cut to length and planed the same day.</p></div>
    <nav class="rl-stack" aria-labelledby="f-timber"><h3 id="f-timber">Timber</h3><ul class="rl-stack"><li><a href="#timber">Oak</a></li><li><a href="#timber">Pine</a></li><li><a href="#timber">Ash</a></li></ul></nav>
    <nav class="rl-stack" aria-labelledby="f-company"><h3 id="f-company">Company</h3><ul class="rl-stack"><li><a href="#visit">Yards</a></li><li><a href="#visit">Delivery</a></li><li><a href="#visit">Contact</a></li></ul></nav>
  </div>
  <p><small>Hill Mill is a fictional timber yard used as a sample.</small></p>
</footer>
<!-- /recipe -->
<script type="module">
  import { init } from '../../packages/ristrel/behavior/index.js';
  init();
</script>
</body>
</html>
`;
writeFileSync(new URL('../../docs/examples/blocks.html', import.meta.url), html);
console.log(Object.fromEntries(Object.entries(P).map(([k, v]) => [k, v.length])));
