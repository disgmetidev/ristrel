// Button playground: the choices set the state, and one function writes the button that is drawn and the code that is printed.
import { buttonMarkup, DEFAULTS, CHOICES } from './playground.js';

const $ = (id) => document.getElementById(id);
const sprite = `${document.documentElement.dataset.base}assets/icons.svg`;
const state = { ...DEFAULTS };

function show() {
  $('pg-preview').innerHTML = buttonMarkup(state, sprite);
  $('pg-code').textContent = buttonMarkup(state, 'icons.svg');
}
for (const key of Object.keys(CHOICES)) {
  $(`pg-${key}`).addEventListener('change', (e) => { state[key] = e.target.value; show(); });
}
$('pg-label').addEventListener('input', (e) => { state.label = e.target.value; show(); });
show();
