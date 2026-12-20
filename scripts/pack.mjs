#!/usr/bin/env node
/** Reproducible release pack: npm pack + tarball inspection + sha256 manifest. */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultRun } from '../publisher.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const dist = join(ROOT, 'dist');
mkdirSync(dist, { recursive: true });

let npm;
try {
  npm = await defaultRun('npm', ['pack', '--json', '--pack-destination', dist], { cwd: ROOT });
} catch (error) {
  console.error(error.stderr || error.stdout || error.message);
  process.exit(typeof error.code === 'number' ? error.code : 1);
}
let packed;
try {
  const parsed = JSON.parse(npm.stdout.slice(npm.stdout.indexOf('[')));
  packed = parsed[0];
} catch (error) {
  console.error('Could not parse npm pack --json output:', error.message, '\n', npm.stdout.slice(-2000), '\n', npm.stderr.slice(-2000));
  process.exit(1);
}
if (!packed?.filename) throw new Error('npm pack returned no filename');
const tarball = join(dist, packed.filename);
const bytes = readFileSync(tarball);
const sha256 = createHash('sha256').update(bytes).digest('hex');

const listRun = spawnSync('tar', ['-tzf', tarball], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
if (listRun.status !== 0) throw new Error(`tar listing failed: ${listRun.stderr}`);
const entries = listRun.stdout.split(/\r?\n/).filter(Boolean).map((x) => x.replace(/\\/g, '/'));
const required = ['package/package.json', 'package/index.js', 'package/publisher.js', 'package/client.js', 'package/lessons.seed.md', 'package/cordis.patch.yml', 'package/icon.svg', 'package/locale/zh.json', 'package/locale/en.json', 'package/persona-prefix.md', 'package/README.md', 'package/README.en.md', 'package/CHANGELOG.md', 'package/LICENSE', 'package/docs/DETAIL.zh.md', 'package/docs/DETAIL.md', 'package/docs/PUBLISHING.zh.md', 'package/docs/PUBLISHING.en.md', 'package/scripts/verify.mjs', 'package/scripts/test-lessons.mjs', 'package/scripts/test-publisher.mjs', 'package/scripts/build-index.mjs', 'package/scripts/pack.mjs', 'package/scripts/smoke-install.mjs', 'package/market.config.json'];
for (const entry of required) if (!entries.includes(entry)) throw new Error(`tarball is missing ${entry}`);
for (const forbidden of ['package/.git/', 'package/node_modules/', 'package/dist/']) {
  if (entries.some((entry) => entry.startsWith(forbidden))) throw new Error(`tarball unexpectedly includes ${forbidden}`);
}
const manifest = {
  schema: 1,
  name: packed.name,
  version: packed.version,
  filename: packed.filename,
  tarball: `dist/${packed.filename}`,
  size: bytes.length,
  unpackedSize: packed.unpackedSize,
  fileCount: entries.length,
  sha256,
  integrity: packed.integrity,
  generatedAt: new Date().toISOString(),
};
writeFileSync(join(dist, 'release-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(`Packed: ${manifest.tarball}`);
console.log(`  ${manifest.size} bytes, ${manifest.fileCount} entries, sha256 ${sha256}`);
console.log(`  manifest: dist/release-manifest.json`);
