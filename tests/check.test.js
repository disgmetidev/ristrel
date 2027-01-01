// `ristrel check`: what it reports, and what it does not do. It reads one file; it writes nothing, opens no connection and follows no link out of the folder.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, symlinkSync, readdirSync, rmSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { checkHtml, loadVocabulary, readInput, closest } from '../packages/ristrel/cli/check.js';

const v = loadVocabulary();
const CLI = new URL('../packages/ristrel/cli/ristrel.js', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const page = (body, head = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@${v.version}/dist/ristrel-all.min.css">${head}</head><body>${body}</body></html>`;
const codes = (html) => checkHtml(html, v).problems.map((p) => p.code);

describe('what it reports', () => {
  test('a page that follows the rules reports nothing', () => {
    assert.deepEqual(checkHtml(page('<main class="rl-page rl-stack"><h1>Title</h1><a class="rl-button" data-rl-emphasis="solid" data-rl-justify="start" href="#">Go</a></main>'), v).problems, []);
  });

  test('a link to a file that is not in the package, with the closest real name', () => {
    const r = checkHtml(page('', `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@${v.version}/dist/primitives.css">`), v).problems.find((p) => p.code === 'missing-file');
    assert.ok(r && r.level === 'error');
    assert.match(r.message, /primitives\.css is not in @disgmetidev\/ristrel/);
  });

  test('a link to the right file at another version is a note, not an error', () => {
    const r = checkHtml(page('', '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@disgmetidev/ristrel@0.1.0/dist/ristrel.min.css">'), v).problems.find((p) => p.code === 'other-version');
    assert.equal(r.level, 'note');
  });

  test('an unknown class and an unknown attribute, each with a suggestion', () => {
    const problems = checkHtml(page('<div class="rl-gird" data-rl-colums="3"></div>'), v).problems;
    assert.match(problems.find((p) => p.code === 'unknown-class').message, /Did you mean rl-grid/);
    assert.match(problems.find((p) => p.code === 'unknown-attribute').message, /Did you mean data-rl-columns/);
  });

  test('a value that is not valid for an attribute lists the valid ones', () => {
    const r = checkHtml(page('<div class="rl-grid" data-rl-columns="7"></div>'), v).problems.find((p) => p.code === 'invalid-value');
    assert.match(r.message, /2, 3, 4, 5, 6/);
  });

  test('the nestings that collapse or double: page in band, band in page, page in page', () => {
    assert.ok(codes(page('<section class="rl-band"><div class="rl-page"></div></section>')).includes('page-in-band'));
    assert.ok(codes(page('<main class="rl-page"><section class="rl-band"></section></main>')).includes('band-in-page'));
    assert.ok(codes(page('<div class="rl-page"><div class="rl-page"></div></div>')).includes('page-in-page'));
    assert.ok(codes(page('<table class="rl-table"><tr><td>a</td></tr></table>')).includes('table-region'));
    assert.ok(!codes(page('<div role="region" tabindex="0" aria-label="Orders"><table class="rl-table"><tr><td>a</td></tr></table></div>')).includes('table-region'));
  });

  test('a navigation hidden on a narrow window with nothing in its place is an error; a menu button is the replacement', () => {
    const hidden = '<style>@media (max-width: 600px) { .top { display: none; } }</style>';
    assert.ok(codes(page('<nav class="top"><a href="#">One</a></nav>', hidden)).includes('hidden-navigation'));
    assert.ok(!codes(page('<nav class="top"><a href="#">One</a></nav><button class="rl-menu-button" command="show-modal" commandfor="m">Menu</button>', hidden)).includes('hidden-navigation'));
  });

  test('a picture from another site, in an img and in a stylesheet', () => {
    assert.ok(codes(page('<img src="https://images.example.com/a.jpg" alt="">')).includes('remote-image'));
    assert.ok(codes(page('', '<style>.x { background: url(https://images.example.com/a.jpg); }</style>')).includes('remote-image'));
    assert.deepEqual(codes(page('<img src="a.jpg" alt="">')).filter((c) => c === 'remote-image'), []);
  });

  test('the lines of CSS of your own and the style attributes are counted', () => {
    const r = checkHtml(page('<p style="color: red">x</p>', '<style>\n.a { color: red; }\n\n.b { color: blue; }\n</style>'), v);
    assert.equal(r.ownCss.styleLines, 2);
    assert.equal(r.ownCss.styleAttributes, 1);
  });

  test('a utility class that only the generator writes is a warning, not an unknown class', () => {
    const r = checkHtml(page('<p class="rl-text-2xl"></p>'), v).problems;
    assert.deepEqual(r.map((p) => p.code), ['generated-class']);
  });

  test('the checks hold on the three failed stores of the diagnosis', () => {
    const dir = new URL('../diagnosis/ai-store/', import.meta.url);
    for (const [file, expected] of [['v2-solo-ristrel.html', 'missing-file'], ['v3-ristrel-y-capa-user.html', 'hidden-navigation']]) {
      assert.ok(codes(readFileSync(new URL(file, dir), 'utf8')).includes(expected), `${file}: ${expected}`);
    }
  });

  test('closest finds a typo and nothing for a different word', () => {
    assert.equal(closest('rl-gird', ['rl-grid', 'rl-page']), 'rl-grid');
    assert.equal(closest('banana', ['rl-grid', 'rl-page']), null);
  });
});

// One file that is right and one that is wrong for each of these, read by the command as a person runs it.
describe('the mistakes that pages written from llms-full.txt had', () => {
  const dir = new URL('./check-cases/', import.meta.url);
  const read = (name) => {
    const run = spawnSync(process.execPath, [CLI, 'check', new URL(`${name}.html`, dir).pathname.replace(/^\/([A-Za-z]:)/, '$1'), '--json'], { encoding: 'utf8' });
    assert.equal(run.status, 0, `${name}: a warning or a note does not stop a script. ${run.stderr}`);
    return JSON.parse(run.stdout).problems;
  };
  const expected = {
    'nav-without-list': [['warning', 12, /ul class="rl-row"/]],
    'mega-fit': [['warning', 11, /20 characters.*data-rl-fit="10".*<br>/], ['warning', 12, /26 characters.*data-rl-fit="16".*<br>/]],
    'grid-data-without-table': [['warning', 12, /rl-grid-data is for tables, use rl-grid \+ rl-card for products/], ['warning', 13, /on a div around the table/]],
    'fixed-colors': [['warning', 9, /^body .*#ffffff.*dark.*light-dark\(\)/], ['warning', 11, /^\.promo .*#111/], ['warning', 18, /^the style attribute .*rgb\(255, 255, 255\)/], ['note', 1, /^2 declarations with !important/]],
    'image-size': [['note', 12, /width and height/], ['note', 13, /width and height/]],
  };
  const counts = { 'fixed-colors': ['fixed-colors', 'important'] };
  for (const [name, lines] of Object.entries(expected)) {
    test(`${name}: the good file has no problem at all`, () => assert.deepEqual(read(`${name}.good`), []));
    test(`${name}: the bad file has each one, with its line`, () => {
      const problems = read(`${name}.bad`);
      const rest = problems.filter((p) => !(counts[name] ?? [name]).includes(p.code));
      assert.deepEqual(rest, []);
      assert.equal(problems.length, lines.length, JSON.stringify(problems, null, 1));
      for (const [level, line, message] of lines) assert.ok(problems.some((p) => p.level === level && p.line === line && message.test(p.message)), `${level} at ${line} ${message}\n${JSON.stringify(problems, null, 1)}`);
    });
  }
  test('every file of the folder is a case of the list', () => assert.deepEqual(readdirSync(dir).sort(), Object.keys(expected).flatMap((name) => [`${name}.bad.html`, `${name}.good.html`]).sort()));
  test('a fit a little short is not reported: the count is an approximation of the width', () => {
    assert.ok(!codes(page('<h1 class="rl-mega" data-rl-fit="10">Dress louder</h1>')).includes('mega-fit'));
    assert.match(checkHtml(page('<h1 class="rl-mega" data-rl-fit="9">Dress louder</h1>'), v).problems.find((p) => p.code === 'mega-fit').message, /data-rl-fit="12"/);
  });
  test('a line after a style or a script keeps its number, and a title with no closing tag ends with its parent', () => {
    const html = page('<main>\n<p class="rl-nope">x</p>\n</main>', '<style>\n.a { margin: 0; }\n</style>\n<script>\nlet x;\n</script>');
    const line = html.split('\n').findIndex((text) => text.includes('rl-nope')) + 1;
    assert.equal(checkHtml(html, v).problems.find((p) => p.message.includes('rl-nope')).line, line);
    assert.ok(!codes(page('<div><p class="rl-mega" data-rl-fit="5">Seven</div><p>A line of text that is long</p>')).includes('mega-fit'));
  });
  test('a page with one fixed mode, or with no look, may write its colors', () => {
    const own = '<style>body { color: #111; }</style>';
    const at = (attributes) => codes(page('<h1>x</h1>', own).replace('<html', `<html ${attributes}`)).includes('fixed-colors');
    assert.equal(at('data-rl-look="mono"'), true);
    assert.equal(at('data-rl-look="mono" data-rl-theme="light"'), false);
    assert.equal(at(''), false);
  });
});

describe('what it does not do', () => {
  const work = mkdtempSync(join(tmpdir(), 'rl-check-'));
  const run = (...args) => spawnSync(process.execPath, [CLI, 'check', ...args], { encoding: 'utf8', cwd: work });

  test('it reports through the exit code: 0 for a clean file, 1 for an error', () => {
    writeFileSync(join(work, 'ok.html'), page('<main class="rl-page"><h1>x</h1></main>'));
    writeFileSync(join(work, 'bad.html'), page('<div class="rl-nope"></div>'));
    assert.equal(run('ok.html').status, 0);
    const bad = run('bad.html');
    assert.equal(bad.status, 1);
    assert.match(bad.stdout, /rl-nope/);
  });

  test('it writes nothing: the folder holds the same files before and after', () => {
    const before = readdirSync(work).sort();
    run('ok.html');
    run('bad.html', '--json');
    assert.deepEqual(readdirSync(work).sort(), before);
  });

  test('it opens no connection: the code does not import a network module or call fetch', () => {
    const source = readFileSync(new URL('../packages/ristrel/cli/check.js', import.meta.url), 'utf8');
    assert.doesNotMatch(source, /node:(http|https|net|dgram|tls|dns)|\bfetch\s*\(|XMLHttpRequest|child_process|\beval\s*\(|new Function/);
  });

  test('it refuses a path that is not an html file, an empty path, a directory and a file over the size limit', () => {
    writeFileSync(join(work, 'notes.txt'), 'x');
    mkdirSync(join(work, 'folder.html'), { recursive: true });
    writeFileSync(join(work, 'big.html'), 'x'.repeat(2 * 1024 * 1024 + 1));
    for (const input of ['notes.txt', '', 'folder.html', 'big.html', 'missing.html']) assert.throws(() => readInput(join(work, input)) && readInput(input === '' ? '' : join(work, input)), undefined, input);
  });

  test('it does not follow a link that leaves the folder', (t) => {
    const outside = mkdtempSync(join(tmpdir(), 'rl-outside-'));
    writeFileSync(join(outside, 'secret.html'), '<p>secret</p>');
    try { symlinkSync(join(outside, 'secret.html'), join(work, 'link.html')); } catch { t.skip('this system does not let the test make a link'); return; }
    assert.throws(() => readInput(join(work, 'link.html')), /outside its folder/);
    rmSync(outside, { recursive: true, force: true });
  });

  test('with no file, or two, it prints the usage and exits with 1', () => {
    assert.equal(run().status, 1);
    assert.equal(run('a.html', 'b.html').status, 1);
    rmSync(work, { recursive: true, force: true });
  });
});
