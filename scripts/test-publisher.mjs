#!/usr/bin/env node
/**
 * End-to-end behaviour tests for the arbitrary-plugin release pipeline.
 * Real filesystem, git and npm pack run in a throw-away directory; only the
 * network-facing gh commands and git push are simulated.
 */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createPublisher, publisherToolDefinition, PublisherError } from '../index.js';
import { defaultRun } from '../publisher.js';

const temp = mkdtempSync(join(tmpdir(), 'dsh-forge-publisher-test-'));
let checks = 0;
const ok = (condition, message) => { assert.ok(condition, message); checks += 1; };
const eq = (actual, expected, message) => { assert.deepEqual(actual, expected, message); checks += 1; };

async function realRun(command, args, options = {}) {
  return defaultRun(command, args, { timeout: 120_000, ...options });
}

async function gitText(cwd, args) {
  const result = await realRun('git', args, { cwd });
  return result.stdout.trim();
}

function writeProject(dir, pkg) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
  writeFileSync(join(dir, 'index.js'), 'export const name = "demo-plugin";\nexport function apply() {}\n', 'utf8');
  writeFileSync(join(dir, 'README.md'), '# Demo plugin\n\nA minimal fixture for release tests.\n', 'utf8');
  writeFileSync(join(dir, 'icon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><rect width="24" height="24" fill="#5ee7ff"/></svg>\n', 'utf8');
}

function snapshotDir(dir) {
  const rows = [];
  function walk(current, rel = '') {
    for (const entry of readdirSync(current, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const childRel = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(join(current, entry.name), childRel);
      else if (entry.isFile()) rows.push(`${childRel}|${statSync(join(current, entry.name)).size}`);
    }
  }
  walk(dir);
  return rows;
}

const releasedTags = new Set();
const existingRepos = new Set();
const calls = [];
let releaseCreateArgs = null;

async function fakeRun(command, args, options = {}) {
  calls.push([command, ...args].join(' '));
  if (command === 'gh') {
    if (args[0] === 'auth' && args[1] === 'status') return { stdout: 'Logged in to github.com account tester\n', stderr: '' };
    if (args[0] === 'api' && args[1] === 'user') return { stdout: 'tester\n', stderr: '' };
    if (args[0] === 'repo' && args[1] === 'view') {
      if (existingRepos.has(args[2])) return { stdout: `{"nameWithOwner":"${args[2]}"}\n`, stderr: '' };
      throw Object.assign(new Error('repo not found'), { code: 1, stderr: 'Could not resolve to a Repository' });
    }
    if (args[0] === 'repo' && args[1] === 'create') {
      const full = args[2];
      existingRepos.add(full);
      await realRun('git', ['remote', 'add', 'origin', `https://github.com/${full}.git`], { cwd: options.cwd });
      return { stdout: '', stderr: '' };
    }
    if (args[0] === 'release' && args[1] === 'view') {
      const tag = args[2];
      if (releasedTags.has(tag)) return { stdout: '{"name":"ok"}\n', stderr: '' };
      throw Object.assign(new Error('release not found'), { code: 1, stderr: 'release not found' });
    }
    if (args[0] === 'release' && args[1] === 'create') {
      const tag = args[2];
      releasedTags.add(tag);
      releaseCreateArgs = args;
      return { stdout: `https://github.com/tester/demo-plugin/releases/tag/${tag}\n`, stderr: '' };
    }
    throw new Error(`Unexpected gh command: ${args.join(' ')}`);
  }
  if (command === 'git' && args[0] === 'push') return { stdout: '', stderr: '' };
  return realRun(command, args, options);
}

process.env.GIT_AUTHOR_NAME = 'Forge Test';
process.env.GIT_AUTHOR_EMAIL = 'forge-test@example.invalid';
process.env.GIT_COMMITTER_NAME = 'Forge Test';
process.env.GIT_COMMITTER_EMAIL = 'forge-test@example.invalid';

try {
  const releasesRoot = join(temp, 'releases');
  const project = join(temp, 'demo-plugin');
  const pkg = {
    name: 'demo-plugin',
    version: '1.0.0',
    description: 'A generic plugin fixture with no custom index config.',
    type: 'module',
    main: 'index.js',
    license: 'MIT',
    engines: { dsh: '^0.3.0' },
    dsh: { bundle: { patch: './cordis.patch.yml' } },
    files: ['index.js', 'README.md', 'icon.svg'],
  };
  writeProject(project, pkg);
  const beforeFiles = snapshotDir(project);
  const publisher = createPublisher({ releasesRoot, run: fakeRun });

  // --- Dry Run is strictly read-only --------------------------------------
  const dry = await publisher.dryRun({ dir: project, version: 'minor', visibility: 'public' });
  ok(dry.ok === true && dry.planId.length >= 16, 'dry run returns a plan id');
  eq(dry.project.targetVersion, '1.1.0', 'minor bump computes the target version');
  eq(dry.release.confirmation, 'demo-plugin@1.1.0', 'confirmation phrase binds package and version');
  eq(dry.repo.full, 'tester/demo-plugin', 'missing owner is resolved from gh');
  eq(dry.repo.willCreate, true, 'dry run plans to create the new GitHub repository');
  eq(dry.git.hasRepo, false, 'new project is recognised as non-git');
  ok(dry.warnings.some((item) => item.code === 'NEW_GIT'), 'new Git init is surfaced as a warning');
  eq(snapshotDir(project), beforeFiles, 'dry run does not touch the project filesystem');
  eq(existsSync(join(project, '.git')), false, 'dry run does not initialise Git');
  eq(existsSync(releasesRoot), false, 'dry run does not create the release directory');
  eq(JSON.parse(readFileSync(join(project, 'package.json'), 'utf8')).version, '1.0.0', 'dry run leaves package.json untouched');
  ok(!calls.some((line) => /^git (?:add|commit|init|push|tag)|^npm /i.test(line)), 'dry run executes no mutating git or npm command');

  // --- confirmation gate ---------------------------------------------------
  await assert.rejects(
    publisher.confirm({ planId: dry.planId, confirmation: 'demo-plugin@9.9.9' }),
    (error) => error instanceof PublisherError && error.code === 'CONFIRMATION_MISMATCH' && error.status === 400,
  );
  checks += 1;
  eq(existsSync(join(project, '.git')), false, 'a wrong confirmation never starts the job');
  const accepted = await publisher.confirm({ planId: dry.planId, confirmation: dry.release.confirmation });
  ok(accepted.accepted === true && accepted.job.status === 'running', 'matching confirmation starts a background job');
  const finished = await publisher.waitForJob(accepted.job.id, 30000);
  eq(finished.status, 'completed', 'full new-project pipeline completes');
  ok(finished.steps.every((step) => step.status === 'done'), 'every release step completes');

  // --- version, artifacts and checksum ------------------------------------
  const afterPkg = JSON.parse(readFileSync(join(project, 'package.json'), 'utf8'));
  eq(afterPkg.version, '1.1.0', 'package.json is bumped in place');
  const result = finished.result;
  ok(result && result.ok === true, 'completed job exposes a result');
  ok(existsSync(result.artifacts.tarball) && statSync(result.artifacts.tarball).size > 100, 'tarball exists in the external release directory');
  const bytes = readFileSync(result.artifacts.tarball);
  ok(result.artifacts.sha256 === (await import('node:crypto')).createHash('sha256').update(bytes).digest('hex'), 'reported SHA-256 matches tarball bytes');
  eq(readFileSync(result.artifacts.checksumFile, 'utf8'), `${result.artifacts.sha256}  ${result.artifacts.tarballName}\n`, 'checksum file uses standard sha256sum format');
  const manifest = JSON.parse(readFileSync(result.artifacts.manifestFile, 'utf8'));
  ok(manifest.version === '1.1.0' && manifest.sha256 === result.artifacts.sha256 && manifest.size === bytes.length, 'release manifest matches tarball identity');

  // --- Git repository, commits, tag, remote and Release -------------------
  eq(await gitText(project, ['rev-parse', 'HEAD']), result.indexCommit, 'HEAD is the market-index commit');
  eq(await gitText(project, ['branch', '--show-current']), 'main', 'new repository uses main');
  eq(await gitText(project, ['status', '--porcelain', '--untracked-files=all']), '', 'working tree is clean after release');
  eq(await gitText(project, ['remote', 'get-url', 'origin']), 'https://github.com/tester/demo-plugin.git', 'origin is configured by gh repo create');
  eq(await gitText(project, ['tag', '--list', 'v1.1.0']), 'v1.1.0', 'annotated release tag exists');
  const subjects = await gitText(project, ['log', '-2', '--format=%s']);
  eq(subjects.split(/\r?\n/), ['chore: publish DSH market index for 1.1.0', 'release: demo-plugin@1.1.0'], 'release commit followed by index commit');
  eq(await gitText(project, ['diff-tree', '--no-commit-id', '--name-only', '-r', 'HEAD']), 'index.json', 'index commit changes only index.json');
  ok(result.sourceCommit !== result.indexCommit, 'source and index commits are distinct');
  eq(result.releaseUrl, 'https://github.com/tester/demo-plugin/releases/tag/v1.1.0', 'Release URL is surfaced');
  ok(await gitText(project, ['show', '--format=%s', '--no-patch', result.sourceCommit]) === 'release: demo-plugin@1.1.0', 'source commit is the release commit');
  ok(calls.some((line) => line.includes('repo create tester/demo-plugin --public')), 'gh repo create is invoked as public');
  ok(calls.some((line) => line.includes('git push -u origin main')), 'main is pushed with upstream tracking');
  ok(calls.some((line) => line.includes('git push origin refs/tags/v1.1.0')), 'release tag is pushed');
  ok(releaseCreateArgs && releaseCreateArgs.includes(result.artifacts.tarball) && releaseCreateArgs.includes(result.artifacts.checksumFile) && releaseCreateArgs.includes(result.artifacts.manifestFile), 'Release uploads tarball, checksum and manifest');
  eq(finished.release.assets.length, 3, 'release reports three uploaded assets');

  // --- DSH market index format 1 ------------------------------------------
  const index = JSON.parse(readFileSync(join(project, 'index.json'), 'utf8'));
  eq(index.format, 1, 'index declares format 1');
  eq(index.plugins.length, 1, 'index contains the released plugin');
  const entry = index.plugins[0];
  eq(entry.name, 'demo-plugin', 'index names the package');
  eq(entry.versions[0].version, '1.1.0', 'index pins the new version');
  eq(entry.versions[0].source.commit, result.sourceCommit, 'index pins the source commit');
  eq(entry.versions[0].source.url, 'https://github.com/tester/demo-plugin', 'index uses canonical repository URL');
  eq(entry.repository.url, 'https://github.com/tester/demo-plugin', 'plugin repository URL is canonical');
  eq(entry.metadata.category, 'developer-tools', 'generic plugins get a declared default category');
  ok(entry.icon.startsWith('data:image/svg+xml;base64,'), 'project icon is embedded as a data URL');
  eq(result.rawIndexUrl, 'https://raw.githubusercontent.com/tester/demo-plugin/main/index.json', 'raw index URL is reported');

  // --- existing repository: dirty worktree + existing remote ---------------
  writeFileSync(join(project, 'README.md'), '# Demo plugin\n\nChanged before the next release.\n', 'utf8');
  const next = await publisher.dryRun({ dir: project, version: 'patch' });
  eq(next.project.targetVersion, '1.1.1', 'existing repository can dry-run a patch bump');
  eq(next.git.hasRepo, true, 'existing repository is reused');
  eq(next.repo.hasRemote, true, 'existing origin is reused');
  eq(next.repo.exists, true, 'existing GitHub repository is detected');
  ok(next.warnings.some((item) => item.code === 'DIRTY_TREE' && item.params.count === 1), 'dirty worktree is disclosed in the plan');
  ok(next.warnings.some((item) => item.code === 'REPO_EXISTING'), 'pushing to an existing repository is disclosed');

  // --- stale plan cannot be confirmed after project changes ----------------
  const staleDir = join(temp, 'stale-plugin');
  writeProject(staleDir, { ...pkg, name: 'stale-plugin' });
  const stalePublisher = createPublisher({ releasesRoot, run: fakeRun });
  const stale = await stalePublisher.dryRun({ dir: staleDir, version: 'patch' });
  const changed = JSON.parse(readFileSync(join(staleDir, 'package.json'), 'utf8'));
  changed.description = `${changed.description} changed after dry run`;
  writeFileSync(join(staleDir, 'package.json'), `${JSON.stringify(changed, null, 2)}\n`, 'utf8');
  await assert.rejects(
    stalePublisher.confirm({ planId: stale.planId, confirmation: stale.release.confirmation }),
    (error) => error instanceof PublisherError && error.code === 'STALE_PLAN' && error.status === 409,
  );
  checks += 1;
  eq(existsSync(join(staleDir, '.git')), false, 'stale plan is rejected before any mutation');

  // --- secret-like files block even the dry run -----------------------------
  const secretDir = join(temp, 'secret-plugin');
  writeProject(secretDir, { ...pkg, name: 'secret-plugin' });
  writeFileSync(join(secretDir, '.env'), 'TOKEN=do-not-commit\n', 'utf8');
  await assert.rejects(
    publisher.dryRun({ dir: secretDir, version: 'patch' }),
    (error) => error instanceof PublisherError && error.code === 'SENSITIVE_FILE' && error.details.files.includes('.env'),
  );
  checks += 1;
  eq(existsSync(join(secretDir, '.git')), false, 'sensitive file blocks before initialisation');

  // --- bad parameters and busy guard ---------------------------------------
  await assert.rejects(publisher.dryRun({ dir: secretDir, version: '0.9.0' }), (error) => error.code === 'VERSION_LOWER');
  await assert.rejects(publisher.dryRun({ dir: project, version: '0.0.1' }), (error) => error.code === 'VERSION_LOWER');
  await assert.rejects(publisher.dryRun({ dir: project, visibility: 'team' }), (error) => error.code === 'VALIDATION');
  checks += 3;

  // --- agent tool contract --------------------------------------------------
  const toolDir = join(temp, 'tool-plugin');
  writeProject(toolDir, { ...pkg, name: 'tool-plugin' });
  const tool = publisherToolDefinition(publisher);
  eq(tool.name, 'plugin_forge_publish', 'publisher tool uses its public name');
  const toolDry = await tool.execute({ action: 'dry_run', dir: toolDir, version: 'patch' });
  ok(toolDry.ok === true && toolDry.message.includes('Dry Run 完成') && toolDry.message.includes('二次确认短语'), 'tool dry_run returns a human-confirmable plan');
  ok(toolDry.plan?.planId && toolDry.message.includes(toolDry.plan.release.confirmation), 'tool message includes the confirmation phrase');
  const badConfirm = await tool.execute({ action: 'confirm', planId: 'missing', confirmation: 'nope' });
  ok(badConfirm.ok === false && badConfirm.message.includes('PLAN_NOT_FOUND'), 'tool reports missing plans without throwing');
  const cancelled = await tool.execute({ action: 'cancel', planId: toolDry.plan.planId });
  ok(cancelled.ok === true && cancelled.cancelled === true, 'tool cancels a pending dry-run plan');
  const status = await tool.execute({ action: 'status' });
  ok(status.ok === true && status.message.includes('demo-plugin@1.1.0') && status.message.includes('[completed]'), 'tool status lists recent completed jobs');

  console.log(`Publisher tests: PASS — ${checks} checks`);
  console.log('  dry-run read-only, confirmation gate, version, tarball/SHA-256, manifest, git init/commit/push, tag, release assets, market index, dirty repo, stale plan, secret block, tool');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
