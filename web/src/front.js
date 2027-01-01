// The areas of the site, each with its own ground and its own edge, and the band that opens the first page of each one.
// The ground is the same on that band and on the home page.
export const AREAS = {
  docs: { icon: 'file-text', ground: 'data-rl-fill="accent"', cut: 'diagonal' },
  examples: { icon: 'code', ground: 'data-rl-tint="1"', cut: 'diagonal-down' },
  components: { icon: 'boxes', ground: 'data-rl-tint="2"', cut: 'curve' },
  icons: { icon: 'grid', ground: 'data-rl-tint="4"' },
  recipes: { icon: 'layout', ground: 'data-rl-tint="3"', cut: 'diagonal' },
  changelog: { icon: 'history', ground: 'data-rl-fill="plane"', cut: 'diagonal-down' },
  tools: { icon: 'sliders', ground: 'data-rl-fill="plane"', cut: 'curve' },
};

export const front = (area, { title, lead, aside = '', more = '', size = 'small' }) => `<section class="rl-band" ${AREAS[area].ground} ${AREAS[area].cut ? `data-rl-cut="${AREAS[area].cut}" ` : ''}data-rl-size="${size}" aria-labelledby="front">
<div class="rl-grid rl-gap-8" data-rl-cols="12" data-rl-align="center">
<div class="rl-stack" data-rl-span="12 md:${aside ? 7 : 12}"><h1 class="rl-display" id="front">${title}</h1><p class="rl-lead">${lead}</p>${more}</div>
${aside && `<div class="rl-hide-md-down" data-rl-span="12 md:5">${aside}</div>`}
</div>
</section>`;

// The head of a group of cards: how many there are, its name and what is in it. The four tints go in turn, so each group is found from afar.
export const groupHead = (id, name, text, count, i) => `<div class="rl-surface rl-row rl-gap-6" data-rl-tint="${(i % 4) + 1}"><span class="rl-display">${count}</span><div class="rl-stack rl-gap-2"><h2 id="${id}">${name}</h2><p>${text}</p></div></div>`;

// The top of a page inside an area: where it is, its title, its first paragraph and, for a component, its drawing and the files it needs.
// The color is the one of its group.
export const opening = (tint, { trail, title, lead = '', needs = [], drawing = '' }) => `<header class="rl-surface" data-rl-tint="${tint}">
<div class="rl-grid rl-gap-6" data-rl-cols="12" data-rl-align="center">
<div class="rl-stack rl-gap-3" data-rl-span="12 ${drawing ? 'md:7' : ''}"><nav aria-label="Breadcrumb"><ol class="rl-row rl-trail rl-text-sm">${trail.map(([label, href]) => `<li>${href ? `<a href="${href}">${label}</a>` : label}</li>`).join('')}</ol></nav>
<h1 class="rl-display">${title}</h1>${lead && `<p class="rl-lead">${lead}</p>`}${needs.length ? `<p class="rl-text-sm">Needs ${needs.map((file) => `<code>${file}</code>`).join(', ')}</p>` : ''}</div>
${drawing && `<div class="rl-surface rl-hide-md-down" data-rl-span="12 md:5" data-rl-level="2" data-rl-theme="light" inert aria-hidden="true">${drawing}</div>`}
</div></header>`;
