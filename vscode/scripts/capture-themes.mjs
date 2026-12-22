// Takes the icon pictures of the extension under other color themes, in a real VS Code with a throwaway profile.
// Run on Windows with VS Code installed: node vscode/scripts/capture-themes.mjs [output folder]
// The pictures are written to the folder given, one set per theme, and are not part of the package.
import { mkdirSync, rmSync, readdirSync, copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { prepare, launch } from './demo/workspace.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.argv[2] ?? 'theme-captures');
const THEMES = { light: 'Default Light Modern', 'high-contrast': 'Default High Contrast', 'high-contrast-light': 'Default High Contrast Light' };
const FRAMES = { 'icon-completion': '13-icon-list', 'icon-hover': '14-icon-hover', 'icon-picker': '15-icon-picker', 'icon-gallery': '16-gallery' };

mkdirSync(output, { recursive: true });
for (const [key, theme] of Object.entries(THEMES)) {
  const { temp, workspace, frames } = prepare(theme);
  launch({ temp, workspace, driver: join(here, 'demo', 'driver.js'), env: { RISTREL_DEMO_FRAMES: frames, RISTREL_DEMO_ONLY: 'icons' } });
  const taken = readdirSync(frames);
  for (const [name, frame] of Object.entries(FRAMES)) {
    if (!taken.includes(`${frame}.png`)) { console.error(`${key}: no picture for ${name}`); continue; }
    copyFileSync(join(frames, `${frame}.png`), join(output, `${name}-${key}.png`));
  }
  console.log(`${key}: ${theme}`);
  rmSync(temp, { recursive: true, force: true });
}
