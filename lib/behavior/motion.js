// Motion that needs a script, apart from init(): type that enters by letters, words or lines, a number that counts, a scene that waits until it
// is seen, a mark that follows the pointer and a transition between two pages. With reduced motion none of it runs and the page is as written.
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const hiddenText = (owner, text) => Object.assign(owner.createElement('span'), { className: 'rl-visually-hidden', textContent: text });

// Runs once, when the element is in the window.
function whenSeen(element, run) {
  const watcher = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    watcher.disconnect();
    run();
  });
  watcher.observe(element);
  return () => watcher.disconnect();
}

// Only text and <br>: an element with a link or a mark inside keeps its markup and is left as it is.
function splitText(element, kind) {
  const page = element.ownerDocument;
  const nodes = [...element.childNodes];
  if (nodes.some((node) => node.nodeType !== 3 && node.nodeName !== 'BR')) return null;
  const text = nodes.map((node) => (node.nodeType === 3 ? node.data : ' ')).join('').replace(/\s+/g, ' ').trim();
  const part = (content) => { const span = page.createElement('span'); span.style.display = 'inline-block'; span.append(content); return span; };
  const picture = page.createElement('span');
  picture.setAttribute('aria-hidden', 'true');
  const letters = new Intl.Segmenter(element.closest('[lang]')?.lang || undefined, { granularity: 'grapheme' });
  for (const node of nodes) {
    if (node.nodeName === 'BR') { picture.append(page.createElement('br')); continue; }
    for (const piece of node.data.split(/(\s+)/)) {
      if (!piece.trim()) { if (piece) picture.append(' '); continue; }
      // The letters of a word stay in one box, so a line never breaks inside a word.
      picture.append(kind === 'letters' ? part('') : part(piece));
      if (kind === 'letters') picture.lastChild.append(...[...letters.segment(piece)].map(({ segment }) => part(segment)));
    }
  }
  // A heading, a link or a button takes a name; other elements do not, so they get the text once more, out of sight.
  const named = element.matches('h1, h2, h3, h4, h5, h6, a[href], button, [role="heading"]');
  if (named) element.setAttribute('aria-label', text); else element.prepend(hiddenText(page, text));
  for (const node of nodes) node.remove();
  element.append(picture);
  const words = [...picture.children].filter((child) => child.localName === 'span');
  const units = kind === 'letters' ? words.flatMap((word) => [...word.children]) : words;
  const tops = [...new Set(words.map((word) => word.offsetTop))];
  return {
    units,
    order: (unit, i) => (kind === 'lines' ? tops.indexOf(unit.offsetTop) : i),
    restore() { element.replaceChildren(...nodes); if (named) element.removeAttribute('aria-label'); },
  };
}

// data-rl-split="letters", "words" or "lines". The text is put back as it was when the entry ends.
export function initSplit(root = globalThis.document) {
  if (!root || calm() || !globalThis.Intl?.Segmenter) return () => {};
  const undo = [...root.querySelectorAll('[data-rl-split]')].map((element) => {
    if (element.hasAttribute('aria-label') || element.hasAttribute('aria-labelledby')) return () => {};
    const kind = element.dataset.rlSplit || 'words';
    const split = splitText(element, kind);
    if (!split) return () => {};
    const step = { letters: 28, words: 70, lines: 120 }[kind] ?? 70;
    const moves = split.units.map((unit, i) => {
      const move = unit.animate([{ opacity: 0, transform: 'translateY(0.6em) rotate(4deg)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: Math.min(split.order(unit, i) * step, 1600), easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'backwards' });
      move.pause();
      return move;
    });
    let done = false;
    const end = () => { if (done) return; done = true; moves.forEach((move) => move.cancel()); split.restore(); };
    const stop = whenSeen(element, () => { moves.forEach((move) => move.play()); Promise.all(moves.map((move) => move.finished)).then(end, () => {}); });
    return () => { stop(); end(); };
  });
  return () => undo.forEach((remove) => remove());
}

// data-rl-count on a number: it counts from zero to what is written. The number is read as written, from the start.
export function initCount(root = globalThis.document, { ms = 1400 } = {}) {
  if (!root || calm()) return () => {};
  const undo = [...root.querySelectorAll('[data-rl-count]')].map((element) => {
    const text = element.textContent;
    const found = text.match(/\d[\d.,\s\u00a0]*\d|\d/)?.[0];
    if (!found || element.children.length) return () => {};
    const language = element.closest('[lang]')?.lang || undefined;
    const parts = new Intl.NumberFormat(language).formatToParts(1234567.8);
    const point = parts.find(({ type }) => type === 'decimal')?.value ?? '.';
    const [whole, rest = ''] = found.split(point);
    const total = Number(`${whole.replace(/\D/g, '')}.${rest.replace(/\D/g, '') || 0}`);
    const format = new Intl.NumberFormat(language, { minimumFractionDigits: rest.length, maximumFractionDigits: rest.length, useGrouping: /\D/.test(whole) });
    const page = element.ownerDocument;
    const picture = page.createElement('span');
    picture.setAttribute('aria-hidden', 'true');
    // The box keeps the width of the final number, so nothing beside it moves.
    Object.assign(picture.style, { display: 'inline-block', fontVariantNumeric: 'tabular-nums', minInlineSize: `${measure(element)}px` });
    const write = (value) => { picture.textContent = text.replace(found, format.format(value)); };
    write(0);
    element.replaceChildren(hiddenText(page, text), picture);
    let frame = 0;
    const end = () => { cancelAnimationFrame(frame); if (picture.isConnected) element.textContent = text; };
    const stop = whenSeen(element, () => {
      const from = performance.now();
      const tick = (now) => {
        const share = Math.min(1, Math.max(0, (now - from) / ms));
        if (share === 1) { end(); return; }
        write(total * (1 - (1 - share) ** 3));
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    return () => { stop(); end(); };
  });
  return () => undo.forEach((remove) => remove());
}
function measure(element) {
  const range = element.ownerDocument.createRange();
  range.selectNodeContents(element);
  return Math.ceil(range.getBoundingClientRect().width);
}

// An rl-sequence under the first window waits until it is seen. In the first window the stylesheet plays it alone.
export function initSequence(root = globalThis.document) {
  if (!root || calm()) return () => {};
  const undo = [...root.querySelectorAll('.rl-sequence')].map((scene) => {
    const play = () => scene.removeAttribute('data-rl-waiting');
    if (scene.getBoundingClientRect().top < innerHeight) return () => {};
    scene.setAttribute('data-rl-waiting', '');
    const stop = whenSeen(scene, play);
    return () => { stop(); play(); };
  });
  return () => undo.forEach((remove) => remove());
}

// data-rl-cursor on a block: a ring follows the pointer inside it. It is decoration, off unless the attribute is there, and only with a mouse.
export function initCursor(root = globalThis.document) {
  if (!root || calm() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  const blocks = [...root.querySelectorAll('[data-rl-cursor]')];
  if (!blocks.length) return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  const page = blocks[0].ownerDocument;
  const ring = page.createElement('span');
  ring.className = 'rl-cursor';
  ring.setAttribute('aria-hidden', 'true');
  ring.hidden = true;
  page.body.append(ring);
  for (const block of blocks) {
    block.addEventListener('pointermove', ({ clientX, clientY, target }) => {
      ring.hidden = false;
      ring.style.transform = `translate(${clientX}px, ${clientY}px) scale(${target.closest('a, button') ? 1.8 : 1})`;
    }, { signal, passive: true });
    block.addEventListener('pointerleave', () => { ring.hidden = true; }, { signal });
  }
  return () => { controller.abort(); ring.remove(); };
}

// A cross-fade between two pages of the same site. Both pages have to call it, from a script that runs before the first paint. A browser
// without view transitions changes the page as always.
export function initTransitions(root = globalThis.document) {
  if (!root?.adoptedStyleSheets || !('startViewTransition' in root)) return () => {};
  const sheet = new CSSStyleSheet();
  sheet.replaceSync('@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }');
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  return () => { root.adoptedStyleSheets = root.adoptedStyleSheets.filter((other) => other !== sheet); };
}

// The four that read attributes. initTransitions is called apart, because it changes how the site is navigated.
export function initMotion(root, options) {
  const cleanups = [initSplit, initCount, initSequence, initCursor].map((start) => start(root, options));
  return () => cleanups.forEach((cleanup) => cleanup());
}
