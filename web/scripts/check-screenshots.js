// Fails when a screenshot is missing or older than the CSS, behavior or example that drew it.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { list, path, read, sourceHash } from '../lib/sources.js';

export function staleScreenshots() {
  const manifest = JSON.parse(read('web/assets/screenshots/manifest.json'));
  const problems = [];
  const { version } = JSON.parse(read('packages/ristrel/package.json'));
  if (manifest.some((shot) => shot.library !== version)) problems.push(`screenshots were not taken with ${version}`);
  for (const [folder, example] of ['docs/examples/', 'docs/recipes/', 'web/examples/'].flatMap((place) => list(place, '.html').map((name) => [place, name]))) {
    const shots = manifest.filter((shot) => shot.example === example);
    if (!shots.length) problems.push(`${example} has no screenshot`);
    else if (shots.some((shot) => shot.hash !== sourceHash(example, folder))) problems.push(`${example} changed since its screenshots`);
  }
  for (const { file } of manifest) if (!existsSync(path(`web/assets/screenshots/${file}`))) problems.push(`${file} is missing`);
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = staleScreenshots();
  console.log(problems.length ? `${problems.join('\n')}\nRun npm run screenshots -w web` : 'screenshots are current');
  process.exitCode = problems.length ? 1 : 0;
}
