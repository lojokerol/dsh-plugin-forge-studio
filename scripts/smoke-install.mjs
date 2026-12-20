#!/usr/bin/env node
/**
 * Install the freshly packed tarball into a throw-away npm project, then import
 * its public entries from the installed location. This proves the tarball is
 * self-contained (not just that the source directory works).
 */
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = join(ROOT, 'dist', 'release-manifest.json');
if (!existsSync(manifestPath)) throw new Error('dist/release-manifest.json missing; run npm run pack:dist first');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const tarball = join(ROOT, manifest.tarball);
if (!existsSync(tarball)) throw new Error(`tarball missing: ${tarball}`);
const temp = mkdtempSync(join(tmpdir(), 'dsh-plugin-forge-smoke-'));
try {
  writeFileSync(join(temp, 'package.json'), JSON.stringify({ name: 'forge-install-smoke', private: true, version: '1.0.0', type: 'module' }), 'utf8');
  const install = spawnSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', tarball], {
    cwd: temp, encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 16 * 1024 * 1024,
  });
  if (install.status !== 0) throw new Error(`npm install failed:\n${install.stderr || install.stdout}`);
  const installed = join(temp, 'node_modules', manifest.name);
  for (const rel of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'persona-prefix.md', 'locale/zh.json', 'locale/en.json', 'docs/DETAIL.zh.md', 'docs/DETAIL.md', 'README.md', 'README.en.md', 'LICENSE', 'CHANGELOG.md']) {
    if (!existsSync(join(installed, rel))) throw new Error(`installed package is missing ${rel}`);
  }
  const host = await import(`${pathToFileURL(join(installed, 'index.js')).href}?t=${Date.now()}`);
  if (host.name !== 'plugin-dev-forge' || typeof host.apply !== 'function') throw new Error('installed host entry has unexpected exports');
  const installedPkg = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8'));
  if (installedPkg.name !== manifest.name || installedPkg.version !== manifest.version) throw new Error('installed identity differs from pack manifest');
  const client = readFileSync(join(installed, 'client.js'), 'utf8');
  if (!client.includes(`const PACKAGE_NAME = '${manifest.name}';`)) throw new Error('installed client slot key differs from package name');
  console.log(`Install smoke: PASS — ${manifest.name}@${manifest.version} installed from tarball into a clean project`);
  console.log(`  installed bytes: ${readFileSync(tarball).length}; host exports: name=${host.name}, apply=${typeof host.apply}`);
} finally {
  if (!process.env.FORGE_KEEP_SMOKE_DIR) rmSync(temp, { recursive: true, force: true });
  else console.log(`  kept temp project: ${temp}`);
}
