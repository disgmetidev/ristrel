// A form in steps: one fieldset at a time, and the next one only when the fields of this one are valid. Without this module it is one long
// form. The messages are those of validation.js. rl:change on the form, with { index, id }.
import { emit, expose } from './emit.js';
import { idOf } from './parts.js';
import { check } from './validation.js';

function enhance(form, messages, signal) {
  const steps = [...form.querySelectorAll('.rl-step')];
  const marks = [...form.querySelectorAll('.rl-steps > li')];
  if (steps.length < 2) return () => {};
  const buttons = [...form.querySelectorAll('[data-rl-go]')];
  const submits = [...form.querySelectorAll('button[type="submit"], button:not([type])')];
  let index = 0;
  const controls = (step) => [...step.querySelectorAll('input, select, textarea')];
  const draw = () => {
    steps.forEach((step, i) => { step.hidden = i !== index; });
    marks.forEach((mark, i) => { if (i === index) mark.setAttribute('aria-current', 'step'); else mark.removeAttribute('aria-current'); });
    for (const button of buttons) button.hidden = button.dataset.rlGo === 'prev' ? index === 0 : index === steps.length - 1;
    for (const button of submits) button.hidden = index < steps.length - 1;
  };
  const go = (to) => {
    const next = Math.min(Math.max(to, 0), steps.length - 1);
    // Every step on the way has to be valid; going back never asks.
    for (let i = index; i < next; i += 1) {
      const bad = check(controls(steps[i]), messages);
      if (!bad) continue;
      if (i !== index) { index = i; draw(); }
      bad.focus();
      return false;
    }
    if (next === index) return true;
    index = next;
    draw();
    // The focus goes to the title of the step, or it would stay on a button that is gone. Reading the size draws the step first:
    // Firefox does not focus a legend that has no box yet.
    const title = steps[index].querySelector('legend, h2, h3') ?? steps[index];
    title.tabIndex = -1;
    title.getBoundingClientRect();
    title.focus();
    emit(form, 'change', { index, id: idOf(steps[index], 'step') });
    return true;
  };
  const written = marks.map((mark) => mark.getAttribute('aria-current'));
  form.noValidate = true;
  for (const button of buttons) button.addEventListener('click', () => go(index + (button.dataset.rlGo === 'prev' ? -1 : 1)), { signal });
  // Enter in a field sends the form: before the last step it goes to the next one.
  form.addEventListener('submit', (event) => {
    if (index < steps.length - 1) { event.preventDefault(); event.stopImmediatePropagation(); go(index + 1); return; }
    const bad = steps.findIndex((step) => controls(step).some((control) => control.willValidate && !control.validity.valid));
    if (bad < 0) return;
    event.preventDefault();
    if (bad !== index) { index = bad; draw(); }
    check(controls(steps[bad]), messages)?.focus();
  }, { signal, capture: true });
  form.addEventListener('reset', () => { index = 0; draw(); }, { signal });
  draw();
  const undo = expose(form, { next: () => go(index + 1), previous: () => go(index - 1), select: go });
  return () => { undo(); for (const element of [...steps, ...submits]) element.hidden = false; for (const button of buttons) button.hidden = true; marks.forEach((mark, i) => { if (written[i] === null) mark.removeAttribute('aria-current'); else mark.setAttribute('aria-current', written[i]); }); };
}

export function initStepper(root = globalThis.document, { messages } = {}) {
  if (!root) return () => {};
  const controller = new AbortController();
  const undo = [...root.querySelectorAll('form.rl-stepper')].map((form) => enhance(form, messages, controller.signal));
  return () => { controller.abort(); undo.forEach((remove) => remove()); };
}
