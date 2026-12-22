import { read, save } from './lib.js';

const components = ['alert', 'button', 'carousel', 'collapse', 'dropdown', 'modal', 'offcanvas', 'popover', 'scrollspy', 'tab', 'toast', 'tooltip'];

const report = components.map((name) => {
  const source = read(`js/src/${name}.js`);
  const matches = (pattern) => [...new Set([...source.matchAll(pattern)].map((m) => m[1]))].sort();
  return {
    component: name,
    handlesKeys: /keydown|keyup/i.test(source),
    ariaAndRoleNames: matches(/['"](aria-[a-z]+|role)['"]/g),
    usesInert: /\binert\b/.test(source),
    respectsReducedMotion: /prefers-reduced-motion|matchMedia/.test(source),
  };
});

save('js-source', report);
