// Run after the repository is pushed: asks GitHub for every "Edit this page" address of the new site.
// Run: node web/scripts/check-edit-links.js
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../src/build.js';
import { REPO } from '../src/pages.js';

const dist = mkdtempSync(join(tmpdir(), 'ristrel-edit-'));
const pages = build(dist);
rmSync(dist, { recursive: true, force: true });
const urls = [...new Set(pages.map((p) => (p.edit.endsWith('/') ? `${REPO}/tree/main/${p.edit}` : `${REPO}/blob/main/${p.edit}`)))];
let bad = 0;
for (const url of urls) {
  const response = await fetch(url, { method: 'HEAD', redirect: 'follow' });
  if (!response.ok) { bad += 1; console.log(`${response.status} ${url}`); }
}
console.log(`${urls.length} addresses checked, ${bad} not found`);
process.exit(bad ? 1 : 0);
