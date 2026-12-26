// The Markdown that docs/ uses: headings, paragraphs, lists, tables, fences and inline marks.
export const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export const slug = (text) => text.toLowerCase().replace(/[`*]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// `link` turns a Markdown href into a site URL, or returns null for a page the site does not publish.
function inline(text, link) {
  const code = [];
  // Code spans come out first so that their content is never read as a mark or a link.
  let out = escape(text.replace(/`([^`]+)`/g, (_, span) => `\u0000${code.push(span) - 1}\u0000`));
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const url = link(href);
    return url === null ? label : `<a href="${url}">${label}</a>`;
  });
  out = out.replace(/(^|[\s(])(https?:\/\/[^\s<]+[^\s<).,:])/g, '$1<a href="$2">$2</a>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${escape(code[i])}</code>`);
}

const cells = (row) => row.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((cell) => cell.trim().replaceAll('\\|', '|'));

export function table(head, rows, label) {
  return `<div role="region" tabindex="0" aria-label="${escape(label)}"><table class="rl-table"><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows
    .map((row) => `<tr>${row.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

export function codeBlock(code, label) {
  return `<div class="code"><pre tabindex="0" aria-label="${escape(label)}"><code>${escape(code)}</code></pre></div>`;
}

export function markdown(source, link = (href) => href, shift = 0, code = codeBlock) {
  const lines = source.replaceAll('\r\n', '\n').split('\n');
  const out = [];
  const ids = new Map();
  const headings = [];
  let heading = 'Table';
  let tables = 0;
  const blocks = new Map();
  const id = (text) => {
    const base = slug(text);
    const n = ids.get(base) ?? 0;
    ids.set(base, n + 1);
    return n ? `${base}-${n + 1}` : base;
  };
  const listItem = /^(\s*)(?:-|\d+\.) /;

  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (!line.trim()) { i += 1; continue; }
    if (line.startsWith('```')) {
      const body = [];
      const language = line.slice(3).trim();
      for (i += 1; i < lines.length && !lines[i].startsWith('```'); i += 1) body.push(lines[i]);
      i += 1;
      // Two blocks under one title need two names: each one is a region of the page.
      const n = (blocks.get(heading) ?? 0) + 1;
      blocks.set(heading, n);
      const name = n > 1 ? `${heading}, ${n}` : heading;
      out.push(code(body.join('\n'), code === codeBlock ? `Code, ${name}` : name, language));
      continue;
    }
    const title = line.match(/^(#{1,4}) (.+)$/);
    if (title) {
      const level = Math.min(title[1].length + shift, 4);
      heading = title[2].replace(/[`*]/g, '');
      const anchor = id(title[2]);
      headings.push({ level, id: anchor, text: heading });
      out.push(`<h${level} id="${anchor}">${inline(title[2], link)}</h${level}>`);
      i += 1;
      continue;
    }
    if (line.startsWith('|') && /^\|[\s:|-]+\|$/.test(lines[i + 1]?.trim() ?? '')) {
      const head = cells(line).map((c) => inline(c, link));
      const rows = [];
      for (i += 2; i < lines.length && lines[i].startsWith('|'); i += 1) rows.push(cells(lines[i]).map((c) => inline(c, link)));
      tables += 1;
      out.push(table(head, rows, `${heading}, table ${tables}`));
      continue;
    }
    if (line.startsWith('> ')) {
      const quoted = [];
      for (; i < lines.length && lines[i].startsWith('> '); i += 1) quoted.push(lines[i].slice(2));
      out.push(`<p class="rl-notice">${inline(quoted.join(' '), link)}</p>`);
      continue;
    }
    if (listItem.test(line)) {
      const tag = /^\s*\d/.test(line) ? 'ol' : 'ul';
      const items = [];
      for (; i < lines.length && (listItem.test(lines[i]) || /^\s+\S/.test(lines[i])); i += 1) {
        if (listItem.test(lines[i])) items.push(lines[i].replace(listItem, ''));
        else items[items.length - 1] += ` ${lines[i].trim()}`;
      }
      out.push(`<${tag}>${items.map((item) => `<li>${inline(item, link)}</li>`).join('')}</${tag}>`);
      continue;
    }
    const paragraph = [line];
    for (i += 1; i < lines.length && lines[i].trim() && !/^(#{1,4} |```|\||> )/.test(lines[i]) && !listItem.test(lines[i]); i += 1) paragraph.push(lines[i]);
    out.push(`<p>${inline(paragraph.join(' '), link)}</p>`);
  }
  return { html: out.join('\n'), headings };
}
