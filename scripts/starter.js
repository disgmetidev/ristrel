// The starter page is written once, in web/src/starter.html, and every copy is generated from it with the version of the package.
// Nothing here is typed by hand twice: the READMEs, the guides, llms.txt, llms-full.txt, AGENTS.md and the snippet of the extension
// are written from this file, and a test fails when one differs by a byte.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');
export const version = () => JSON.parse(read('packages/ristrel/package.json')).version;
export const starter = (v = version()) => read('web/src/starter.html').replaceAll('{{version}}', v);

export const MARKERS = ['<!-- starter:start -->', '<!-- starter:end -->'];
export const TARGETS = ['README.md', 'packages/ristrel/README.md', 'docs/getting-started.md', 'vscode/README.md'];
export const fenced = (v) => `\`\`\`html\n${starter(v)}\`\`\``;

export function withStarter(text, v) {
  const [start, end] = MARKERS;
  const from = text.indexOf(start);
  const to = text.indexOf(end);
  if (from < 0 || to < 0) throw new Error('a file has no starter markers');
  return `${text.slice(0, from + start.length)}\n${fenced(v)}\n${text.slice(to)}`;
}

// The same markup as the lines of a VS Code snippet.
export const snippetBody = (v) => starter(v).replace(/\n$/, '').split('\n');

export function writeStarter() {
  const v = version();
  const snippets = JSON.parse(read('vscode/snippets/ristrel.json'));
  snippets['Ristrel starter page'] = { prefix: 'rl-starter', description: `A complete page that loads Ristrel ${v} from a CDN`, body: snippetBody(v) };
  writeFileSync(new URL('vscode/snippets/ristrel.json', root), `${JSON.stringify(snippets, null, 2)}\n`);
  for (const file of TARGETS) writeFileSync(new URL(file, root), withStarter(read(file), v));
  // A hand-written address of the package in a guide follows the version of the package, so it cannot be left behind by a release.
  for (const file of ['docs/getting-started.md', 'README.md', 'packages/ristrel/README.md', 'vscode/README.md']) {
    const text = read(file);
    const next = text.replace(/(@disgmetidev\/ristrel@)\d+\.\d+\.\d+/g, `$1${v}`);
    if (next !== text) writeFileSync(new URL(file, root), next);
  }
}
