// The three diagnosis pages, built only with Ristrel classes, data attributes and utilities. No stylesheet of ours, no style attribute.
const head = (title, extra = '') => `<!doctype html>
<html lang="en"${extra}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="../../packages/ristrel/dist/ristrel.min.css">
<link rel="stylesheet" href="../../packages/ristrel-icons/css/icons.css">
<link rel="stylesheet" href="utilities.css">
</head>
`;
const SPRITE = '../../packages/ristrel-icons/dist/sprite.svg';
const icon = (name, size = '', label = '') => `<svg class="rl-icon"${size ? ` data-rl-size="${size}"` : ''} width="24" height="24" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"'}><use href="${SPRITE}#${name}"/></svg>`;
const stars = (n) => `<span class="rl-row rl-gap-1" role="img" aria-label="${n} out of 5" data-rl-sample>${Array.from({ length: 5 }, (_, i) => icon('star', '16')).join('')}<span class="rl-text-sm rl-muted">${n}</span></span>`;

// (a) A fashion store home page.
export const store = () => head('Tarn and Loom') + `<body>
<a class="rl-skip" href="#main">Skip to content</a>
<header class="rl-page rl-stack rl-gap-3">
  <div class="rl-row rl-justify-between rl-text-sm rl-muted">
    <p>Free returns for 30 days</p>
    <nav aria-label="Account"><ul class="rl-row"><li><a href="#">Track order</a></li><li><a href="#">My account</a></li></ul></nav>
  </div>
  <div class="rl-row rl-justify-between">
    <a href="#" class="rl-text-xl rl-weight-heavy">Tarn and Loom</a>
    <nav class="rl-nav" aria-label="Shop"><ul class="rl-row rl-gap-6"><li><a href="#" aria-current="page">New in</a></li><li><a href="#">Women</a></li><li><a href="#">Men</a></li><li><a href="#">Kids</a></li><li><a href="#">Journal</a></li></ul></nav>
    <div class="rl-row">
      <a class="rl-button" href="#" aria-label="Account">${icon('user')}</a>
      <a class="rl-button" href="#" aria-label="Wishlist">${icon('favorite')}</a>
      <a class="rl-button" href="#" aria-label="Bag, 2 items">${icon('bag')} <span>2</span></a>
    </div>
  </div>
  <form class="rl-group" role="search" action="#">
    <label class="rl-addon" for="q">${icon('search')}<span class="rl-visually-hidden">Search</span></label>
    <input class="rl-input" id="q" type="search" placeholder="Search coats, knits, hats">
    <button class="rl-button" type="submit">Search</button>
  </form>
</header>
<main id="main">
  <section class="rl-bg-plane" aria-labelledby="hero">
    <div class="rl-page rl-grid rl-items-center" data-rl-columns="2">
      <div class="rl-stack rl-gap-4">
        <p class="rl-muted">New arrivals</p>
        <h1 id="hero" class="rl-text-2xl rl-weight-heavy rl-leading-tight">Coats cut for the first cold week</h1>
        <p class="rl-max-w-prose">Wool and waxed cotton, made in small runs and sold until the run ends.</p>
        <p><a class="rl-button" data-rl-emphasis="solid" href="#new">Shop new arrivals</a></p>
      </div>
      <img src="art/hero-coat.svg" width="1200" height="900" alt="A green coat on a warm studio wall">
    </div>
  </section>
  <section class="rl-page rl-stack rl-gap-6" aria-labelledby="cats">
    <h2 id="cats">Shop by group</h2>
    <ul class="rl-grid" data-rl-columns="3">
      <li class="rl-stack rl-gap-3 rl-border rl-p-4"><div class="rl-ratio" data-rl-ratio="4x3"><img src="art/cat-coats.svg" width="800" height="600" alt=""></div><h3>Coats</h3><p class="rl-muted rl-text-sm">Winter collection</p><p><a class="rl-button" href="#">Shop now</a></p></li>
      <li class="rl-stack rl-gap-3 rl-border rl-p-4"><div class="rl-ratio" data-rl-ratio="4x3"><img src="art/cat-knits.svg" width="800" height="600" alt=""></div><h3>Knitwear</h3><p class="rl-muted rl-text-sm">Autumn collection</p><p><a class="rl-button" href="#">Shop now</a></p></li>
      <li class="rl-stack rl-gap-3 rl-border rl-p-4"><div class="rl-ratio" data-rl-ratio="4x3"><img src="art/cat-small.svg" width="800" height="600" alt=""></div><h3>Hats and scarves</h3><p class="rl-muted rl-text-sm">All year</p><p><a class="rl-button" href="#">Shop now</a></p></li>
    </ul>
  </section>
  <section class="rl-page rl-stack rl-gap-6" id="new" aria-labelledby="featured">
    <div class="rl-row rl-justify-between"><h2 id="featured">Featured this week</h2><a href="#">View all</a></div>
    <ul class="rl-grid" data-rl-columns="4">
      <li class="rl-stack rl-gap-2"><div class="rl-ratio" data-rl-ratio="4x3"><img src="art/tile-1.svg" width="600" height="750" alt="Field coat in moss green"></div><h3 class="rl-text-md">Field coat</h3>${stars('4.9')}<p class="rl-weight-heavy">$240.00</p><button class="rl-button" type="button">${icon('cart-add', '16')} Add to bag</button></li>
      <li class="rl-stack rl-gap-2"><div class="rl-ratio" data-rl-ratio="4x3"><img src="art/tile-2.svg" width="600" height="750" alt="Rust knit sweater"></div><h3 class="rl-text-md">Harbour knit</h3>${stars('4.8')}<p class="rl-weight-heavy">$96.00</p><button class="rl-button" type="button">${icon('cart-add', '16')} Add to bag</button></li>
      <li class="rl-stack rl-gap-2"><div class="rl-ratio" data-rl-ratio="4x3"><img src="art/tile-3.svg" width="600" height="750" alt="Navy wool scarf"></div><h3 class="rl-text-md">Wool scarf</h3>${stars('4.7')}<p class="rl-weight-heavy">$54.00</p><button class="rl-button" type="button">${icon('cart-add', '16')} Add to bag</button></li>
      <li class="rl-stack rl-gap-2"><div class="rl-ratio" data-rl-ratio="4x3"><img src="art/tile-4.svg" width="600" height="750" alt="Olive bucket hat"></div><h3 class="rl-text-md">Bucket hat</h3>${stars('4.9')}<p class="rl-weight-heavy">$38.00</p><button class="rl-button" type="button">${icon('cart-add', '16')} Add to bag</button></li>
    </ul>
  </section>
  <section class="rl-bg-plane" aria-labelledby="news">
    <form class="rl-page rl-stack rl-gap-3" action="#">
      <h2 id="news">One email when a run opens</h2>
      <div class="rl-field"><label class="rl-label" for="mail">Email</label><div class="rl-group"><input class="rl-input" id="mail" type="email" autocomplete="email"><button class="rl-button" data-rl-emphasis="solid" type="submit">Subscribe</button></div></div>
    </form>
  </section>
</main>
<footer class="rl-page rl-grid rl-text-sm" data-rl-columns="4">
  <div class="rl-stack rl-gap-2"><strong>Tarn and Loom</strong><p class="rl-muted">Small runs of outerwear.</p></div>
  <nav class="rl-stack rl-gap-2" aria-label="Shop footer"><strong>Shop</strong><ul class="rl-stack rl-gap-1"><li><a href="#">Women</a></li><li><a href="#">Men</a></li><li><a href="#">Kids</a></li></ul></nav>
  <nav class="rl-stack rl-gap-2" aria-label="Help"><strong>Help</strong><ul class="rl-stack rl-gap-1"><li><a href="#">Shipping</a></li><li><a href="#">Returns</a></li><li><a href="#">Contact</a></li></ul></nav>
  <p class="rl-muted">Sample page. Brand, products and prices are invented.</p>
</footer>
</body>
</html>
`;

// (b) A travel page: a hero over an image with a search widget, then offers and destinations.
export const travel = () => head('Ferrywind') + `<body>
<a class="rl-skip" href="#main">Skip to content</a>
<header class="rl-page rl-row rl-justify-between">
  <a href="#" class="rl-text-xl rl-weight-heavy">Ferrywind</a>
  <nav class="rl-nav" aria-label="Main"><ul class="rl-row rl-gap-6"><li><a href="#" aria-current="page">Home</a></li><li><a href="#">Book now</a></li><li><a href="#">Packages</a></li><li><a href="#">Popular places</a></li></ul></nav>
  <a class="rl-button" data-rl-emphasis="solid" href="#">Join</a>
</header>
<main id="main">
  <section class="rl-position-relative rl-overflow-hidden" data-rl-theme="dark" aria-labelledby="hero">
    <img class="rl-position-absolute rl-inset-0 rl-w-full rl-h-full rl-fit-cover" src="art/hero-sky.svg" width="1600" height="900" alt="">
    <div class="rl-position-relative rl-page rl-stack rl-gap-6 rl-py-8">
      <div class="rl-stack rl-gap-2 rl-align-center">
        <h1 id="hero" class="rl-text-2xl rl-weight-heavy">Discover your dream destinations</h1>
        <p>Boats, trains and a bed at the end of them.</p>
      </div>
      <form class="rl-grid rl-p-6 rl-bg-ground rl-rounded-soft rl-shadow" data-rl-columns="4" action="#">
        <div class="rl-field"><label class="rl-label" for="where">Location</label><input class="rl-input" id="where" placeholder="Where are you going"></div>
        <div class="rl-field"><label class="rl-label" for="when">Date</label><input class="rl-input" id="when" type="date"></div>
        <div class="rl-field"><label class="rl-label" for="who">Guests</label><select class="rl-input" id="who"><option>1 guest</option><option>2 guests</option><option>3 guests</option></select></div>
        <div class="rl-field"><span class="rl-label">&nbsp;</span><button class="rl-button" data-rl-emphasis="solid" type="submit">${icon('search')} Search</button></div>
      </form>
    </div>
  </section>
  <section class="rl-page rl-sidebar" aria-labelledby="offers">
    <div class="rl-stack rl-gap-6">
      <h2 id="offers">Destinations</h2>
      <ul class="rl-grid" data-rl-columns="3">
        <li class="rl-stack rl-gap-2"><div class="rl-ratio" data-rl-ratio="4x3"><img src="art/dest-bay.svg" width="800" height="1000" alt="A bay under a pale sky"></div><h3 class="rl-text-md">${icon('location', '16')} Sable Bay</h3>${stars('4.9')}<a class="rl-button" href="#">Book now</a></li>
        <li class="rl-stack rl-gap-2"><div class="rl-ratio" data-rl-ratio="4x3"><img src="art/dest-cliff.svg" width="800" height="1000" alt="A cliff above the water"></div><h3 class="rl-text-md">${icon('location', '16')} Kestrel Cliffs</h3>${stars('4.8')}<a class="rl-button" href="#">Book now</a></li>
        <li class="rl-stack rl-gap-2"><div class="rl-ratio" data-rl-ratio="4x3"><img src="art/dest-tower.svg" width="800" height="1000" alt="A tower over a golden desert"></div><h3 class="rl-text-md">${icon('location', '16')} Amber Tower</h3>${stars('4.7')}<a class="rl-button" href="#">Book now</a></li>
      </ul>
    </div>
    <aside class="rl-stack rl-gap-3 rl-border rl-p-6" aria-labelledby="pk">
      <h2 id="pk" class="rl-text-lg">Package offers</h2>
      <nav class="rl-nav" aria-label="Regions"><ul class="rl-stack rl-gap-1"><li><a href="#" aria-current="page">Hot deals</a></li><li><a href="#">Asia</a></li><li><a href="#">Europe</a></li><li><a href="#">Middle East</a></li></ul></nav>
    </aside>
  </section>
  <section class="rl-bg-plane" aria-labelledby="nums">
    <div class="rl-page rl-stack rl-gap-6"><h2 id="nums">Trips in numbers</h2>
      <ul class="rl-grid" data-rl-columns="4" data-rl-sample><li><p class="rl-text-2xl rl-weight-heavy">12,400</p><p class="rl-muted">Guests last year</p></li><li><p class="rl-text-2xl rl-weight-heavy">86</p><p class="rl-muted">Destinations</p></li><li><p class="rl-text-2xl rl-weight-heavy">4.8</p><p class="rl-muted">Average rating</p></li><li><p class="rl-text-2xl rl-weight-heavy">24 h</p><p class="rl-muted">Support reply</p></li></ul>
    </div>
  </section>
</main>
<footer class="rl-page rl-text-sm rl-muted"><p>Sample page. Brand, places and numbers are invented.</p></footer>
</body>
</html>
`;

// (c) A dark landing page for a software product.
export const tech = () => head('Quillmesh', ' data-rl-theme="dark"') + `<body>
<a class="rl-skip" href="#main">Skip to content</a>
<header class="rl-page rl-row rl-justify-between">
  <a href="#" class="rl-text-xl rl-weight-heavy">Quillmesh</a>
  <nav class="rl-nav" aria-label="Main"><ul class="rl-row rl-gap-6"><li><a href="#">Industries</a></li><li><a href="#">Case studies</a></li><li><a href="#">Blog</a></li><li><a href="#">Pricing</a></li></ul></nav>
  <a class="rl-button" data-rl-emphasis="solid" href="#start">Get started</a>
</header>
<main id="main">
  <section class="rl-position-relative rl-overflow-hidden" aria-labelledby="hero">
    <img class="rl-position-absolute rl-inset-0 rl-w-full rl-h-full rl-fit-cover" src="art/tech-field.svg" width="1600" height="900" alt="">
    <div class="rl-position-relative rl-page rl-stack rl-gap-4 rl-align-center rl-py-8">
      <h1 id="hero" class="rl-text-2xl rl-weight-heavy rl-leading-tight">Message queues that explain themselves</h1>
      <p class="rl-max-w-prose">Trace a job from the producer to the last retry, and replay it, without leaving the page.</p>
      <form id="start" class="rl-stack rl-gap-2" action="#">
        <div class="rl-field"><label class="rl-label" for="work">Work email</label><div class="rl-group"><span class="rl-addon">${icon('mail')}</span><input class="rl-input" id="work" type="email" autocomplete="email"><button class="rl-button" data-rl-emphasis="solid" type="submit">Join the beta</button></div></div>
        <p class="rl-help">We send one email when your invitation is ready.</p>
      </form>
    </div>
  </section>
  <section class="rl-page rl-stack rl-gap-6" aria-labelledby="feat">
    <h2 id="feat">What it does</h2>
    <ul class="rl-grid" data-rl-columns="3">
      <li class="rl-stack rl-gap-2 rl-border rl-p-6">${icon('route')}<h3 class="rl-text-md">Trace every job</h3><p class="rl-muted">Each job keeps its path, its timings and the reason it was retried.</p></li>
      <li class="rl-stack rl-gap-2 rl-border rl-p-6">${icon('refresh')}<h3 class="rl-text-md">Replay safely</h3><p class="rl-muted">Replay one job or a range, in a copy of the queue.</p></li>
      <li class="rl-stack rl-gap-2 rl-border rl-p-6">${icon('shield-check')}<h3 class="rl-text-md">Keep the data local</h3><p class="rl-muted">Payloads stay in your account. Only the shape leaves it.</p></li>
    </ul>
  </section>
  <section class="rl-bg-plane" aria-labelledby="live">
    <div class="rl-page rl-grid rl-items-center" data-rl-columns="2">
      <div class="rl-stack rl-gap-3"><h2 id="live">One panel for the whole queue</h2><p class="rl-muted">Depth, age of the oldest job and failure rate, side by side.</p></div>
      <div class="rl-stack rl-gap-3 rl-border rl-p-6 rl-bg-raised">
        <div class="rl-ratio" data-rl-ratio="16x9"><img src="art/tech-wave.svg" width="800" height="600" alt="A line chart of queue depth over a day"></div>
        <table class="rl-table"><caption class="rl-visually-hidden">Queues now</caption><thead><tr><th scope="col">Queue</th><th scope="col">Depth</th><th scope="col">Failures</th></tr></thead><tbody data-rl-sample><tr><th scope="row">billing</th><td>1,204</td><td>0.2%</td></tr><tr><th scope="row">email</th><td>86</td><td>1.1%</td></tr></tbody></table>
      </div>
    </div>
  </section>
  <section class="rl-page rl-stack rl-gap-6" aria-labelledby="nums">
    <h2 id="nums" class="rl-visually-hidden">Figures</h2>
    <ul class="rl-grid" data-rl-columns="4" data-rl-sample><li><p class="rl-text-2xl rl-weight-heavy">1.2 B</p><p class="rl-muted">Jobs traced a month</p></li><li><p class="rl-text-2xl rl-weight-heavy">40 ms</p><p class="rl-muted">Median trace delay</p></li><li><p class="rl-text-2xl rl-weight-heavy">99.95%</p><p class="rl-muted">Uptime</p></li><li><p class="rl-text-2xl rl-weight-heavy">3 min</p><p class="rl-muted">To first trace</p></li></ul>
  </section>
  <section class="rl-bg-plane" aria-labelledby="cta">
    <div class="rl-page rl-row rl-justify-between"><h2 id="cta">Ready to see your own queues?</h2><a class="rl-button" data-rl-emphasis="solid" href="#start">Join the beta</a></div>
  </section>
</main>
<footer class="rl-page rl-text-sm rl-muted"><p>Sample page. Brand and figures are invented.</p></footer>
</body>
</html>
`;
