// Records the extension at work in a real VS Code, adds a title card, captions and a closing card, and writes
// vscode/images/recording.gif. The film of the README, demo.gif, is made apart. Windows only; needs `code` and `ffmpeg` on the path. It opens a window for about 80 seconds.
// Run it: node vscode/scripts/film-demo.mjs
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { prepare, launch, extension } from './demo/workspace.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const output = join(extension, 'images');
const { temp, workspace, frames } = prepare();
const version = JSON.parse(readFileSync(join(extension, 'package.json'), 'utf8')).version;
const ristrel = JSON.parse(readFileSync(join(extension, '..', 'packages', 'ristrel', 'package.json'), 'utf8')).version;

const code = launch({ temp, workspace, driver: join(here, 'demo', 'film.js'), env: { RISTREL_DEMO_FRAMES: frames } });
const film = join(frames, 'film.mkv');
if (existsSync(join(frames, 'error.txt')) || !existsSync(film) || !existsSync(join(frames, 'marks.json'))) {
  console.error(`The recording failed (VS Code exited with ${code.status}). See ${join(frames, 'error.txt')} if it exists.`);
  process.exit(1);
}
const marks = JSON.parse(readFileSync(join(frames, 'marks.json'), 'utf8'));
console.log(`recorded ${(statSync(film).size / 1e6).toFixed(1)} MB, marks`, marks);

const ffmpeg = (...args) => {
  const run = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
  if (run.status !== 0) throw new Error('ffmpeg failed');
};

// ffmpeg opens its output a moment before it grabs the first frame, so the film is a little longer than the scenes: line them up by the end.
const duration = Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', film], { encoding: 'utf8' }).stdout);
const shift = duration - marks.stop - 0.2;
for (const name of Object.keys(marks)) marks[name] += shift;
console.log(`film ${duration.toFixed(1)} s, shifted by ${shift.toFixed(2)} s`);

const W = 1180, H = 700, FPS = 30;
const FONT = 'C\\:/Windows/Fonts/segoeui.ttf';
const BOLD = 'C\\:/Windows/Fonts/segoeuib.ttf';
const MONO = 'C\\:/Windows/Fonts/consola.ttf';
const INK = '0x15181a', SOFT = '0xa9b4b8', BRAND = '0x4fd6de';
const esc = (text) => text.replaceAll('\\', '\\\\').replaceAll(':', '\\:').replaceAll("'", '\u2019').replaceAll('%', '\\%');
const text = (value, { font = FONT, size, color = '0xe8ebe8', y, x = '(w-text_w)/2', extra = '' }) =>
  `drawtext=fontfile='${font}':text='${esc(value)}':fontsize=${size}:fontcolor=${color}:x=${x}:y=${y}${extra}`;

// A card: a plain dark screen, fading in and out, lines of text built from [value, options].
function card(name, seconds, lines) {
  const fade = `fade=t=in:st=0:d=0.4,fade=t=out:st=${seconds - 0.4}:d=0.4`;
  const draws = lines.map(([value, options]) => text(value, options)).join(',');
  ffmpeg('-f', 'lavfi', '-i', `color=c=${INK}:s=${W}x${H}:r=${FPS}:d=${seconds}`, '-vf', `${draws},${fade},format=yuv420p`, '-c:v', 'libx264', '-crf', '14', join(frames, `${name}.mp4`));
}

const subtitle = (value, y) => [value, { size: 26, color: SOFT, y }];
card('title', 3.6, [
  ['Ristrel', { font: BOLD, size: 84, y: 220, color: BRAND }],
  ['for Visual Studio Code', { font: BOLD, size: 46, y: 320 }],
  subtitle('Completion, hover documentation, snippets, diagnostics', 420),
  subtitle('and 231 icons, for the Ristrel CSS library.', 456),
]);
card('why', 5.2, [
  ['Why use it', { font: BOLD, size: 46, y: 110 }],
  ['Names come from the package, not from memory.', { size: 30, y: 230 }],
  ['Unknown names are reported while you type, with a quick fix.', { size: 30, y: 300 }],
  ['Icons are picked from a gallery that works offline.', { size: 30, y: 510 }],
  [`The version of your installed package is shown in the status bar.`, { size: 30, y: 370 }],
  ['No dependencies, no network. Your project code is never run.', { size: 30, y: 440 }],
]);
card('end', 4.4, [
  ['Install it', { font: BOLD, size: 46, y: 190 }],
  ['code --install-extension disgmetidev.ristrel', { font: MONO, size: 32, y: 300, color: BRAND }],
  subtitle(`Extension ${version}, names of Ristrel ${ristrel}.`, 400),
  subtitle('MIT license. disgmetidev.github.io/ristrel', 440),
]);

// The recording, with a caption bar that changes at each mark.
const SCENES = [
  ['classes', 'attributes', 'Class completion, with the documentation of each class'],
  ['attributes', 'hover', 'Data attributes, and the values each one takes'],
  ['hover', 'diagnostics', 'Hover: the description, with a link to its page'],
  ['diagnostics', 'snippets', 'A misspelled name is reported, and one click fixes it'],
  ['snippets', 'properties', 'Snippets: a whole form from one word, rl:form'],
  ['properties', 'icons', 'Custom properties, with their default values'],
  ['icons', 'picker', 'Icons: names after the # of a sprite, with a drawing and hover'],
  ['picker', 'gallery', 'Insert icon: a picker with a drawing of each icon'],
  ['gallery', 'end', 'The icon gallery: copy the name, the markup or the SVG, or insert'],
];
const start = Math.max(0, marks.classes - 0.4);
const end = marks.end + 0.5;
const captions = SCENES.map(([from, to, value]) => {
  const a = (marks[from] - start).toFixed(2), b = (marks[to] - start).toFixed(2);
  return text(value, { size: 24, y: 10, color: '0xe8ebe8', extra: `:enable='between(t,${a},${b})'` });
}).join(',');
ffmpeg('-ss', start.toFixed(2), '-to', end.toFixed(2), '-i', film, '-vf', `fps=${FPS},crop=iw:ih-32:0:32,pad=iw:ih+48:0:48:color=${INK},scale=${W}:${H},${captions},fade=t=in:st=0:d=0.3,fade=t=out:st=${(end - start - 0.3).toFixed(2)}:d=0.3,format=yuv420p`, '-c:v', 'libx264', '-crf', '14', join(frames, 'scenes.mp4'));

writeFileSync(join(frames, 'list.txt'), ['title', 'scenes', 'why', 'end'].map((name) => `file '${join(frames, `${name}.mp4`).replaceAll('\\', '/')}'`).join('\n'));
ffmpeg('-f', 'concat', '-safe', '0', '-i', join(frames, 'list.txt'), '-c', 'copy', join(frames, 'demo.mp4'));

// The video becomes a GIF: one palette for the whole film, no dithering, only the changed part of each frame stored.
mkdirSync(output, { recursive: true });
const GIF = 'fps=15,scale=800:-1:flags=lanczos';
ffmpeg('-i', join(frames, 'demo.mp4'), '-vf', `${GIF},split[a][b];[a]palettegen=max_colors=96:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`, '-loop', '0', join(output, 'recording.gif'));
console.log(`recording.gif ${(statSync(join(output, 'recording.gif')).size / 1e6).toFixed(1)} MB in ${output}`);
if (process.env.RISTREL_KEEP_FILM) console.log(`film kept in ${frames}`); else rmSync(temp, { recursive: true, force: true });
