// Where the site reads from, shared by the build, the screenshots and their check.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const root = new URL('../../', import.meta.url);
export const path = (relative) => fileURLToPath(new URL(relative, root));
export const read = (relative) => readFileSync(new URL(relative, root), 'utf8').replaceAll('\r\n', '\n');
export const list = (relative, extension) => readdirSync(new URL(relative, root)).filter((name) => name.endsWith(extension)).sort();

// Examples live two folders below the root both in the repository and, rewritten, one below the site base.
export const forSite = (html) => html.replaceAll('../../packages/ristrel/', '../lib/').replaceAll('../../packages/ristrel-icons/dist/sprite.svg', '../assets/icons.svg');

const rendering = () => ['packages/ristrel/dist/ristrel.css', 'packages/ristrel/dist/ristrel-utilities.min.css', 'packages/ristrel/dist/ristrel-primitives.min.css', 'packages/ristrel/dist/ristrel-labels.min.css', 'packages/ristrel/dist/ristrel-surfaces.min.css', 'packages/ristrel/dist/ristrel-overlay.min.css', 'packages/ristrel/dist/ristrel-patterns.min.css', 'packages/ristrel/dist/ristrel-extras.min.css', 'packages/ristrel/dist/ristrel-themes.min.css', 'packages/ristrel/dist/ristrel-columns.min.css', 'packages/ristrel/dist/ristrel-screens.min.css', 'packages/ristrel/dist/ristrel-interactive.min.css', 'packages/ristrel/dist/ristrel-motion.min.css',
  ...list('packages/ristrel/behavior/', '.js').map((name) => `packages/ristrel/behavior/${name}`)].map(read).join('');

// A screenshot is current when nothing that drew it has changed.
// Examples are in docs/examples/; the complete screens of the site are in web/examples/.
export const sourceHash = (example, folder = 'docs/examples/') => createHash('sha256').update(rendering()).update(read(`${folder}${example}`)).digest('hex').slice(0, 16);
