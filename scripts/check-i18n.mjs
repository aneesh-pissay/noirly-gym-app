#!/usr/bin/env node
/** Fails if a literal t('key') used in src/ is missing from the English locale. */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const en = JSON.parse(readFileSync(path.join(root, 'src/i18n/locales/en.json'), 'utf8'));
const has = key => {
  const parts = key.split('.');
  const last = parts.pop();
  let node = en;
  for (const p of parts) node = node?.[p];
  return node && (last in node || `${last}_one` in node || `${last}_other` in node);
};
const files = [];
const walk = dir => {
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|js)$/.test(f)) files.push(p);
  }
};
walk(path.join(root, 'src'));
files.push(path.join(root, 'App.tsx'));
const missing = new Set();
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/\bt\(\s*'([a-zA-Z0-9_.]+)'/g))
    if (!has(m[1])) missing.add(`${m[1]} (${path.relative(root, f)})`);
  for (const m of src.matchAll(/'((?:custom|routine|journal)\.errors\.[a-zA-Z]+)'/g))
    if (!has(m[1])) missing.add(m[1]);
}
if (missing.size) {
  console.error('Missing English strings:\n' + [...missing].join('\n'));
  process.exit(1);
}
console.log(`i18n: all keys used in ${files.length} files exist in en.json`);
