// Ranks pages for a query. Every term has to appear; the title weighs most, then headings.
export function search(index, query) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return index
    .map((page) => {
      const fields = [[page.title, 100], [page.headings, 10], [page.text, 1]].map(([value, weight]) => [value.toLowerCase(), weight]);
      let score = 0;
      for (const term of terms) {
        const found = fields.filter(([value]) => value.includes(term));
        if (!found.length) return null;
        score += found[0][1];
      }
      return { ...page, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, 8);
}

// The ARIA combobox pattern with a listbox popup: focus stays in the input, arrows move the selection.
export function initSearch(input, list, status, indexUrl) {
  let index;
  let results = [];
  let active = -1;

  const select = (next) => {
    active = next;
    [...list.children].forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
    if (active < 0) input.removeAttribute('aria-activedescendant');
    else input.setAttribute('aria-activedescendant', list.children[active].id);
  };
  const close = () => {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    select(-1);
  };
  const render = () => {
    list.replaceChildren(...results.map((page, i) => {
      const option = document.createElement('li');
      option.id = `search-option-${i}`;
      option.setAttribute('role', 'option');
      option.textContent = page.title;
      // mousedown would move focus off the input and close the list before the click lands.
      option.addEventListener('mousedown', (event) => event.preventDefault());
      option.addEventListener('click', () => location.assign(page.url));
      return option;
    }));
    list.hidden = !results.length;
    input.setAttribute('aria-expanded', String(!list.hidden));
    status.textContent = input.value.trim() ? `${results.length} results` : '';
    select(results.length ? 0 : -1);
  };

  input.addEventListener('input', async () => {
    index ??= await (await fetch(indexUrl)).json();
    results = search(index, input.value);
    render();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (list.hidden) input.value = '';
      close();
      return;
    }
    if (list.hidden) return;
    if (event.key === 'ArrowDown') select((active + 1) % results.length);
    else if (event.key === 'ArrowUp') select((active - 1 + results.length) % results.length);
    else if (event.key === 'Enter') location.assign(results[active].url);
    else return;
    event.preventDefault();
  });
  input.addEventListener('blur', close);
}
