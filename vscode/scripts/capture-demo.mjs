// Takes the pictures of the extension at work, in a real VS Code with a throwaway profile, then builds
// the images in vscode/images. Run it on Windows with VS Code installed: node vscode/scripts/capture-demo.mjs
// It opens a window for about a minute. The pictures show only that window.
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { prepare, launch, extension } from './demo/workspace.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const output = join(extension, 'images');
const { temp, workspace, frames } = prepare();

const code = launch({ temp, workspace, driver: join(here, 'demo', 'driver.js'), env: { RISTREL_DEMO_FRAMES: frames } });

const taken = readdirSync(frames).filter((name) => name.endsWith('.png') && !name.startsWith('00-')).sort();
console.log(`VS Code exited with ${code.status}; ${taken.length} pictures in ${frames}`);
if (readdirSync(frames).includes('error.txt') || taken.length < 19) {
  console.error(`The demo stopped early. See ${join(frames, 'error.txt')} if it exists.`);
  process.exit(1);
}
mkdirSync(output, { recursive: true });

// Stills: the frame that shows each feature best, 1000 px wide. The film of the README, demo.gif, is made apart.
const STILLS = {
  'completion': '02-class-filtered', 'attribute-values': '05-attribute-values', 'hover': '06-hover-class',
  'diagnostic': '07-diagnostic', 'quick-fix': '08-quick-fix', 'snippet': '10-snippet-inserted', 'properties': '11-property-list',
  'icon-completion': '13-icon-list', 'icon-hover': '14-icon-hover', 'icon-picker': '15-icon-picker', 'icon-form': '15b-icon-form', 'icon-gallery': '16-gallery',
  'columns': '17-columns', 'snippet-carousel': '18-carousel',
};
const ffmpeg = (...args) => {
  const run = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
  if (run.status !== 0) throw new Error('ffmpeg failed');
};
for (const [name, frame] of Object.entries(STILLS)) ffmpeg('-i', join(frames, `${frame}.png`), '-vf', 'scale=1000:-1:flags=lanczos', join(output, `${name}.png`));

console.log(`images written to ${output}`);
rmSync(temp, { recursive: true, force: true });
