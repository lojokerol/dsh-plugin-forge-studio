#!/usr/bin/env node
/**
 * Generate the DSH plugin-market format 1 index from package.json + market.config.json.
 * The commit is the current Git HEAD (or MARKET_COMMIT / --commit), so the
 * index always installs the exact source it was built from.
 *
 *   node scripts/build-index.mjs            write ./index.json
 *   node scripts/build-index.mjs --check    validate existing index, fail if stale
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const check = args.includes('--check');
const commitArgIndex = args.indexOf('--commit');

function git(args) {
  return spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
}
function read(rel) {
  return readFileSync(join(ROOT, rel), 'utf8');
}
const pkg = JSON.parse(read('package.json'));
const cfg = JSON.parse(read('market.config.json'));

const canonicalRepo = (pkg.repository?.url || '')
  .replace(/^git\+/, '')
  .replace(/\.git$/i, '')
  .replace(/\/$/, '');
if (!/^https:\/\/github\.com\/[^/]+\/[^/]+$/.test(canonicalRepo)) {
  throw new Error(`package.json repository.url must resolve to https://github.com/<owner>/<repo>: ${pkg.repository?.url}`);
}
const homepage = (pkg.homepage || canonicalRepo).replace(/#.*$/, '');
const iconFile = resolve(ROOT, pkg.icon || './icon.svg');
const iconMime = { '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }[iconFile.slice(iconFile.lastIndexOf('.')).toLowerCase()];
if (!iconMime || !existsSync(iconFile)) throw new Error(`Unsupported or missing package icon: ${pkg.icon}`);
const iconBytes = readFileSync(iconFile);
if (iconBytes.length > 32 * 1024) throw new Error(`Icon exceeds 32 KiB inline market limit (${iconBytes.length} bytes)`);

let commit = commitArgIndex >= 0 ? args[commitArgIndex + 1] : (process.env.MARKET_COMMIT || '');
const gitAvailable = git(['rev-parse', '--is-inside-work-tree']).status === 0;
if (check) {
  if (!existsSync(join(ROOT, 'index.json'))) throw new Error('index.json is missing; run npm run market:index');
  const existing = JSON.parse(read('index.json'));
  commit = existing.plugins?.[0]?.versions?.[0]?.source?.commit || '';
} else if (!commit) {
  const head = git(['rev-parse', '--verify', 'HEAD']);
  if (head.status === 0) commit = head.stdout.trim();
}
if (!/^[0-9a-f]{40}$/.test(commit || '')) {
  throw new Error('Cannot determine release commit. Commit the repository first, or pass --commit <40-char sha> / MARKET_COMMIT.');
}
if (gitAvailable && !check && !process.env.MARKET_ALLOW_DIRTY) {
  const dirty = git(['status', '--porcelain', '--', '.', ':(exclude)index.json']);
  if (dirty.stdout.trim()) {
    throw new Error(`Working tree has uncommitted changes; commit them before generating the install-by-commit index:\n${dirty.stdout.trim()}`);
  }
}

const timestamp = Number(cfg.publishTimestamp);
if (!Number.isInteger(timestamp) || timestamp < 0 || timestamp >= 1e11) throw new Error('market.config.json publishTimestamp must be Unix seconds');

const index = {
  format: 1,
  title: cfg.title,
  description: cfg.description,
  metadata: cfg.metadata,
  plugins: [{
    name: pkg.name,
    title: cfg.pluginTitle,
    description: cfg.pluginDescription,
    icon: `data:${iconMime};base64,${iconBytes.toString('base64')}`,
    author: typeof pkg.author === 'string' ? pkg.author : (pkg.author?.name || ''),
    homepage,
    repository: { url: canonicalRepo },
    metadata: {
      category: cfg.pluginMetadata.category,
      keywords: cfg.pluginMetadata.keywords,
      labels: cfg.pluginMetadata.labels,
      sortKeys: { updated: timestamp },
    },
    versions: [{
      version: pkg.version,
      publishTimestamp: timestamp,
      source: { type: 'git', url: canonicalRepo, commit },
      engines: { dsh: pkg.engines.dsh },
    }],
  }],
};
const serialized = `${JSON.stringify(index, null, 2)}\n`;

// Structural preflight: the official parser requires en on every localized
// text and every referenced category/label/sort key to be declared.
function localized(value, where) {
  if (typeof value === 'string') return;
  if (!value || typeof value !== 'object' || typeof value.en !== 'string' || !value.en.trim()) throw new Error(`${where} must contain an English string`);
  for (const lang of Object.keys(value)) if (!/^[a-z]{2,8}(?:-[a-z0-9]{1,8})*$/.test(lang)) throw new Error(`${where}.${lang} is not a language id`);
}
localized(index.title, '$.title');
localized(index.description, '$.description');
for (const group of ['categories', 'labels', 'sortKeys']) {
  for (const [id, declaration] of Object.entries(index.metadata[group] || {})) localized(declaration.title, `$.metadata.${group}.${id}.title`);
}
const p = index.plugins[0];
localized(p.title, '$.plugins[0].title');
localized(p.description, '$.plugins[0].description');
if (!Object.hasOwn(index.metadata.categories, p.metadata.category)) throw new Error('pluginMetadata.category must reference a declared category');
for (const label of p.metadata.labels) if (!Object.hasOwn(index.metadata.labels, label)) throw new Error(`undeclared label: ${label}`);
for (const id of Object.keys(p.metadata.sortKeys)) if (!Object.hasOwn(index.metadata.sortKeys, id)) throw new Error(`undeclared sortKey: ${id}`);

if (check) {
  const existing = JSON.parse(read('index.json'));
  if (JSON.stringify(existing) !== JSON.stringify(index) || read('index.json') !== serialized) {
    throw new Error('index.json does not match package metadata/market.config.json; run npm run market:index and commit it');
  }
  // The index necessarily lives in the commit after the source commit it
  // pins (a commit cannot contain its own SHA). Accept that one-commit lag
  // only when the installable source tree is byte-identical apart from index.json.
  if (gitAvailable && !process.env.MARKET_COMMIT) {
    if (git(['cat-file', '-e', `${commit}^{commit}`]).status !== 0) throw new Error(`pinned source commit ${commit} does not exist in this clone`);
    const diff = git(['diff', '--name-only', commit, 'HEAD', '--', '.', ':(exclude)index.json']);
    if (diff.status !== 0) throw new Error(`git diff failed: ${diff.stderr.trim()}`);
    if (diff.stdout.trim()) throw new Error(`index.json pins stale source ${commit}; changed since then:\n${diff.stdout.trim()}`);
    const dirty = git(['status', '--porcelain', '--', '.', ':(exclude)index.json']);
    if (dirty.stdout.trim()) throw new Error(`working tree has uncommitted source changes:\n${dirty.stdout.trim()}`);
  }
  console.log(`Market index check: PASS — ${pkg.name}@${pkg.version} @ ${commit}`);
} else {
  writeFileSync(join(ROOT, 'index.json'), serialized, 'utf8');
  console.log(`Market index written: index.json`);
  console.log(`  ${pkg.name}@${pkg.version} -> ${canonicalRepo} @ ${commit}`);
  console.log(`  raw index URL: https://raw.githubusercontent.com/${canonicalRepo.replace('https://github.com/', '')}/main/index.json`);
}
