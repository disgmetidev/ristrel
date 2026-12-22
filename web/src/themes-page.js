// The themes page: the chips of each example show its content in another theme, and the card follows the theme on show.
const data = JSON.parse(document.getElementById('tx-data').textContent);
const said = document.getElementById('said');

for (const example of document.querySelectorAll('.tx')) {
  const stage = example.querySelector('.tx-stage');
  const card = example.querySelector('.tx-card');
  const chips = [...example.querySelectorAll('[data-look]')];
  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const look = data[chip.dataset.look];
      stage.dataset.rlLook = chip.dataset.look;
      for (const other of chips) other.setAttribute('aria-pressed', String(other === chip));
      card.querySelector('.tx-card-name').innerHTML = `<strong></strong> <span><code></code></span>`;
      card.querySelector('strong').textContent = look.title;
      card.querySelector('code').textContent = `data-rl-look="${chip.dataset.look}"`;
      card.querySelector('.tx-facts').replaceChildren(...look.rows.map(([name, value]) => {
        const row = document.createElement('div');
        row.append(Object.assign(document.createElement('dt'), { textContent: name }), Object.assign(document.createElement('dd'), { textContent: value }));
        return row;
      }));
      card.querySelector('.rl-code code').textContent = look.css;
      card.querySelector('[data-copy]').setAttribute('aria-label', `Copy CSS of the ${look.title} theme`);
      card.querySelector('.rl-code pre').setAttribute('aria-label', `CSS of the ${look.title} theme`);
      card.querySelector('.tx-link a').href = card.querySelector('.tx-link a').href.split('#')[0] + look.link;
      said.textContent = `${example.querySelector('h3').textContent} example shown in the ${look.title} theme`;
    });
  }
}
