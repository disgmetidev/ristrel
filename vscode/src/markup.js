// Reads names out of source text. Pure functions of text and offset, so they run without VS Code.
const QUOTES = '"\'`';
const STOP = '\\w$@{}*-';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\:]/g, '\\$&');
const attributePattern = (names) => new RegExp(`(?<![\\w-])(?:${[...names].sort((a, b) => b.length - a.length).map(escapeRegex).join('|')})\\s*=\\s*`, 'g');

// The string parts of an attribute value that starts at `from`: the whole value for class="a b",
// each quoted string for className={"a"} or :class="['a']". A region is `open` when the text ends inside it.
function valueRegions(text, from, limit = text.length) {
  const first = text[from];
  const regions = [];
  let inner = null;
  let sawInner = false;
  let depth = first === '{' ? 1 : 0;
  if (!QUOTES.includes(first) && first !== '{') return { regions, closed: true };

  for (let i = from + 1; i < limit; i++) {
    const c = text[i];
    if (inner) {
      if (c === inner.quote) {
        regions.push({ start: inner.start, end: i, open: false });
        inner = null;
      }
      continue;
    }
    if (depth) {
      if (QUOTES.includes(c)) { inner = { quote: c, start: i + 1 }; sawInner = true; }
      else if (c === '{') depth++;
      else if (c === '}' && --depth === 0) return { regions, closed: true };
    } else if (c === first) {
      if (!sawInner) regions.push({ start: from + 1, end: i, open: false });
      return { regions, closed: true };
    } else if (QUOTES.includes(c)) {
      inner = { quote: c, start: i + 1 };
      sawInner = true;
    }
  }
  if (inner) regions.push({ start: inner.start, end: limit, open: true });
  else if (!depth && !sawInner) regions.push({ start: from + 1, end: limit, open: true });
  return { regions, closed: false };
}

// The class name being typed at `offset`, when the cursor is inside a class attribute.
function classContext(text, offset, attributes) {
  const from = Math.max(0, offset - 4000);
  const found = [...text.slice(from, offset).matchAll(attributePattern(attributes))].pop();
  if (!found) return null;
  const { regions } = valueRegions(text, from + found.index + found[0].length, offset);
  const open = regions.find((region) => region.open);
  if (!open) return null;
  const typed = text.slice(open.start, offset);
  const prefix = typed.slice(typed.search(/\S*$/));
  return { prefix, start: offset - prefix.length };
}

// Class tokens that start with rl- in every closed class attribute. Tokens with a template hole are skipped.
function classOccurrences(text, attributes) {
  const found = [];
  for (const match of text.matchAll(attributePattern(attributes))) {
    const { regions } = valueRegions(text, match.index + match[0].length);
    for (const region of regions.filter((item) => !item.open)) {
      for (const token of text.slice(region.start, region.end).matchAll(/\S+/g)) {
        if (/^rl-[a-z0-9-]*$/.test(token[0])) {
          const start = region.start + token.index;
          found.push({ kind: 'class', name: token[0], start, end: start + token[0].length });
        }
      }
    }
  }
  return found;
}

function propertyOccurrences(text) {
  return [...text.matchAll(new RegExp(`(?<![\\w-])--rl-[a-z0-9-]+(?![${STOP}])`, 'g'))]
    .map((m) => ({ kind: 'property', name: m[0], start: m.index, end: m.index + m[0].length }));
}

function attributeOccurrences(text) {
  const found = [];
  for (const m of text.matchAll(new RegExp(`(?<![\\w-])(data-rl-[a-z0-9-]+)(?![${STOP}])(?:\\s*=\\s*(["'])([^"'\\n]*)\\2)?`, 'g'))) {
    found.push({ kind: 'attribute', name: m[1], start: m.index, end: m.index + m[1].length });
    const value = m[3];
    if (value && !/[{}$<>@]/.test(value)) {
      const start = m.index + m[0].length - 1 - value.length;
      // Some values are lists by size, such as "1 sm:2 lg:4": each part is one name.
      for (const part of value.matchAll(/\S+/g)) found.push({ kind: 'value', name: part[0], attribute: m[1], start: start + part.index, end: start + part.index + part[0].length });
    }
  }
  return found;
}

function occurrences(text, attributes) {
  return [...classOccurrences(text, attributes), ...attributeOccurrences(text), ...propertyOccurrences(text)];
}

// What the cursor is completing: a class, a data attribute name, a data attribute value or a custom property.
function completionContext(text, offset, { attributes, cssLike }) {
  const line = text.slice(text.lastIndexOf('\n', offset - 1) + 1, offset);
  const classes = classContext(text, offset, attributes);
  if (classes) return { kind: 'class', ...classes };

  const value = line.match(/(?<![\w-])(data-rl-[a-z0-9-]+)\s*=\s*(["'])([^"']*)$/);
  if (value) {
    const prefix = value[3].match(/\S*$/)[0];
    return { kind: 'value', attribute: value[1], prefix, start: offset - prefix.length };
  }

  const property = line.match(/(?<![\w-])(-{1,2}[\w-]*)$/);
  if (property && property[1].startsWith('--') && '--rl-'.startsWith(property[1].slice(0, 5)) && (property[1].length > 2 || cssLike || /var\(\s*-*$/.test(line))) {
    return { kind: 'property', prefix: property[1], start: offset - property[1].length };
  }

  if (cssLike) {
    const selector = line.match(/\.(rl-[\w-]*)$/);
    if (selector) return { kind: 'class', prefix: selector[1], start: offset - selector[1].length };
  }

  const name = line.match(/(?<![\w-])(data-[\w-]*)$/);
  if (name && insideTag(text, offset - name[1].length)) return { kind: 'attribute', prefix: name[1], start: offset - name[1].length };
  return null;
}

// True when `offset` is between < and > of an opening tag, outside any quoted value.
function insideTag(text, offset) {
  const open = text.lastIndexOf('<', offset - 1);
  if (open < 0 || text[open + 1] === '/' || !/[A-Za-z]/.test(text[open + 1] ?? '')) return false;
  let quote = null;
  for (let i = open; i < offset; i++) {
    const c = text[i];
    if (quote) { if (c === quote) quote = null; } else if (c === '"' || c === "'") quote = c;
    else if (c === '>') return false;
  }
  return !quote;
}

// The identifier under a column of one line: rl-button, --rl-space-2, data-rl-tone.
function symbolAt(line, column) {
  const word = /[\w-]/;
  let start = column;
  let end = column;
  while (start > 0 && word.test(line[start - 1])) start--;
  while (end < line.length && word.test(line[end])) end++;
  const symbol = line.slice(start, end);
  return /^(?:rl-|--rl-|data-rl-)[a-z0-9-]*[a-z0-9]$/.test(symbol) ? { symbol, start, end } : null;
}

module.exports = { classContext, completionContext, occurrences, symbolAt, valueRegions, insideTag };
