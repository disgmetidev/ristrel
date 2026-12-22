import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import { bootstrapDir, popperDir, save } from './lib.js';

const gzip = (buffer) => gzipSync(buffer, { level: 9 }).length;
const brotli = (buffer) =>
  brotliCompressSync(buffer, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length;

function measure(path) {
  const buffer = readFileSync(bootstrapDir + path);
  return { file: path, raw: buffer.length, gzip: gzip(buffer), brotli: brotli(buffer) };
}

const files = ['dist/css', 'dist/js'].flatMap((dir) =>
  readdirSync(bootstrapDir + dir)
    .filter((name) => !name.endsWith('.map'))
    .map((name) => measure(`${dir}/${name}`)),
);
const popper = readFileSync(`${popperDir}dist/umd/popper.min.js`);

save('size', {
  files,
  popperMin: { raw: popper.length, gzip: gzip(popper), brotli: brotli(popper) },
});
