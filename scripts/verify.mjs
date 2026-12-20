#!/usr/bin/env node
/**
 * DSH Plugin Forge Studio — dependency-free release self-check.
 * Usage: node scripts/verify.mjs [--release]
 * --release also checks the public release metadata and docs assets.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const release = process.argv.includes('--release');
const failures = [];
let checks = 0;

function read(rel, encoding = 'utf8') {
  return readFileSync(join(ROOT, rel), encoding);
}
function json(rel) {
  return JSON.parse(read(rel));
}
function check(ok, message, detail = '') {
  checks += 1;
  if (!ok) failures.push(detail ? `${message}: ${detail}` : message);
}
function checkNoThrow(fn, message) {
  try {
    fn();
  } catch (error) {
    failures.push(`${message}: ${error.message}`);
  }
  checks += 1;
}
function walk(rel = '') {
  const out = [];
  const full = join(ROOT, rel);
  for (const entry of readdir(full)) {
    const child = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...walk(child));
    else if (entry.isFile()) out.push(child.replaceAll('\\', '/'));
  }
  return out;
}
import { readdirSync } from 'node:fs';
function readdir(dir) {
  return readdirSync(dir, { withFileTypes: true });
}
function keys(value, prefix = '') {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return [prefix];
  return Object.keys(value).flatMap((key) => keys(value[key], prefix ? `${prefix}.${key}` : key));
}
function covered(file, patterns) {
  return patterns.some((raw) => {
    const pattern = raw.replace(/^\.\//, '').replace(/\/$/, '');
    if (pattern === file || file.startsWith(`${pattern}/`)) return true;
    if (pattern.includes('*')) {
      const re = new RegExp(`^${pattern.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]+')}$`);
      return re.test(file);
    }
    return false;
  });
}

const pkg = json('package.json');
const zh = json('locale/zh.json');
const en = json('locale/en.json');
const client = read('client.js');
const index = read('index.js');
const patch = read('cordis.patch.yml');

// --- package shape ---------------------------------------------------------
check(typeof pkg.name === 'string' && /^[a-z0-9][a-z0-9._~-]*$/.test(pkg.name), 'package name is a publishable npm name');
check(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(pkg.version), 'version is exact SemVer');
check(pkg.type === 'module' && typeof pkg.main === 'string', 'ESM package with main entry');
check(pkg.private !== true, 'package is public (private is not true)');
check(typeof pkg.license === 'string' && pkg.license === 'MIT', 'MIT license declared');
check(existsSync(join(ROOT, 'LICENSE')), 'LICENSE file exists');
check(Boolean(pkg.repository?.url) && pkg.repository.url.includes(pkg.name), 'repository URL matches package name');
check(Boolean(pkg.homepage) && pkg.homepage.startsWith('https://github.com/'), 'HTTPS GitHub homepage declared');
check(Boolean(pkg.engines?.dsh) && !pkg.engines.dsh.startsWith('workspace:'), 'dsh engines range declared');
check(Array.isArray(pkg.files) && pkg.files.length > 0, 'files whitelist declared');
check(pkg.dsh?.bundle?.patch === './cordis.patch.yml', 'dsh.bundle.patch points to cordis.patch.yml');
check(pkg.dsh?.client?.platform === 'web' && pkg.dsh.client.inject?.includes('@deepseek-ai/dsh-client-locale'), 'browser half declared');
check(pkg.exports?.['./client'] === './client.js' && pkg.exports?.['./package.json'] === './package.json', 'exports expose client and package.json');

for (const rel of ['package.json', 'index.js', 'publisher.js', 'client.js', 'lessons.seed.md', 'icon.svg', 'cordis.patch.yml', 'locale/zh.json', 'locale/en.json', 'README.md', 'README.en.md', 'CHANGELOG.md', 'LICENSE', 'persona-prefix.md', 'market.config.json', 'docs/DETAIL.zh.md', 'docs/DETAIL.md']) {
  check(existsSync(join(ROOT, rel)), `required file exists: ${rel}`);
}

// files whitelist: every non-internal file intended for release must be packable.
const always = new Set(['package.json', 'README.md', 'LICENSE', 'README']);
if (Array.isArray(pkg.files)) {
  const skip = new Set(['.git', 'dist', 'node_modules']);
  for (const file of walk()) {
    if (skip.has(file.split('/')[0]) || file.startsWith('.github/') || file.startsWith('.') || file === 'index.json') continue;
    if (!always.has(file)) check(covered(file, pkg.files), `files whitelist covers ${file}`);
  }
  for (const required of ['index.js', 'publisher.js', 'client.js', 'lessons.seed.md', 'cordis.patch.yml', 'icon.svg', 'persona-prefix.md', 'locale', 'docs', 'scripts', 'market.config.json']) {
    check(covered(required, pkg.files) || pkg.files.includes(required) || pkg.files.some((pattern) => pattern.startsWith(`${required}/`)), `files whitelist includes ${required}`);
  }
}

// --- syntax ----------------------------------------------------------------
for (const file of ['index.js', 'publisher.js', 'client.js', 'scripts/verify.mjs', 'scripts/build-index.mjs', 'scripts/pack.mjs', 'scripts/smoke-install.mjs', 'scripts/test-lessons.mjs', 'scripts/test-publisher.mjs']) {
  if (!existsSync(join(ROOT, file))) continue;
  const run = spawnSync(process.execPath, ['--check', join(ROOT, file)], { encoding: 'utf8' });
  check(run.status === 0, `node --check ${file}`, (run.stderr || '').trim().slice(0, 500));
}

// --- locale parity ---------------------------------------------------------
checkNoThrow(() => {
  const left = keys(zh).sort();
  const right = keys(en).sort();
  const missing = left.filter((k) => !right.includes(k));
  const extra = right.filter((k) => !left.includes(k));
  if (missing.length || extra.length) throw new Error(`zh/en differ; missing=${missing.join(',')} extra=${extra.join(',')}`);
}, 'locale key sets match');
check(zh.meta?.detail === 'docs/DETAIL.zh.md' && en.meta?.detail === 'docs/DETAIL.md', 'locale meta.detail paths match docs');
check(zh.meta?.title === 'DSH 插件工坊' && en.meta?.title === 'DSH Plugin Forge Studio', 'locale titles are branded consistently', `${zh.meta?.title} / ${en.meta?.title}`);

// --- prebuilt client / host contract --------------------------------------
check(client.includes(`id: '${pkg.name}'`), 'client module id equals package name');
check(client.includes(`const PACKAGE_NAME = '${pkg.name}';`), 'client config slot key equals package name');
check(!client.includes('@local/dsh-plugin-dev-preset'), 'client has no legacy private id');
check(client.includes('ctx.slots.inject(\'plugins.bundle.config\''), 'client injects plugins.bundle.config');
check(client.includes('ctx.locale.register(NS'), 'client registers locale dictionaries');
check(client.includes('apply(ctx)') && client.includes('return { name: MODULE_NAME, inject, apply }'), 'client returns a Cordis browser plugin');
check(client.includes("const API_BASE = '/api/plugin-forge';") && client.includes('fetch(API_BASE + path'), 'client reaches only its same-origin field-notes API');
check(!/\b(XMLHttpRequest|WebSocket|EventSource)\s*\(/.test(client), 'client uses no other transport');
check(client.includes("headers['X-Plugin-Forge'] = '1'") && client.includes("credentials: 'same-origin'"), 'handbook writes carry the plugin header and stay same-origin');
check(Buffer.byteLength(client, 'utf8') <= 320 * 1024, 'client bundle stays below 320 KiB');
check(/:root|document\.style|createElement\(['"]style/.test(client) === false, 'client does not inject unscoped global DOM styles');
check(!/https?:\/\/(?!github\.com\/lojokerol\/)/.test(client), 'client contains no third-party remote URLs');
check(index.includes('export const name') && index.includes('export function apply') && index.includes("export const inject = ['webServer', 'tools']"), 'host entry exports name, apply and service injection');
check(index.includes("name: 'plugin_forge_lessons'") && index.includes("kind: 'prefix'") && index.includes("auth: 'required'") && index.includes("path: API_PREFIX"), 'host registers authenticated API and agent tool');
check(index.includes('createLessonStore') && index.includes('ForgeStoreError') && index.includes("'CONFLICT'"), 'host exposes tested field-notes store and conflict handling');
check(index.includes('createPublisher') && index.includes('publisherToolDefinition') && read('publisher.js').includes("name: 'plugin_forge_publish'"), 'host exposes the release pipeline and its agent tool');
check(index.includes('/publish/dry-run') && index.includes('/publish/confirm') && index.includes('/publish/cancel'), 'host wires Dry Run, confirm and cancel routes');
check(read('publisher.js').includes('PLAN_TTL_MS') && read('publisher.js').includes('STALE_PLAN') && read('publisher.js').includes('CONFIRMATION_MISMATCH'), 'publisher enforces plan expiry, stale-plan detection and explicit confirmation');
check(read('lessons.seed.md').includes('LF-0001') && read('lessons.seed.md').split(/^### /m).length >= 10, 'seed handbook carries starter lessons');
check(patch.includes(`name: '${pkg.name}'`), 'cordis patch uses public package name');
check(patch.includes('id: plugin-dev-forge') && patch.includes('id: dsh-plugin-dev') && patch.includes('DSH 插件开发专家 · CUA'), 'preset and forge rows remain in patch');
check(!patch.includes('@local/'), 'cordis patch has no legacy private id');
check(existsSync(join(ROOT, pkg.icon?.replace(/^\.\//, '') || '')), 'declared icon file exists');
check(statSync(join(ROOT, 'icon.svg')).size <= 32768, 'icon fits 32 KiB inline market limit');

// --- docs / links ----------------------------------------------------------
for (const rel of ['README.md', 'README.en.md', 'docs/DETAIL.zh.md', 'docs/DETAIL.md']) {
  const text = read(rel);
  check(text.trim().length > 500, `${rel} has substantive content`);
  check(!text.includes('@local/dsh-plugin-dev-preset'), `${rel} has no legacy package id`);
  for (const match of text.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
    const target = match[1].trim().replace(/^<|>$/g, '').split(/\s+["']/)[0];
    if (/^(https?:|data:)/i.test(target)) continue;
    const file = resolve(dirname(join(ROOT, rel)), decodeURIComponent(target.split('#')[0]));
    check(existsSync(file), `${rel} image exists: ${target}`);
  }
}
for (const asset of ['docs/assets/forge-workshop.png', 'docs/assets/forge-blueprints.png', 'docs/assets/forge-checklist.png', 'docs/assets/forge-field-notes.png']) {
  if (release) check(existsSync(join(ROOT, asset)) && statSync(join(ROOT, asset)).size > 10000, `release showcase asset exists: ${asset}`);
}
if (release) {
  check(pkg.private !== true && pkg.version === '3.1.0', 'release version is 3.1.0');
  check(typeof pkg.author === 'string' && pkg.author.length > 0, 'release author declared');
  check(existsSync(join(ROOT, '.github/workflows/ci.yml')), 'CI workflow exists');
  check(Boolean(json('market.config.json').publishTimestamp), 'market publishTimestamp configured');
  check(!client.includes(`v${pkg.version.replace(/\.\d+$/, '')}`) || client.includes('FORGE_VERSION'), 'client exposes version marker');
  const readme = read('README.md');
  check(readme.includes('raw.githubusercontent.com') && readme.includes('index.json'), 'README documents custom market index URL');
  check(readme.includes(pkg.name), 'README names public package');
  check(readme.includes('docs/assets/forge-workshop.png'), 'README embeds workshop showcase');
}

// --- result ----------------------------------------------------------------
if (failures.length) {
  console.error(`\nDSH Plugin Forge self-check: ${failures.length} failed / ${checks} checks${release ? ' (release)' : ''}`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(`DSH Plugin Forge self-check: PASS — ${checks} checks${release ? ' (release mode)' : ''}`);
console.log(`  package: ${pkg.name}@${pkg.version}; client ${Buffer.byteLength(client, 'utf8')} bytes; locale keys ${keys(zh).length}`);
