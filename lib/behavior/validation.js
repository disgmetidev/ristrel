// Connects native constraint validation to visible messages and ARIA.
let count = 0;

// The browser's validationMessage follows the browser language, not the page, so it is not used.
const DEFAULT_MESSAGES = {
  valueMissing: 'Complete this field.',
  typeMismatch: 'Enter a value in the expected format.',
  patternMismatch: 'Enter a value in the expected format.',
  tooShort: 'This value is too short.',
  tooLong: 'This value is too long.',
  rangeUnderflow: 'This value is too low.',
  rangeOverflow: 'This value is too high.',
  stepMismatch: 'This value is not one of the allowed steps.',
  badInput: 'Enter a valid value.',
};

function messageFor(control, messages) {
  // Text passed to setCustomValidity was written by the application.
  if (control.validity.customError) return control.validationMessage;
  const reason = Object.keys(DEFAULT_MESSAGES).find((key) => control.validity[key]);
  return control.dataset.rlMessage || messages[reason];
}

const describedBy = (control) => (control.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);

function setDescribedBy(control, ids) {
  if (ids.length) control.setAttribute('aria-describedby', ids.join(' '));
  else control.removeAttribute('aria-describedby');
}

function show(control, invalid, messages) {
  const message = control.closest('.rl-field')?.querySelector('.rl-error');
  if (invalid) control.setAttribute('aria-invalid', 'true');
  else control.removeAttribute('aria-invalid');
  if (!message) return;

  message.id ||= `rl-error-${++count}`;
  message.textContent = invalid ? messageFor(control, messages) : '';
  const others = describedBy(control).filter((id) => id !== message.id);
  setDescribedBy(control, invalid ? [...others, message.id] : others);
}

// Shows the messages of these controls and returns the first one that is not valid. A form in steps asks this for each step.
export function check(controls, messages) {
  const own = controls.filter((control) => control.willValidate);
  for (const control of own) show(control, !control.validity.valid, { ...DEFAULT_MESSAGES, ...messages });
  return own.find((control) => !control.validity.valid);
}

const controlsOf = (form) => [...form.elements].filter((control) => control.willValidate);

export function initValidation(root = globalThis.document, options = {}) {
  if (!root) return () => {};
  const messages = { ...DEFAULT_MESSAGES, ...options.messages };
  const controller = new AbortController();
  const { signal } = controller;
  const forms = [...root.querySelectorAll('form[data-rl-validate]')];
  const changed = new WeakSet();

  // A field stays quiet until the user has edited it or tried to submit.
  const onInput = ({ target }) => {
    changed.add(target);
    if (target.getAttribute('aria-invalid') === 'true') show(target, !target.validity.valid, messages);
  };

  for (const form of forms) {
    form.noValidate = true;
    form.addEventListener('input', onInput, { signal });
    form.addEventListener('change', onInput, { signal });
    form.addEventListener('focusout', ({ target }) => {
      if (target.willValidate && changed.has(target)) show(target, !target.validity.valid, messages);
    }, { signal });
    form.addEventListener('submit', (event) => {
      const first = check(controlsOf(form), messages);
      if (!first) return;
      event.preventDefault();
      first.focus();
    }, { signal });
    form.addEventListener('reset', () => {
      for (const control of controlsOf(form)) {
        changed.delete(control);
        show(control, false);
      }
    }, { signal });
  }

  return () => {
    controller.abort();
    for (const form of forms) form.noValidate = false;
  };
}
