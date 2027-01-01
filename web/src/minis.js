// A small drawing of each component, made with the component itself. They are on the cards of the Components page and on the home
// page, in a block with inert and aria-hidden: the card says the name and is the link.
import { BASE } from '../config.js';
import { icon } from './blocks.js';

const button = (text, attributes = '') => `<span class="rl-button"${attributes && ` ${attributes}`}>${text}</span>`;
const solid = (text, more = '') => button(text, `data-rl-emphasis="solid"${more && ` ${more}`}`);
const row = (...items) => `<div class="rl-row">${items.join('')}</div>`;
const between = (...items) => `<div class="rl-row" data-rl-justify="between">${items.join('')}</div>`;
const stack = (gap, ...items) => `<div class="rl-stack rl-gap-${gap}">${items.join('')}</div>`;
const photo = (name, width, height) => `<img src="${BASE}photos/${name}-640.webp" width="${width}" height="${height}" loading="lazy" alt="">`;
const field = (label, control) => `<div class="rl-field"><span class="rl-label">${label}</span>${control}</div>`;
const input = (value, more = '') => `<input class="rl-input" value="${value}"${more && ` ${more}`}>`;
const mask = (shape, tint, more = '') => `<div class="rl-mask" data-rl-mask="${shape}" data-rl-tint="${tint}"${more && ` ${more}`}></div>`;
const bars = (...heights) => `<svg class="rl-chart-bar" viewBox="0 0 ${heights.length * 20} 50" role="presentation">${heights.map((h, i) => `<rect x="${i * 20 + 2}" y="${50 - h}" width="16" height="${h}"/>`).join('')}</svg>`;
const week = (from, chosen) => `<tr>${Array.from({ length: 7 }, (_, i) => `<td${chosen.includes(i + from) ? ' aria-selected="true"' : ''}>${i + from}</td>`).join('')}</tr>`;
const wide = (name) => `<div class="rl-ratio" data-rl-ratio="21x9">${photo(name, 640, 427)}</div>`;

export const MINIS = {
  // Actions and forms
  button: stack(3, row(solid('Send order'), button('Save draft')), row(button('Remove', 'data-rl-tone="alert"'), button('Small', 'data-rl-size="small"'))),
  'button-group': `<div class="rl-button-group"><button class="rl-button" aria-pressed="true">Left</button><button class="rl-button" aria-pressed="false">Center</button><button class="rl-button" aria-pressed="false">Right</button></div>`,
  form: stack(3, field('Work email', input('ana@harbor.test')), row(solid('Sign in'), '<button type="button" class="rl-button">Cancel</button>')),
  combobox: stack(2, field('Time zone', '<select class="rl-input"><option>Lisbon, UTC+0</option></select>'), row('<span class="rl-pill">Ana</span>', '<span class="rl-pill">Luis</span>', '<span class="rl-pill">Paola</span>')),
  datepicker: `<div class="rl-surface rl-calendar"><table><tbody><tr>${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => `<td>${d}</td>`).join('')}</tr>${week(9, [12])}${week(16, [])}</tbody></table></div>`,
  stepper: stack(3, '<strong>Step 2 of 3</strong>', '<progress max="3" value="2"></progress>', field('Phone', input('612 345 678')), row(button('Back', 'data-rl-size="small"'), solid('Next', 'data-rl-size="small"'))),

  // Navigation
  navbar: `<div class="rl-surface rl-p-3">${between('<span class="rl-brand">Harbor</span>', `<span class="rl-row rl-gap-3 rl-text-sm"><strong>Routes</strong><span>Prices</span></span>`, solid('Book', 'data-rl-size="small"'))}</div>`,
  navigation: `<div class="rl-row rl-gap-2">${button('1')}<button class="rl-button" aria-pressed="true">2</button>${button('3')}${button('4')}</div>`,
  breadcrumb: '<ol class="rl-row rl-trail"><li><u>Shop</u></li><li><u>Coats</u></li><li aria-current="page">Ridge anorak</li></ol>',
  tabs: stack(3, '<div class="rl-segmented"><button class="rl-button" aria-pressed="true">Day</button><button class="rl-button" aria-pressed="false">Week</button><button class="rl-button" aria-pressed="false">Month</button></div>', '<p>Three deployments this week, none failed.</p>'),
  steps: '<ol class="rl-steps"><li>Bag</li><li>Address</li><li aria-current="step">Payment</li><li>Review</li></ol>',
  scrollspy: '<div class="rl-toc"><strong>On this page</strong><a>Arrival</a><a aria-current="location">Noise</a><a>Leaving</a></div>',
  'skip-link': stack(3, row(solid('Skip to content'), '<kbd class="rl-kbd">Tab</kbd>'), '<div class="rl-skeleton"></div><div class="rl-skeleton"></div>'),

  // Overlays and messages
  dialog: `<div class="rl-surface rl-stack rl-gap-3" data-rl-level="3">${between('<strong>Delete the server?</strong>', icon('close'))}<div class="rl-row">${button('Delete', 'data-rl-emphasis="solid" data-rl-tone="alert"')}${button('Keep it')}</div></div>`,
  popover: stack(2, row(button(`Actions${icon('chevron-down', 16)}`)), `<div class="rl-surface rl-stack rl-gap-2 rl-p-3" data-rl-level="2"><span>Rename</span><span>Duplicate</span></div>`),
  tooltip: stack(2, '<span class="rl-surface rl-p-2 rl-text-sm" data-rl-theme="dark" data-rl-justify="start">Everyone sees it</span>', row(solid('Publish'))),
  command: `<div class="rl-surface rl-stack rl-gap-2 rl-p-3" data-rl-level="3">${between(`<span class="rl-row rl-gap-2">${icon('search')}<span>new bo</span></span>`, '<kbd class="rl-kbd">Ctrl K</kbd>')}<hr class="rl-rule"><strong>New board</strong><span class="rl-muted">New booking</span></div>`,
  notice: stack(2, '<div class="rl-notice" data-rl-tone="ok">Ana joined the team.</div>', '<div class="rl-notice" data-rl-tone="alert">The card was not accepted.</div>'),
  'toast-queue': stack(2, `<div class="rl-surface rl-p-3" data-rl-level="2">${between('<span>Backup finished</span>', '<strong>Open</strong>')}</div>`, `<div class="rl-surface rl-p-3" data-rl-level="3">${between('<span>The disk is full</span>', '<strong>Undo</strong>')}</div>`),
  extras: stack(3, `<div class="rl-row"><span class="rl-spinner"></span><span>Loading the list</span></div>`, `<div class="rl-pagination"><div class="rl-row rl-gap-2">${button('1')}${button('2')}${button('3')}</div></div>`),
  progress: stack(3, '<strong class="rl-text-sm">Uploading report.pdf, 64%</strong><progress max="100" value="64"></progress>', '<meter class="rl-meter" min="0" max="10" value="7"></meter>'),

  // Content
  accordion: '<div class="rl-accordion"><details open><summary>Returns</summary><p>Free for 30 days.</p></details><details><summary>Invoices</summary><p>By mail.</p></details></div>',
  carousel: stack(3, `<div class="rl-grid rl-gap-3" data-rl-cols="2">${wide('rest-room')}${wide('rest-fire')}</div>`, between(button('Previous', 'data-rl-size="small"'), button('Next', 'data-rl-size="small"'))),
  table: '<table class="rl-table"><thead><tr><th>Server</th><th data-rl-align="end">Latency</th></tr></thead><tbody><tr><td>api-eu-1</td><td data-rl-align="end">38 ms</td></tr><tr><td>api-us-2</td><td data-rl-align="end">61 ms</td></tr></tbody></table>',
  code: `<div class="rl-code"><div class="rl-code-head"><span>HTML</span>${icon('copy', 16)}</div><pre><code>&lt;kbd&gt;K&lt;/kbd&gt;</code></pre></div>`,
  media: wide('news-ferry'),
  content: stack(3, '<blockquote class="rl-quote">Made to be repaired.</blockquote>', '<hr class="rl-rule">', '<p class="rl-muted">A quote and a rule.</p>'),
  labels: stack(3, row('<span class="rl-badge" data-rl-tone="accent">New</span>', '<span class="rl-badge" data-rl-tone="alert">Last units</span>', '<span class="rl-pill">Wool</span>'), '<span class="rl-rating" data-rl-value="4"></span>'),

  // Applications
  'data-table': '<table class="rl-table"><thead><tr><th>Order</th><th>State</th></tr></thead><tbody><tr><td>1042</td><td><span class="rl-chip" data-rl-tone="ok">Paid</span></td></tr><tr><td>1041</td><td><span class="rl-chip" data-rl-tone="warn">Waiting</span></td></tr></tbody></table>',
  kanban: `<div class="rl-grid rl-gap-2" data-rl-cols="3">${[['To do', 2], ['Doing', 1], ['Done', 2]].map(([name, n]) => `<div class="rl-stack rl-gap-2"><strong class="rl-text-sm">${name}</strong>${'<div class="rl-surface rl-p-3"><div class="rl-skeleton"></div></div>'.repeat(n)}</div>`).join('')}</div>`,
  tree: stack(2, `<span class="rl-row rl-gap-2">${icon('folder-open')}site</span>`, `<span class="rl-row rl-gap-2 rl-px-6">${icon('folder')}images</span>`, `<span class="rl-row rl-gap-2 rl-px-6">${icon('file-code')}<strong>index.html</strong></span>`),
  'split-pane': `<div class="rl-surface rl-row rl-gap-4 rl-p-4"><div class="rl-stack rl-gap-2"><strong>Files</strong><span>March</span><span>April</span></div><span class="rl-vr"></span><div class="rl-stack rl-gap-2"><strong>March</strong><span class="rl-muted">14 files</span><span class="rl-muted">2.1 MB</span></div></div>`,
  screens: `<div class="rl-surface rl-stack rl-gap-3 rl-p-4">${'<div class="rl-metric"><span class="rl-metric-label">Orders today</span><span class="rl-metric-value">214 <span class="rl-delta" data-rl-tone="ok">+12</span></span></div>'}</div>`,

  // Blocks of a page
  patterns: `<div class="rl-card">${between('<strong>Down jacket</strong>', '<span>240</span>')}<span class="rl-muted">Six colors, repaired for life.</span><div class="rl-row">${solid('Add to bag', 'data-rl-size="small"')}</div></div>`,
  primitives: stack(2, '<span class="rl-display">Aa</span>', '<hr class="rl-rule">', '<div class="rl-row"><span class="rl-avatar">AR</span><span class="rl-avatar">MK</span></div>'),
  surfaces: '<div class="rl-grid rl-gap-3" data-rl-cols="3"><div class="rl-surface">1</div><div class="rl-surface" data-rl-level="2">2</div><div class="rl-surface" data-rl-level="3">3</div></div>',
  overlay: `<div class="rl-ratio rl-media" data-rl-ratio="21x9" data-rl-scrim="dark">${photo('news-lead', 640, 427)}<div class="rl-overlay"><strong>Over the picture</strong></div></div>`,
  'helper-classes': stack(3, `<span class="rl-icon-link">${icon('download')}Price list</span>`, '<div class="rl-row"><span>Lisbon</span><span class="rl-vr"></span><span>Porto</span></div>', '<p class="rl-truncate">One line that is too long for the box that holds it</p>'),

  // Stage and looks
  stage: `<div class="rl-stage" data-rl-cols="12">${mask('circle', 1, 'data-rl-span="6" data-rl-start="6" data-rl-row="1"')}<strong class="rl-display" data-rl-span="12" data-rl-start="1" data-rl-row="1" data-rl-layer="2">Tall<br>order</strong></div>`,
  marquee: `<div class="rl-marquee" data-rl-tilt="up"><div class="rl-marquee-track"><ul><li>Posters</li></ul></div></div>`,
  'case-study': `<div class="rl-grid rl-gap-4" data-rl-cols="2" data-rl-align="center"><div class="rl-ratio" data-rl-ratio="1x1">${photo('agency-sound', 640, 427)}</div>${stack(1, '<strong>Low Tide</strong>', '<span class="rl-muted">A radio station, 2026</span>')}</div>`,
  looks: `<div class="rl-grid rl-gap-2" data-rl-cols="2">${[['brutalist', 'Brutalist'], ['editorial-mag', 'Editorial'], ['kinetic', 'Kinetic'], ['glass-aurora', 'Aurora']].map(([slug, name]) => `<div class="rl-surface rl-p-3" data-rl-look="${slug}"><span class="rl-brand">${name}</span></div>`).join('')}</div>`,
  themes: `<div class="rl-grid rl-gap-2" data-rl-cols="2">${[['playful', 'Playful'], ['warm-craft', 'Craft'], ['dark-dev', 'Dev'], ['editorial', 'Serif']].map(([slug, name]) => `<div class="rl-surface rl-p-3" data-rl-look="${slug}"><span class="rl-brand">${name}</span></div>`).join('')}</div>`,

  // Motion
  motion: `<div class="rl-grid rl-gap-3" data-rl-cols="3"><div class="rl-surface" data-rl-level="1">${icon('cursor')}</div><div class="rl-surface" data-rl-level="3">${icon('cursor')}</div><div class="rl-surface" data-rl-level="1">${icon('cursor')}</div></div>`,
  'scroll-motion': `<div class="rl-grid rl-gap-3" data-rl-cols="3">${mask('circle', 1)}${mask('arch', 2)}${mask('circle', 4)}</div>`,
  'motion-module': '<strong class="rl-display">1,840</strong>',
};

// The cards of the Components page, in groups by what a person is looking for.
export const GROUPS = [
  ['forms', 'Actions and forms', 'What a person presses, writes in and chooses from.', ['button', 'button-group', 'form', 'combobox', 'datepicker', 'stepper']],
  ['pages', 'Blocks of a page', 'The header, the cards, the pictures and the surfaces they are on.', ['navbar', 'patterns', 'primitives', 'surfaces', 'media', 'overlay']],
  ['stage', 'Stage and looks', 'Large type, shapes and blocks over each other, in any of the looks.', ['stage', 'marquee', 'case-study', 'looks', 'themes']],
  ['apps', 'Applications', 'Tables, boards and figures for a screen that is open all day.', ['data-table', 'kanban', 'tree', 'split-pane', 'screens', 'table']],
  ['messages', 'Overlays and messages', 'What opens over the page, and what the page says back.', ['dialog', 'popover', 'tooltip', 'command', 'notice', 'toast-queue', 'extras', 'progress']],
  ['navigation', 'Navigation', 'How a person moves through a site and knows where they are.', ['tabs', 'steps', 'breadcrumb', 'navigation', 'scrollspy', 'skip-link']],
  ['content', 'Content', 'Text, code and what sits beside them.', ['accordion', 'carousel', 'code', 'content', 'labels', 'helper-classes']],
  ['motion', 'Motion', 'Effects by attribute, all off with reduced motion.', ['motion', 'scroll-motion', 'motion-module']],
];

export const mini = (name) => `<div class="mini" inert aria-hidden="true">${MINIS[name]}</div>`;
// Three cards in a line, two on a tablet: the ones of the last line share what is left.
export const span = (i, count) => {
  const last = (columns) => 12 / (i >= count - (count % columns) ? count % columns : columns);
  return `data-rl-span="12 sm:${last(2)} lg:${last(3)}"`;
};
