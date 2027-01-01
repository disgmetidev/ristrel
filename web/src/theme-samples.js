// The themes page: one example of its own for each theme, from another line of work, written only with pieces of Ristrel.
// The names, people and figures are invented and carry data-rl-sample. Each example has a chip for every theme, so the same
// content can be seen in another look, and a card with the variables of the theme that is on, read from tokens/themes.json.
import { escape } from '../lib/markdown.js';
import { themeBlock, radiusClass } from '../../scripts/themes.js';
import { picture } from './theme-images.js';
import { copy } from './blocks.js';

const sample = (text) => `<span data-rl-sample>${text}</span>`;
const stars = (value, label) => `<span class="rl-rating" role="img" aria-label="${label}" data-rl-value="${value}"></span>`;
const field = (label, type, placeholder) => `<label class="rl-field"><span class="rl-label">${label}</span><input class="rl-input" type="${type}" placeholder="${placeholder}" autocomplete="off"></label>`;

// One entry for each theme: what it shows, and the markup inside its stage. The first heading is an h4, because the
// section around it is an h3 under the Examples heading.
const SAMPLES = {
  'bold-agency': {
    shows: 'The front page of an agency: a huge headline, three cases and one button.',
    html: () => `<p class="tx-brand"><strong>${sample('Kiln &amp; Co.')}</strong> Brand studio in Lisbon</p>
<h4 class="rl-display">Brands people cannot walk past</h4>
<p class="rl-lead">Identity, packaging and campaigns for companies that sell things people hold.</p>
<ul class="rl-grid" data-rl-columns="3" data-tx-narrow="10">
<li class="rl-stack"><div class="rl-ratio" data-rl-ratio="4x5">${picture('agency-orbit')}</div><h5>${sample('Orbit coffee')}</h5><p>Packaging, 2025</p></li>
<li class="rl-stack"><div class="rl-ratio" data-rl-ratio="4x5">${picture('agency-stripe')}</div><h5>${sample('Barra Records')}</h5><p>Identity, 2024</p></li>
<li class="rl-stack"><div class="rl-ratio" data-rl-ratio="4x5">${picture('agency-grid')}</div><h5>${sample('Tile Week')}</h5><p>Campaign, 2024</p></li>
</ul>
<p class="rl-notice">We take four projects a quarter. Two places are open for autumn.</p>
<label class="rl-field"><span class="rl-label">Your email</span><input class="rl-input" type="email" placeholder="you@company.example" autocomplete="off"></label>
<p><button class="rl-button" data-rl-emphasis="solid" type="button">Start a project</button></p>`,
  },
  editorial: {
    shows: 'An article page: headline, byline, a pull quote and a column made for reading.',
    html: () => `<p class="tx-meta">Long read, 14 minutes</p>
<h4>The quiet work of drying timber</h4>
<p class="rl-lead">Seasoning a board takes longer than any schedule allows for, and the wood keeps the account.</p>
<p class="rl-row"><span class="rl-avatar" role="img" aria-label="Initials of the author">IM</span> <span>By <strong>${sample('Inés Marrero')}</strong>, 12 March</span></p>
<div class="tx-wide">${picture('article-contours')}</div>
<p>A plank leaves the saw wet. For a year it stands in stacks under a roof, separated by thin strips, while the water leaves through the ends and the faces at its own pace. Hurry it and the board cups, splits or twists a month after it is fitted.</p>
<figure class="tx-pull"><blockquote class="rl-quote"><p>A board remembers every winter it spent standing.</p></blockquote><figcaption>${sample('Anselmo Roca')}, yard foreman</figcaption></figure>
<p>The yards that still work this way sell less in the first year and more in the tenth. Their customers do not come back to complain.</p>
<p class="rl-notice">Corrected 14 March: the stacks stand for one year, not two.</p>
<label class="rl-field"><span class="rl-label">Reply to the author</span><input class="rl-input" type="text" placeholder="Your letter, up to 200 words" autocomplete="off"></label>`,
  },
  'sober-consulting': {
    shows: 'A report summary: a table of figures, three findings and a button to ask for a meeting.',
    html: () => `<p class="tx-meta">Quarterly review, third quarter. Prepared for ${sample('Northvale Logistics')}</p>
<h4>Freight cost fell 6% while volume grew</h4>
<div role="region" aria-label="Key figures" tabindex="0"><table class="rl-table"><caption>Key figures</caption>
<thead><tr><th scope="col">Measure</th><th scope="col" class="tx-num">Q2</th><th scope="col" class="tx-num">Q3</th><th scope="col" class="tx-num">Change</th></tr></thead>
<tbody><tr><th scope="row">Cost per pallet, EUR</th><td class="tx-num">18.40</td><td class="tx-num">17.30</td><td class="tx-num">-6.0%</td></tr>
<tr><th scope="row">Pallets shipped</th><td class="tx-num">41,200</td><td class="tx-num">44,900</td><td class="tx-num">+9.0%</td></tr>
<tr><th scope="row">On-time delivery</th><td class="tx-num">93.1%</td><td class="tx-num">95.4%</td><td class="tx-num">+2.3 pts</td></tr></tbody></table></div>
<h5>Findings</h5>
<ol><li>Two carriers hold 71% of the volume, and one of them raised its rate in September.</li><li>Empty returns on the northern route fell from 22% to 14%.</li><li>Claims for damage doubled at one depot and nowhere else.</li></ol>
<p class="rl-notice">Figures cover the continental network and exclude the island depots.</p>
<label class="rl-field"><span class="rl-label">Work email</span><input class="rl-input" type="email" placeholder="name@company.example" autocomplete="off"></label>
<p><button class="rl-button" data-rl-emphasis="solid" type="button">Request a meeting</button></p>`,
  },
  'dark-dev': {
    shows: 'The status panel of an API: a table of endpoints with status badges and a request to try.',
    html: () => `<h4>${sample('Fieldline')} API status</h4>
<p class="rl-row"><span class="rl-badge" data-rl-tone="accent">All systems operational</span> <span>Last check 14:02 UTC</span></p>
<div role="region" aria-label="Endpoints" tabindex="0"><table class="rl-table"><caption>Endpoints</caption>
<thead><tr><th scope="col">Endpoint</th><th scope="col">Method</th><th scope="col" class="tx-num">p95, ms</th><th scope="col">Status</th></tr></thead>
<tbody><tr><th scope="row"><code>/v2/orders</code></th><td>POST</td><td class="tx-num">182</td><td><span class="rl-badge" data-rl-tone="accent">Up</span></td></tr>
<tr><th scope="row"><code>/v2/orders/{id}</code></th><td>GET</td><td class="tx-num">64</td><td><span class="rl-badge" data-rl-tone="accent">Up</span></td></tr>
<tr><th scope="row"><code>/v2/exports</code></th><td>POST</td><td class="tx-num">1,240</td><td><span class="rl-badge" data-rl-tone="alert">Slow</span></td></tr></tbody></table></div>
<p class="rl-notice">The exports queue is being drained. Expect slower responses until 15:00 UTC.</p>
<label class="rl-field"><span class="rl-label">API key</span><input class="rl-input" type="text" placeholder="fl_live_..." autocomplete="off"></label>
<div class="rl-code"><div class="rl-code-head"><span>Request</span></div><pre tabindex="0" role="region" aria-label="Request example"><code>curl -X POST https://api.fieldline.example/v2/orders \\
  -H "Authorization: Bearer $TOKEN" \\
  -d '{"sku": "OAK-40", "qty": 12}'</code></pre></div>`,
  },
  'clean-saas': {
    shows: 'A pricing table: three plans, a badge on the middle one and a list of features each.',
    html: () => `<h4>Plans for ${sample('Tallybook')}</h4>
<p class="rl-lead">Start free. Pay when a second person joins.</p>
<ul class="rl-grid" data-rl-columns="3" data-tx-narrow="11">
<li class="rl-surface rl-stack" data-rl-elevation="1"><h5>Solo</h5><p class="rl-lead"><strong>0 EUR</strong> a month</p><ul><li>One workspace</li><li>500 invoices a year</li></ul><p><button class="rl-button" type="button">Choose Solo</button></p></li>
<li class="rl-surface rl-stack" data-rl-elevation="2"><h5>Team <span class="rl-badge" data-rl-tone="accent">Most chosen</span></h5><p class="rl-lead"><strong>19 EUR</strong> a month</p><ul><li>Five seats</li><li>Unlimited invoices</li><li>Bank sync</li></ul><p><button class="rl-button" data-rl-emphasis="solid" type="button">Choose Team</button></p></li>
<li class="rl-surface rl-stack" data-rl-elevation="1"><h5>Firm</h5><p class="rl-lead"><strong>79 EUR</strong> a month</p><ul><li>Unlimited seats</li><li>Audit log</li></ul><p><button class="rl-button" type="button">Choose Firm</button></p></li>
</ul>
<p class="rl-notice">Pay yearly and get two months free.</p>
<label class="rl-field"><span class="rl-label">Work email</span><input class="rl-input" type="email" placeholder="name@company.example" autocomplete="off"></label>`,
  },
  'dark-security': {
    shows: 'A list of incidents: severity, an alert for the ones that need a decision and a log table.',
    html: () => `<h4>Open incidents, ${sample('Halden Bank')}</h4>
<p class="rl-notice" data-rl-tone="alert">Two incidents need a decision before 18:00 UTC.</p>
<div role="region" aria-label="Incidents" tabindex="0"><table class="rl-table"><caption>Incidents</caption>
<thead><tr><th scope="col">ID</th><th scope="col">Severity</th><th scope="col">Asset</th><th scope="col">Opened</th></tr></thead>
<tbody><tr><th scope="row">INC-2291</th><td><span class="rl-badge" data-rl-tone="alert">Critical</span></td><td>vpn-gw-02</td><td>09:14</td></tr>
<tr><th scope="row">INC-2288</th><td><span class="rl-badge" data-rl-tone="alert">High</span></td><td>mail-relay</td><td>07:51</td></tr>
<tr><th scope="row">INC-2279</th><td><span class="rl-badge">Medium</span></td><td>hr-portal</td><td>Yesterday</td></tr></tbody></table></div>
<label class="rl-field"><span class="rl-label">Search incidents</span><input class="rl-input" type="search" placeholder="Asset or ID" autocomplete="off"></label>
<div role="region" aria-label="Latest events" tabindex="0"><table class="rl-table"><caption>Latest events</caption>
<thead><tr><th scope="col">Time</th><th scope="col">Source</th><th scope="col">Event</th></tr></thead>
<tbody><tr><td>09:14:07</td><td>vpn-gw-02</td><td>41 failed logins from one address</td></tr><tr><td>09:14:52</td><td>firewall</td><td>Address blocked for 24 hours</td></tr></tbody></table></div>`,
  },
  'warm-craft': {
    shows: 'A product page for a craft shop: picture, rating, price and a button to buy.',
    html: () => `<div class="rl-surface tx-product" data-rl-elevation="2">
<div class="rl-ratio" data-rl-ratio="1x1">${picture('craft-bowl')}</div>
<div class="rl-stack">
<p><span class="rl-badge" data-rl-tone="accent">Made to order</span></p>
<h4>Stoneware bowl, honey glaze</h4>
<p class="rl-row">${stars('4.5', '4.5 out of 5')} <span>(64 reviews)</span></p>
<p>Thrown and glazed by hand at ${sample('Casa Almagro')}. It holds soup, fruit or the keys. Each one is a little different.</p>
<label class="rl-field"><span class="rl-label">Gift note</span><input class="rl-input" type="text" placeholder="A line to go in the box" autocomplete="off"></label>
<p class="rl-notice">Ships in ten days.</p>
<p class="rl-lead"><data value="38">38 EUR</data></p>
<p class="rl-row"><button class="rl-button" data-rl-emphasis="solid" type="button">Add to basket</button><button class="rl-button" type="button">Save for later</button></p>
</div></div>`,
  },
  playful: {
    shows: 'An event page: pill labels, a rating and round buttons.',
    html: () => `<div class="tx-wide">${picture('event-confetti')}</div>
<h4>${sample('Pixel Picnic')}, a day of games in the park</h4>
<p class="rl-row"><span class="rl-pill">Board games</span><span class="rl-pill">Free entry</span><span class="rl-pill">All ages</span></p>
<p class="rl-row">${stars('5', '5 out of 5')} <span>Last year: 5 out of 5 from 312 visitors</span></p>
<div class="rl-surface rl-stack" data-rl-elevation="2"><p>Saturday 14 June, from ten in the morning. Bring a blanket. We bring forty games and someone to teach you the rules.</p>
<p class="rl-notice">Doors open at ten.</p>
<label class="rl-field"><span class="rl-label">Your name</span><input class="rl-input" type="text" placeholder="Who is coming?" autocomplete="off"></label></div>
<p class="rl-row"><button class="rl-button" data-rl-emphasis="solid" type="button">Save my spot</button><button class="rl-button" type="button">Tell a friend</button></p>`,
  },
  brutalist: {
    shows: 'The poster of a print fair: a title in one block, the tables as a list of facts and a box to book one.',
    html: () => `<h4 class="rl-display">${sample('Ink Yard')} 26</h4>
<p class="rl-lead">Sixty tables of printed matter in a tram depot. Two days, no stage, one coffee cart.</p>
<ul class="rl-grid" data-rl-columns="3" data-tx-narrow="10">
<li class="rl-surface rl-stack rl-gap-2"><h5>Saturday</h5><p>10 to 20</p></li>
<li class="rl-surface rl-stack rl-gap-2"><h5>Sunday</h5><p>10 to 17</p></li>
<li class="rl-surface rl-stack rl-gap-2"><h5>Table</h5><p>40 EUR, both days</p></li>
</ul>
<p class="rl-notice">Eleven tables are left.</p>
<label class="rl-field"><span class="rl-label">Name of the press</span><input class="rl-input" type="text" placeholder="As it goes on the map" autocomplete="off"></label>
<p class="rl-row"><button class="rl-button" data-rl-emphasis="solid" type="button">Book a table</button><button class="rl-button" type="button">See the map</button></p>`,
  },
  'editorial-mag': {
    shows: 'The opening of a feature in a magazine: a large title, a picture and the first lines of three stories.',
    html: () => `<p class="tx-meta">Number 31, the house issue</p>
<h4 class="rl-display">Rooms that wait for someone</h4>
<div class="tx-wide"><div class="rl-placeholder" role="img" aria-label="Placeholder for the house, seen from the beach"></div></div>
<p class="rl-lead">Four families kept a house by the sea and nobody has slept in it since 1987. ${sample('Oriana Vidal')} asked them why.</p>
<ul class="rl-grid" data-rl-columns="3" data-tx-narrow="10">
<li class="rl-stack rl-gap-2"><h5>The keeper of the keys</h5><p>She opens the shutters every Friday.</p></li>
<li class="rl-stack rl-gap-2"><h5>A table for eleven</h5><p>It came in through the roof, and it will leave the same way.</p></li>
<li class="rl-stack rl-gap-2"><h5>Salt in the walls</h5><p>What the sea takes from a house in a winter.</p></li>
</ul>
<p class="rl-notice">Subscribers read the whole number from Monday.</p>
<label class="rl-field"><span class="rl-label">Email</span><input class="rl-input" type="email" placeholder="you@post.example" autocomplete="off"></label>
<p><button class="rl-button" data-rl-emphasis="solid" type="button">Subscribe</button></p>`,
  },
  kinetic: {
    shows: 'The page of a dance festival: one very large title, three nights and a button.',
    html: () => `<h4 class="rl-display">Move first, ask later</h4>
<p class="rl-lead">${sample('Suelo')} is three nights of dance on a floor that anyone can walk on to.</p>
<ul class="rl-grid" data-rl-columns="3" data-tx-narrow="10">
<li class="rl-stack rl-gap-2"><h5>Friday</h5><p>${sample('Compañía Norte')}, then the floor is yours.</p></li>
<li class="rl-stack rl-gap-2"><h5>Saturday</h5><p>Two hours for six dancers and one drummer.</p></li>
<li class="rl-stack rl-gap-2"><h5>Sunday</h5><p>A class in the morning. No level asked.</p></li>
</ul>
<p class="rl-notice">Flat shoes only.</p>
<label class="rl-field"><span class="rl-label">Tickets</span><input class="rl-input" type="text" inputmode="numeric" placeholder="How many" autocomplete="off"></label>
<p class="rl-row"><button class="rl-button" data-rl-emphasis="solid" type="button">Get in</button><button class="rl-button" type="button">Who is dancing</button></p>`,
  },
  mono: {
    shows: 'The page of an object in the shop of a design studio: what it is, its measures and how to order it.',
    html: () => `<h4>${sample('Lamp 04')}</h4>
<p class="rl-lead">One sheet of folded steel and a bulb. It stands on either side.</p>
<div role="region" aria-label="Measures of the lamp" tabindex="0"><table class="rl-table"><caption>Measures</caption>
<thead><tr><th scope="col">Part</th><th scope="col">Material</th><th scope="col" class="tx-num">Size, mm</th></tr></thead>
<tbody><tr><th scope="row">Body</th><td>Steel, 1.5 mm</td><td class="tx-num">180 x 320</td></tr>
<tr><th scope="row">Cable</th><td>Cotton</td><td class="tx-num">2,000</td></tr>
<tr><th scope="row">Bulb</th><td>E14, not included</td><td class="tx-num">45</td></tr></tbody></table></div>
<p>Read <a href="#tx-mono">how to change the cable</a>.</p>
<p class="rl-notice">Folded to order. It leaves the workshop in three weeks.</p>
<label class="rl-field"><span class="rl-label">City</span><input class="rl-input" type="text" placeholder="Where it goes" autocomplete="off"></label>
<p class="rl-row"><button class="rl-button" data-rl-emphasis="solid" type="button">Order, 140 EUR</button><button class="rl-button" type="button">Download the drawing</button></p>`,
  },
  'glass-aurora': {
    shows: 'The first screen of an app that plays sound for sleep: what is playing, three sounds and a timer.',
    html: () => `<h4>Rain on a tin roof</h4>
<p class="rl-lead">${sample('Nana')} plays it for forty minutes and goes quiet with you.</p>
<ul class="rl-grid" data-rl-columns="3" data-tx-narrow="10">
<li class="rl-surface rl-stack rl-gap-2"><h5>Harbour</h5><p>Ropes, water and one bell.</p></li>
<li class="rl-surface rl-stack rl-gap-2"><h5>Night train</h5><p>It never arrives.</p></li>
<li class="rl-surface rl-stack rl-gap-2"><h5>Snow</h5><p>Almost nothing at all.</p></li>
</ul>
<div class="rl-surface rl-stack"><p class="rl-notice">The screen turns off in two minutes.</p>
<label class="rl-field"><span class="rl-label">Stop after, minutes</span><input class="rl-input" type="text" inputmode="numeric" placeholder="40" autocomplete="off"></label></div>
<p class="rl-row"><button class="rl-button" data-rl-emphasis="solid" type="button">Play</button><button class="rl-button" type="button">Set a timer</button></p>`,
  },
  arcade: {
    shows: 'One server in a game panel: who is playing, how much it uses and the button that opens it.',
    html: () => `<h4>${sample('Hedge Maze')}</h4>
<p><span class="rl-badge" data-rl-tone="ok">Online</span> 18 of 40 people playing</p>
<div class="rl-grid" data-rl-columns="2" data-tx-narrow="10">
<div class="rl-surface rl-stack rl-gap-2"><span class="rl-muted">CPU</span><strong>42%</strong><meter class="rl-meter" data-rl-size="small" max="100" value="42" aria-label="CPU in use">42%</meter></div>
<div class="rl-surface rl-stack rl-gap-2"><span class="rl-muted">RAM</span><strong>5.1 GB</strong><meter class="rl-meter" data-rl-size="small" max="8" value="5.1" aria-label="Memory in use">5.1 of 8 GB</meter></div>
</div>
<p class="rl-notice">A backup is saved every six hours.</p>
<label class="rl-field"><span class="rl-label">Command</span><input class="rl-input" type="text" placeholder="say hello" autocomplete="off"></label>
<p class="rl-row"><button class="rl-button" data-rl-emphasis="solid" type="button">Manage</button><button class="rl-button" data-rl-tone="alert" type="button">Stop</button></p>`,
  },
};

const FONT_KEYS = (theme) => (/monospace/.test(theme.font?.heading ?? '') ? 'mono' : /Arial Black/.test(theme.font?.heading ?? '') ? 'display' : /Charter|Iowan/.test(theme.font?.heading ?? '') ? 'serif' : 'system');
const RADIUS_KEYS = { square: 'square', slight: 'slight', small: 'medium', medium: 'round', large: 'round', pill: 'pill' };

// What the card says about a theme, from its JSON.
export function facts(slug, theme) {
  const stack = (value) => value ?? 'the system stack of the core';
  const scheme = theme.scheme === 'dark' ? 'dark only' : 'light and dark';
  const link = `#${new URLSearchParams({ seed: theme.color.accent[0].slice(1), name: theme.title, radius: RADIUS_KEYS[radiusClass(theme.radius?.button)] ?? 'medium', font: FONT_KEYS(theme), scheme: theme.scheme ?? 'both' })}`;
  return {
    rows: [
      ['Accent, light and dark', `${theme.color.accent[0]} and ${theme.color.accent[1]}`],
      ['Radius, button and field', `${theme.radius?.button ?? '6px'} and ${theme.radius?.field ?? '4px'}`],
      ['Bottom line of a field', theme.edge?.field ?? '3px'],
      ['Heading stack', stack(theme.font?.heading)],
      ['Body stack', stack(theme.font?.body)],
      ['Shadow', theme.shadow ?? 'core'],
      ['Spacing', theme.density && theme.density !== 1 ? `${theme.density} times the core steps` : 'the core steps'],
      ['Heading weight', String(theme.heading?.weight ?? 600)],
      ['Mode', scheme],
    ],
    css: themeBlock(slug, theme).replace(/^ {2}/, ''),
    link,
  };
}

const cardRows = (rows) => rows.map(([name, value]) => `<div><dt>${escape(name)}</dt><dd>${escape(value)}</dd></div>`).join('');

// The whole section: the heading, one example for each theme and the data the script reads to change the look.
export function showcase(themes, { base, builder }) {
  const slugs = Object.keys(themes);
  const chips = (own) => slugs.map((s) => `<button type="button" class="rl-button" data-rl-size="small" data-look="${s}" aria-pressed="${s === own}">${escape(themes[s].title)}</button>`).join('');
  const examples = slugs.map((slug) => {
    const theme = themes[slug];
    const info = facts(slug, theme);
    return `<section class="tx" id="tx-${slug}" aria-labelledby="tx-${slug}-name" data-slug="${slug}">
<h3 id="tx-${slug}-name">${escape(theme.title)}</h3>
<p class="tx-shows">${escape(SAMPLES[slug].shows)}</p>
<div class="tx-chips rl-row" role="group" aria-label="Look of the ${escape(theme.title)} example">${chips(slug)}</div>
<div class="tx-body">
<div class="tx-stage rl-stack" data-rl-look="${slug}" data-rl-sample>${SAMPLES[slug].html()}</div>
<div class="tx-card rl-stack" role="group" aria-label="Variables of the look on show in the ${escape(theme.title)} example">
<p class="tx-card-name"><strong>${escape(theme.title)}</strong> <span><code>data-rl-look="${slug}"</code></span></p>
<dl class="tx-facts">${cardRows(info.rows)}</dl>
<div class="rl-code" data-language="css"><div class="rl-code-head"><span>CSS</span>${copy(`CSS of the ${theme.title} theme`)}</div><pre tabindex="0" role="region" aria-label="CSS of the ${escape(theme.title)} theme"><code>${escape(info.css)}</code></pre></div>
<p class="tx-link"><a href="${builder}${info.link}">Start from this accent in the Theme builder</a></p>
</div>
</div>
</section>`;
  }).join('\n');
  const data = Object.fromEntries(slugs.map((s) => { const i = facts(s, themes[s]); return [s, { title: themes[s].title, rows: i.rows, css: i.css, link: i.link }]; }));
  return `<h2 id="examples">Examples</h2>
<p>Each example is from a different line of work and uses only components of Ristrel. Names, people and figures are invented. ${slugs.length} themes are in this build. The buttons above an example show the same content in another look; without JavaScript every example is shown in its own theme.</p>
${examples}
<script type="application/json" id="tx-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}
