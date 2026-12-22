// Builds the reduced Bootstrap, and minifies Ristrel's behavior with the same bundler.
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import * as esbuild from 'esbuild';
import * as sass from 'sass-v1';

const require = createRequire(import.meta.url);
const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const scss = `${dirname(require.resolve('bootstrap/package.json'))}/scss`;
const compile = (source) => sass.compileString(source, { style: 'compressed', loadPaths: [scss], logger: sass.Logger.silent }).css;
const bundle = (entry, outfile) => esbuild.build({
  entryPoints: [entry], outfile, bundle: true, minify: true, format: 'iife', target: 'es2020',
  logLevel: 'error', define: { 'process.env.NODE_ENV': '"production"' },
});

export async function buildSubsets() {
  mkdirSync(here('../results/'), { recursive: true });
  const { readFileSync } = await import('node:fs');
  const six = readFileSync(here('bootstrap-subset.scss'), 'utf8');
  writeFileSync(here('../results/bootstrap-subset.css'), compile(six));
  // The six plus Bootstrap's version of every component Ristrel has added since.
  const equivalents = `${six}\n@import "tables"; @import "alert"; @import "breadcrumb"; @import "helpers/visually-hidden"; @import "offcanvas";`;
  writeFileSync(here('../results/bootstrap-equivalents.css'), compile(equivalents));
  const gridOnly = '@import "functions"; @import "variables"; @import "maps"; @import "mixins"; @import "containers"; @import "grid";';
  writeFileSync(here('../results/bootstrap-grid-subset.css'), compile(gridOnly));
  await bundle(here('bootstrap-subset.js'), here('../results/bootstrap-subset.js'));
  // The same JavaScript entry plus the drawer's plugin, to match the equivalents stylesheet.
  await bundleSource(`${readFileSync(here('bootstrap-subset.js'), 'utf8')}\nimport 'bootstrap/js/dist/offcanvas';`, here('../results/bootstrap-equivalents.js'));
  await bundle(here('../../packages/ristrel/behavior/index.js'), here('../results/ristrel-behavior.js'));
}

const bundleSource = (contents, outfile) => esbuild.build({
  stdin: { contents, resolveDir: here('.'), sourcefile: 'entry.js' }, outfile, bundle: true, minify: true, format: 'iife',
  target: 'es2020', logLevel: 'error', define: { 'process.env.NODE_ENV': '"production"' },
});

// What each component Ristrel decided not to ship, or to build differently, adds on top of the six.
export async function candidateCosts() {
  const { readFileSync } = await import('node:fs');
  const { gzipSync } = await import('node:zlib');
  const gzip = (data) => gzipSync(data, { level: 9 }).length;
  const six = readFileSync(here('bootstrap-subset.scss'), 'utf8');
  const entry = readFileSync(here('bootstrap-subset.js'), 'utf8');
  const baseCss = gzip(compile(six));
  const baseJs = gzip(readFileSync(here('../results/bootstrap-subset.js')));
  const candidates = {
    badge: ['badge'], tooltip: ['tooltip', 'tooltip'], toast: ['toasts', 'toast'],
    drawer: ['offcanvas', 'offcanvas'], spinner: ['spinners'], pagination: ['pagination'],
  };
  const costs = {};
  for (const [name, [partial, plugin]] of Object.entries(candidates)) {
    const cost = { cssGzip: gzip(compile(`${six}\n@import "${partial}";`)) - baseCss, jsGzip: 0 };
    if (plugin) {
      const outfile = here(`../results/candidate-${name}.js`);
      await bundleSource(`${entry}\nimport 'bootstrap/js/dist/${plugin}';`, outfile);
      cost.jsGzip = gzip(readFileSync(outfile)) - baseJs;
    }
    costs[name] = cost;
  }
  return costs;
}
