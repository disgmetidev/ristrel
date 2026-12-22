// The two Playwright installations and the browser builds each one pins.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

// Local to the project, so another Playwright on the machine cannot change what is tested.
export const browsersPath = root('.browsers');
export const engines = ['firefox', 'webkit'];

export const engineSets = [
  { name: 'playwright-core', old: '' },
  { name: 'playwright-old', old: '1' },
].map((set) => {
  const { browsers } = JSON.parse(readFileSync(root(`node_modules/${set.name}/browsers.json`), 'utf8'));
  const pinned = Object.fromEntries(browsers.map((browser) => [browser.name, browser]));
  // Both packages declare a binary called playwright-core, so each CLI is run by path, never by npx.
  return { ...set, cli: root(`node_modules/${set.name}/cli.js`), pinned };
});
