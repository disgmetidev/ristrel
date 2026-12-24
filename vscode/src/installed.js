// The Ristrel package a project has installed. Only reads files; nothing from the package is run.
const fs = require('node:fs');
const path = require('node:path');

const PACKAGE = path.join('node_modules', '@disgmetidev', 'ristrel');

// Walks up from a folder, as Node resolves packages, and returns the first install found.
function findPackage(start, files = fs) {
  let dir = start;
  for (;;) {
    const candidate = path.join(dir, PACKAGE);
    if (files.existsSync(path.join(candidate, 'package.json'))) return candidate;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function readPackage(dir, files = fs) {
  const version = JSON.parse(files.readFileSync(path.join(dir, 'package.json'), 'utf8')).version;
  // The core and the optional files: a class of any of them is in the package.
  const dist = path.join(dir, 'dist');
  const sheets = files.existsSync(dist) ? files.readdirSync(dist).filter((name) => name.endsWith('.css')) : [];
  const css = sheets.map((name) => files.readFileSync(path.join(dist, name), 'utf8')).join('\n');
  const match = (pattern) => new Set([...css.matchAll(pattern)].map((m) => m[1]));
  return { dir, version, classes: match(/\.(rl-[a-z0-9-]+)/g), properties: match(/(--rl-[a-z0-9-]+)/g) };
}

// Looks the package up again only when its package.json changed.
function createLocator(files = fs) {
  const cache = new Map();
  return (start) => {
    const dir = findPackage(start, files);
    if (!dir) return null;
    const stamp = files.statSync(path.join(dir, 'package.json')).mtimeMs;
    const hit = cache.get(dir);
    if (hit?.stamp === stamp) return hit.value;
    const value = readPackage(dir, files);
    cache.set(dir, { stamp, value });
    return value;
  };
}

module.exports = { findPackage, readPackage, createLocator };
