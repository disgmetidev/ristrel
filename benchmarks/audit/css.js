import postcss from 'postcss';
import selectorParser from 'postcss-selector-parser';
import { read, save } from './lib.js';

const COLOR_LITERAL = /#[0-9a-f]{3,8}\b|\b(rgb|hsl)a?\(\s*\d/i;
const PHYSICAL = /^(margin|padding|border)-(left|right)\b|^(left|right)$|^border-(top|bottom)-(left|right)-radius$/;
const LOGICAL = /-(inline|block)(-|$)|^inset-|^border-(start|end)-(start|end)-radius$/;

const add = (a, b) => a.map((value, i) => value + b[i]);
const compare = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
const highest = (nodes) => nodes.map(specificity).sort(compare).at(-1) ?? [0, 0, 0];

function specificity(selector) {
  return selector.nodes.reduce((total, node) => {
    if (node.type === 'id') return add(total, [1, 0, 0]);
    if (node.type === 'class' || node.type === 'attribute') return add(total, [0, 1, 0]);
    if (node.type === 'tag') return add(total, [0, 0, 1]);
    if (node.type !== 'pseudo') return total;
    if (node.value === ':where') return total;
    if ([':not', ':is', ':has'].includes(node.value)) return add(total, highest(node.nodes));
    const isElement = node.value.startsWith('::') || [':before', ':after'].includes(node.value);
    return add(total, isElement ? [0, 0, 1] : [0, 1, 0]);
  }, [0, 0, 0]);
}

export function analyze(css) {
  const tree = postcss.parse(css);
  const classes = new Set();
  const properties = new Set();
  const specificities = {};
  const atRules = {};
  let selectors = 0;
  let max = [0, 0, 0];
  let maxSelector = '';
  const count = { rules: 0, declarations: 0, important: 0, colorLiterals: 0, physical: 0, logical: 0 };

  tree.walkAtRules((rule) => {
    const key = rule.name === 'media' || rule.name === 'container' ? `${rule.name} ${rule.params}` : rule.name;
    atRules[key] = (atRules[key] ?? 0) + 1;
  });
  tree.walkRules((rule) => {
    if (rule.parent.type === 'atrule' && rule.parent.name.endsWith('keyframes')) return;
    count.rules += 1;
    selectorParser((list) => {
      for (const selector of list.nodes) {
        selectors += 1;
        selector.walkClasses((node) => classes.add(node.value));
        const value = specificity(selector);
        specificities[value.join(',')] = (specificities[value.join(',')] ?? 0) + 1;
        if (compare(value, max) > 0) {
          max = value;
          maxSelector = String(selector).trim();
        }
      }
    }).processSync(rule.selector);
  });
  tree.walkDecls((decl) => {
    count.declarations += 1;
    if (decl.important) count.important += 1;
    if (decl.prop.startsWith('--')) {
      properties.add(decl.prop);
      return;
    }
    if (COLOR_LITERAL.test(decl.value)) count.colorLiterals += 1;
    if (PHYSICAL.test(decl.prop)) count.physical += 1;
    if (LOGICAL.test(decl.prop)) count.logical += 1;
  });

  return {
    ...count,
    selectors,
    classes: classes.size,
    gridClasses: [...classes].filter((name) => /^(col|offset|row-cols|g|gx|gy)(-|$)/.test(name)).length,
    customProperties: properties.size,
    maxSpecificity: max.join(','),
    maxSelector,
    specificities,
    atRules,
  };
}

function themeCoupling(css) {
  const tree = postcss.parse(css);
  let primaryLiterals = 0;
  let primaryReferences = 0;
  let buttonVariantDeclarations = 0;
  tree.walkDecls((decl) => {
    if (decl.prop !== '--bs-primary' && /#0d6efd|13,\s*110,\s*253/i.test(decl.value)) primaryLiterals += 1;
    if (/var\(--bs-primary(-rgb)?\b/.test(decl.value)) primaryReferences += 1;
    if (decl.parent.selector === '.btn-primary') buttonVariantDeclarations += 1;
  });
  return { primaryLiterals, primaryReferences, buttonVariantDeclarations };
}

save('css', {
  themeCoupling: themeCoupling(read('dist/css/bootstrap.css')),
  full: analyze(read('dist/css/bootstrap.css')),
  grid: analyze(read('dist/css/bootstrap-grid.css')),
  utilities: analyze(read('dist/css/bootstrap-utilities.css')),
  rtl: analyze(read('dist/css/bootstrap.rtl.css')),
});
