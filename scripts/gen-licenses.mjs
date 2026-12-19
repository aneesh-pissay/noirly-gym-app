#!/usr/bin/env node
/**
 * Builds the open-source license list shown on About → Credits from the
 * runtime dependency tree in package.json (dependencies only, followed
 * transitively; dev tools are not shipped). Runs on every install (postinstall).
 * Fails if a GPL-family license turns up, since the app must stay GPL-free.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));

function repoUrl(p) {
  const r = typeof p.repository === 'string' ? p.repository : p.repository?.url;
  if (!r) return p.homepage ?? null;
  return r
    .replace(/^git\+/, '')
    .replace(/\.git$/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/^git@github\.com:/, 'https://github.com/')
    .replace(/^github:/, 'https://github.com/');
}

function resolvePkgDir(name, fromDir) {
  let dir = fromDir;
  while (true) {
    const candidate = path.join(dir, 'node_modules', name);
    if (existsSync(path.join(candidate, 'package.json'))) return candidate;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function licenseText(dir) {
  const file = readdirSync(dir).find(f => /^(licen[sc]e|copying)(\.|$|-mit)/i.test(f));
  return file ? readFileSync(path.join(dir, file), 'utf8').trim() : null;
}

const seen = new Map();
const queue = Object.keys(pkg.dependencies ?? {}).map(name => [name, root]);
while (queue.length) {
  const [name, from] = queue.shift();
  const dir = resolvePkgDir(name, from);
  if (!dir || seen.has(dir)) continue;
  const p = JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const author = typeof p.author === 'string' ? p.author : p.author?.name ?? null;
  seen.set(dir, {
    name: p.name ?? name,
    version: p.version,
    license: typeof p.license === 'string' ? p.license : p.license?.type ?? 'UNKNOWN',
    author,
    url: repoUrl(p),
    text: licenseText(dir),
  });
  for (const dep of Object.keys({ ...(p.dependencies ?? {}), ...(p.optionalDependencies ?? {}) })) {
    queue.push([dep, dir]);
  }
}

// Bundled fonts (SIL Open Font License 1.1), listed with their license text from assets/fonts.
const FONTS = [
  ['Fraunces', 'OFL-fraunces.txt', 'https://github.com/undercasetype/Fraunces'],
  ['Hanken Grotesk', 'OFL-hankengrotesk.txt', 'https://github.com/marcologous/hanken-grotesk'],
  ['JetBrains Mono', 'OFL-jetbrainsmono.txt', 'https://github.com/JetBrains/JetBrainsMono'],
];
for (const [name, file, url] of FONTS) {
  const text = readFileSync(path.join(root, 'assets/fonts', file), 'utf8');
  seen.set(`font:${name}`, {
    name: `${name} (font)`,
    version: '',
    license: 'OFL-1.1',
    author: text
      .split('\n')[0]
      .replace(/^Copyright \d{4} /, '')
      .replace(/ \(.*\)$/, ''),
    url,
    text,
  });
}

const entries = [...seen.values()].sort(
  (a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version),
);
// Same name and version reached twice through different paths: keep one.
const unique = entries.filter(
  (e, i) => i === 0 || e.name !== entries[i - 1].name || e.version !== entries[i - 1].version,
);

const gpl = unique.filter(e => /\b(A|L)?GPL\b/i.test(e.license) && !/\bOR\b/i.test(e.license));
if (gpl.length) {
  console.error(
    'GPL-family licenses found in runtime dependencies:',
    gpl.map(e => `${e.name}@${e.version} (${e.license})`),
  );
  process.exit(1);
}

const out = path.join(root, 'src/data/licenses.generated.json');
writeFileSync(out, JSON.stringify(unique, null, 2) + '\n');
console.log(`Wrote ${unique.length} licenses to ${path.relative(root, out)}`);
