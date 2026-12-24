// Writes a generated file only when its text changed, and tries again when something holds the file for a moment (OneDrive, an antivirus).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export function writeText(url, text) {
  if (existsSync(url) && readFileSync(url, 'utf8') === text) return;
  for (let attempt = 1; ; attempt++) {
    try { return writeFileSync(url, text); } catch (error) {
      if (attempt === 8) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 150 * attempt);
    }
  }
}
