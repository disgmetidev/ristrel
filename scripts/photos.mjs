// Makes the photographs of the recipes from their originals and prints their rows for ASSETS.md.
// node scripts/photos.mjs list.json : each entry has name, url, title, subject, author, license, source, date, used and optionally width and crop (ffmpeg).
// Needs ffmpeg in the path. The originals are read from the network once and kept in diagnosis/visual/pick.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = [];
for (const p of JSON.parse(readFileSync(process.argv[2], 'utf8'))) {
  const original = `${root}diagnosis/visual/pick/${p.name}.src`;
  if (!existsSync(original)) {
    const response = await fetch(p.url, { headers: { 'User-Agent': 'asset-download/1.0' } });
    if (!response.ok) { console.error(`${p.name}: ${response.status}`); continue; }
    writeFileSync(original, Buffer.from(await response.arrayBuffer()));
    await new Promise((done) => setTimeout(done, 12000));
  }
  for (const width of [p.width ?? 1200, 640]) {
    const file = `docs/photos/${p.name}${width === 640 ? '-640' : ''}.webp`;
    for (let quality = 76; ; quality -= 8) {
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'image2', '-i', original, '-frames:v', '1', '-vf', `${p.crop ? `crop=${p.crop},` : ''}scale=${width}:-2`, '-quality', String(quality), root + file]);
      if (statSync(root + file).size <= (width === 640 ? 60 : 170) * 1024 || quality < 45) break;
    }
    const sha = createHash('sha256').update(readFileSync(root + file)).digest('hex');
    out.push(`| \`${file}\` | ${p.title}${width === 640 ? ' (640 px copy)' : ''} | ${p.subject} | ${p.author} | ${p.license} | ${p.source} | ${p.date} | ${sha} | ${p.used} |`);
  }
}
console.log(out.join('\n'));
