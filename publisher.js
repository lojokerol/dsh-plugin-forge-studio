// Full release pipeline for arbitrary DSH plugin projects.
//
// The publisher is deliberately split into two phases:
//   dryRun()  - read-only inspection, returns a short-lived plan + digest;
//   confirm() - re-inspects the project, requires the exact `name@version`
//               confirmation phrase, then executes the plan in a background job.
//
// No third-party packages are used. Every external command is executed without
// a shell; on Windows npm is launched through its bundled npm-cli.js. All
// user-provided values are validated before they become arguments.
import { createHash, randomBytes } from 'node:crypto';
import { execFile } from 'node:child_process';
import { existsSync, promises as fs, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { promisify } from 'node:util';

export class PublisherError extends Error {
  constructor(message, status = 400, code = 'PUBLISH_ERROR', details = null) {
    super(message);
    this.name = 'PublisherError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const execFileAsync = promisify(execFile);
const PACKAGE_RE = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._~-]*$/;
const VERSION_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const OWNER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const REPO_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;
const SAFE_SCAN_ROOTS = /^(?:\.git|node_modules|dist|coverage|\.next|\.cache|\.turbo|\.forge-release)$/;
const PLAN_TTL_MS = 15 * 60 * 1000;
const JOB_HISTORY = 24;
const MAX_SCAN_FILES = 2500;
const MAX_TOOL_WAIT_MS = 240_000;

const MIME = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function newId(bytes = 8) {
  return randomBytes(bytes).toString('hex');
}

function nowIso() {
  return new Date().toISOString();
}

function tail(value, limit = 3000) {
  const text = String(value ?? '');
  return text.length > limit ? `…${text.slice(-limit)}` : text;
}

function optionalText(value, max = 200) {
  if (value === undefined || value === null) return '';
  const text = String(value).trim();
  if (text.length > max) throw new PublisherError(`参数过长（上限 ${max} 字符）。`, 400, 'VALIDATION');
  return text;
}

function semverParts(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:[-+][0-9A-Za-z.-]+)?$/.exec(version);
  if (!match) throw new PublisherError(`版本号不是有效的 SemVer：${version}`, 400, 'VERSION_INVALID');
  return match.slice(1).map(Number);
}

function nextVersion(current, requested) {
  const choice = String(requested || 'patch').trim().toLowerCase();
  if (['patch', 'minor', 'major'].includes(choice)) {
    const [major, minor, patch] = semverParts(current);
    if (choice === 'major') return `${major + 1}.0.0`;
    if (choice === 'minor') return `${major}.${minor + 1}.0`;
    return `${major}.${minor}.${patch + 1}`;
  }
  if (!VERSION_RE.test(choice)) {
    throw new PublisherError('版本必须是 patch、minor、major 或精确的 SemVer（如 1.4.0）。', 400, 'VERSION_INVALID');
  }
  return choice;
}

function compareSemver(left, right) {
  const a = semverParts(left);
  const b = semverParts(right);
  for (let i = 0; i < 3; i += 1) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

function isMissing(error) {
  return error?.code === 'ENOENT';
}

async function pathExists(path) {
  try {
    await fs.stat(path);
    return true;
  } catch (error) {
    if (isMissing(error)) return false;
    throw error;
  }
}

function samePath(left, right) {
  const canonical = (value) => {
    let full = resolve(value);
    try {
      // Git on Windows can return the 8.3 short form while mkdtemp returns the
      // long form (or vice versa). Compare real filesystem identities.
      full = realpathSync.native(full);
    } catch {
      // Fall back to a lexical comparison for paths that do not exist.
    }
    return full.replaceAll('/', sep).toLowerCase();
  };
  const a = canonical(left);
  const b = canonical(right);
  return a === b;
}

function parseGitHubRemote(remote) {
  const raw = String(remote || '').trim();
  if (!raw) return null;
  const patterns = [
    /^https:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/i,
    /^git@github\.com:([^/]+)\/([^/]+?)(?:\.git)?$/i,
    /^ssh:\/\/git@github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/i,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(raw);
    if (!match) continue;
    const owner = match[1];
    const name = match[2];
    if (!OWNER_RE.test(owner) || !REPO_RE.test(name)) return null;
    return { owner, name, full: `${owner}/${name}`, url: `https://github.com/${owner}/${name}`, raw };
  }
  return null;
}

let npmCliCache;

async function findNpmCli() {
  if (npmCliCache !== undefined) return npmCliCache;
  const candidates = [];
  if (process.env.npm_execpath && /npm-cli\.js$/i.test(process.env.npm_execpath)) {
    candidates.push(process.env.npm_execpath);
  }
  candidates.push(join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'));
  try {
    const found = await execFileAsync(process.platform === 'win32' ? 'where' : 'which', ['npm'], {
      windowsHide: true,
      timeout: 10_000,
      maxBuffer: 1024 * 1024,
    });
    for (const raw of String(found.stdout ?? '').split(/\r?\n/)) {
      const candidate = raw.trim().replace(/^"|"$/g, '');
      if (!candidate) continue;
      candidates.push(candidate);
      if (/npm\.(?:cmd|ps1)$/i.test(candidate)) {
        candidates.push(join(dirname(candidate), 'node_modules', 'npm', 'bin', 'npm-cli.js'));
      }
    }
  } catch {
    // A missing `where`/`which` is fine when npm_execpath or the sibling path works.
  }
  npmCliCache = candidates.find((candidate) => existsSync(candidate)) || null;
  return npmCliCache;
}

export async function defaultRun(command, args, options = {}) {
  const env = { ...process.env, ...(options.env || {}) };
  const opts = {
    cwd: options.cwd,
    env,
    timeout: options.timeout ?? 180_000,
    maxBuffer: 32 * 1024 * 1024,
    windowsHide: true,
  };
  if (process.platform === 'win32' && command === 'npm') {
    const npmCli = await findNpmCli();
    if (!npmCli) {
      throw new Error('Cannot locate npm-cli.js. Install Node.js with npm on PATH before publishing.');
    }
    // When the host is Electron, ELECTRON_RUN_AS_NODE lets its executable run
    // npm's JavaScript entry point as Node; it is harmless for a normal node.exe.
    return execFileAsync(process.execPath, [npmCli, ...args], {
      ...opts,
      env: { ...env, ELECTRON_RUN_AS_NODE: '1' },
    });
  }
  return execFileAsync(command, args, opts);
}

function makeRunner(custom) {
  return async function run(command, args, options = {}) {
    const result = await (custom || defaultRun)(command, args, options);
    if (result && typeof result === 'object') {
      return { stdout: String(result.stdout ?? ''), stderr: String(result.stderr ?? '') };
    }
    return { stdout: String(result ?? ''), stderr: '' };
  };
}

async function capture(run, command, args, options = {}) {
  try {
    const result = await run(command, args, options);
    return { ok: true, status: 0, stdout: String(result.stdout ?? ''), stderr: String(result.stderr ?? '') };
  } catch (error) {
    const status = typeof error?.code === 'number' ? error.code : (Number.isInteger(error?.status) ? error.status : 1);
    return {
      ok: false,
      status,
      stdout: String(error?.stdout ?? ''),
      stderr: String(error?.stderr ?? error?.message ?? ''),
    };
  }
}

function must(result, message, code, details = null) {
  if (result.ok) return result.stdout.trim();
  throw new PublisherError(message, 500, code, details || { stderr: tail(result.stderr || result.stdout, 1500) });
}

async function readJson(file) {
  let raw;
  try {
    raw = await fs.readFile(file, 'utf8');
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
  try {
    return { raw, value: JSON.parse(raw.replace(/^\uFEFF/, '')) };
  } catch {
    throw new PublisherError(`${basename(file)} 不是有效的 JSON。`, 400, 'INVALID_JSON');
  }
}

function indentOf(raw, fallback = 2) {
  const match = /\n([ \t]+)"/.exec(String(raw || ''));
  return match ? match[1] : ' '.repeat(fallback);
}

function serializeJson(value, indent = 2, newline = '\n') {
  return `${JSON.stringify(value, null, typeof indent === 'number' ? indent : indent)}${newline}`;
}

async function writeJson(file, value, indent = 2) {
  await fs.writeFile(file, serializeJson(value, indent), 'utf8');
}

async function writeText(file, content) {
  await fs.writeFile(file, content, 'utf8');
}

async function scanSensitive(dir) {
  const findings = [];
  let visited = 0;
  async function walk(current, rel, depth) {
    if (depth > 4 || visited > MAX_SCAN_FILES) return;
    let entries;
    try {
      entries = await fs.readdir(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (visited > MAX_SCAN_FILES) return;
      const childRel = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        if (SAFE_SCAN_ROOTS.test(entry.name)) continue;
        await walk(join(current, entry.name), childRel, depth + 1);
        continue;
      }
      if (!entry.isFile()) continue;
      visited += 1;
      const lower = entry.name.toLowerCase();
      const publicExample = /^\.env\.(example|sample|template)$/i.test(entry.name) || /\.pub$/i.test(entry.name);
      const sensitive =
        /^\.env(?:\..+)?$/i.test(entry.name) ||
        /^\.(?:npmrc|pypirc|netrc|git-credentials)$/i.test(entry.name) ||
        /^id_(?:rsa|ed25519|ecdsa|dsa)$/i.test(entry.name) ||
        /\.(?:pem|key|p12|pfx|kdbx)$/i.test(entry.name) ||
        lower === 'credentials.json' ||
        lower === 'service-account.json';
      if (sensitive && !publicExample) findings.push(childRel);
      if (findings.length >= 12) return;
    }
  }
  await walk(dir, '', 0);
  return findings;
}

async function fingerprint(dir) {
  const rows = [];
  let visited = 0;
  async function walk(current, rel, depth) {
    if (depth > 8 || visited > MAX_SCAN_FILES) return;
    let entries;
    try {
      entries = await fs.readdir(current, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (visited > MAX_SCAN_FILES) return;
      if (entry.isSymbolicLink()) continue;
      const childRel = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (SAFE_SCAN_ROOTS.test(entry.name) || entry.name === '.forge-release') continue;
        await walk(join(current, entry.name), childRel, depth + 1);
      } else if (entry.isFile()) {
        visited += 1;
        try {
          const stat = await fs.stat(join(current, entry.name));
          rows.push(`${childRel}|${stat.size}|${Math.round(stat.mtimeMs)}`);
        } catch {
          // A file disappearing during inspection changes the fingerprint on
          // the next pass and will be treated as a stale plan.
        }
      }
    }
  }
  await walk(dir, '', 0);
  return sha256(rows.join('\n'));
}

async function resolveIcon(dir, pkg) {
  const declared = typeof pkg.icon === 'string' ? pkg.icon.trim() : '';
  const fallbackName = String(pkg.name || 'dsh-plugin').split('/').pop() || 'dsh-plugin';
  const initial = (fallbackName.match(/[A-Za-z0-9]/)?.[0] || 'D').toUpperCase();
  const fallback = {
    ok: false,
    fallback: true,
    mime: 'image/svg+xml',
    base64: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#5ee7ff"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="#111827"/><rect x="4" y="4" width="56" height="56" rx="13" fill="url(#g)" opacity=".92"/><text x="32" y="42" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-size="30" font-weight="700" fill="#ffffff">${initial}</text></svg>`, 'utf8').toString('base64'),
    reason: declared ? 'unsupported-or-too-large' : 'not-declared',
  };
  if (!declared) return fallback;
  const file = resolve(dir, declared);
  const rel = relative(dir, file);
  if (!rel || rel.startsWith('..') || rel.includes(`..${sep}`)) return { ...fallback, reason: 'outside-project' };
  const ext = declared.slice(declared.lastIndexOf('.')).toLowerCase();
  const mime = MIME[ext];
  if (!mime) return fallback;
  try {
    const stat = await fs.stat(file);
    if (!stat.isFile() || stat.size > 32 * 1024) return fallback;
    const bytes = await fs.readFile(file);
    return { ok: true, fallback: false, mime, base64: bytes.toString('base64'), file, rel, size: bytes.length };
  } catch {
    return fallback;
  }
}

function warning(code, params, zh, en) {
  return { code, params, zh, en };
}

function normalizeRequest(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new PublisherError('发布参数必须是对象。', 400, 'VALIDATION');
  const dir = optionalText(input.dir, 1000);
  if (!dir) throw new PublisherError('请填写要发布的项目目录（dir）。', 400, 'DIR_REQUIRED');
  if (dir.includes('\0')) throw new PublisherError('项目目录包含非法字符。', 400, 'VALIDATION');
  const version = optionalText(input.version || 'patch', 80) || 'patch';
  const visibilityRaw = optionalText(input.visibility || 'public', 20).toLowerCase();
  if (!['public', 'private'].includes(visibilityRaw)) throw new PublisherError('visibility 只能是 public 或 private。', 400, 'VALIDATION');
  const repo = optionalText(input.repo, 160);
  const owner = optionalText(input.owner, 80);
  if (repo.includes('://') || repo.includes(':') || repo.includes('@')) throw new PublisherError('repo 只填写仓库名或 owner/name，不要粘贴 URL。', 400, 'VALIDATION');
  if (owner && !OWNER_RE.test(owner)) throw new PublisherError('GitHub 所有者名称格式不正确。', 400, 'VALIDATION');
  return { dir: resolve(dir), version, visibility: visibilityRaw, repo, owner };
}

async function preflight(run, rawRequest, releasesRoot) {
  const request = normalizeRequest(rawRequest);
  const dir = request.dir;
  let stat;
  try {
    stat = await fs.stat(dir);
  } catch (error) {
    if (isMissing(error)) throw new PublisherError(`项目目录不存在：${dir}`, 400, 'DIR_NOT_FOUND');
    throw error;
  }
  if (!stat.isDirectory()) throw new PublisherError(`这不是目录：${dir}`, 400, 'DIR_NOT_FOUND');
  const pkgPath = join(dir, 'package.json');
  const pkgFile = await readJson(pkgPath);
  if (!pkgFile || !pkgFile.value || typeof pkgFile.value !== 'object' || Array.isArray(pkgFile.value)) {
    throw new PublisherError('该目录没有可读取的 package.json，无法作为 npm 插件发布。', 400, 'PACKAGE_JSON_MISSING');
  }
  const pkg = pkgFile.value;
  if (typeof pkg.name !== 'string' || pkg.name.length > 214 || !PACKAGE_RE.test(pkg.name)) {
    throw new PublisherError('package.json 的 name 不是有效的可发布 npm 包名。', 400, 'PACKAGE_NAME_INVALID');
  }
  if (typeof pkg.version !== 'string' || !VERSION_RE.test(pkg.version)) {
    throw new PublisherError('package.json 的 version 不是有效的 SemVer。', 400, 'VERSION_INVALID');
  }
  const targetVersion = nextVersion(pkg.version, request.version);
  if (compareSemver(targetVersion, pkg.version) < 0) {
    throw new PublisherError(`目标版本 ${targetVersion} 不能低于当前版本 ${pkg.version}。`, 400, 'VERSION_LOWER');
  }
  const warnings = [];
  if (compareSemver(targetVersion, pkg.version) === 0) {
    warnings.push(warning('VERSION_UNCHANGED', { version: targetVersion }, '目标版本与当前版本相同，不会重写版本文件。', 'The target version already matches the current version; version files will not change.'));
  }
  if (!pkg.dsh || typeof pkg.dsh !== 'object') {
    warnings.push(warning('MISSING_DSH', {}, 'package.json 未声明 dsh 清单；请确认它确实是可按 DSH 市集索引安装的插件。', 'package.json has no dsh manifest; confirm this is a DSH-installable plugin.'));
  }
  if (pkg.private === true) {
    warnings.push(warning('PRIVATE_PACKAGE', {}, 'package.json 声明了 private；npm pack 仍可生成 tarball，但不应发布到 npm 公共仓库。', 'package.json is private; npm pack still works, but do not publish it to the public npm registry.'));
  }

  const sensitiveFiles = await scanSensitive(dir);
  if (sensitiveFiles.length) {
    throw new PublisherError('项目中发现可能包含凭据的文件，已阻止发布。请移出仓库或加入安全的本地目录后重试。', 400, 'SENSITIVE_FILE', { files: sensitiveFiles });
  }
  const print = await fingerprint(dir);

  const hasOwnGit = await pathExists(join(dir, '.git'));
  let hasRepo = false;
  let branch = 'main';
  let head = null;
  let changedCount = 0;
  let changedFiles = [];
  let remoteUrl = '';
  let remote = null;
  if (hasOwnGit) {
    const inside = await capture(run, 'git', ['rev-parse', '--is-inside-work-tree'], { cwd: dir });
    if (!inside.ok || inside.stdout.trim() !== 'true') throw new PublisherError('项目中的 .git 无法作为 Git 仓库读取。', 400, 'GIT_INVALID');
    const top = must(await capture(run, 'git', ['rev-parse', '--show-toplevel'], { cwd: dir }), '无法读取 Git 仓库根目录。', 'GIT_FAILED');
    if (!samePath(top, dir)) throw new PublisherError('所选目录位于另一个 Git 仓库内部，请选择仓库根目录，避免误提交父仓库。', 400, 'NESTED_GIT_REPO');
    hasRepo = true;
    const branchRun = await capture(run, 'git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: dir });
    if (!branchRun.ok) throw new PublisherError('无法读取当前 Git 分支。', 400, 'GIT_FAILED');
    branch = branchRun.stdout.trim() || 'main';
    if (branch === 'HEAD') throw new PublisherError('仓库处于 detached HEAD，请先切到一个分支再发布。', 400, 'DETACHED_HEAD');
    head = (await capture(run, 'git', ['rev-parse', '--verify', 'HEAD'], { cwd: dir })).stdout.trim() || null;
    const status = must(await capture(run, 'git', ['status', '--porcelain', '--untracked-files=all'], { cwd: dir }), '无法读取工作区状态。', 'GIT_FAILED');
    const lines = status.split(/\r?\n/).filter(Boolean);
    changedCount = lines.length;
    changedFiles = lines.slice(0, 24).map((line) => line.slice(3).trim());
    const remoteRun = await capture(run, 'git', ['remote', 'get-url', 'origin'], { cwd: dir });
    remoteUrl = remoteRun.ok ? remoteRun.stdout.trim() : '';
    remote = parseGitHubRemote(remoteUrl);
    if (!remoteUrl) warnings.push(warning('NEW_GIT', {}, `将初始化 Git 仓库 main 分支并创建首个提交。`, 'Git will be initialized on main and the first commit will be created.'));
  } else {
    warnings.push(warning('NEW_GIT', {}, '项目还不是 Git 仓库；将初始化 main 分支并提交现有全部非忽略文件。', 'The project is not a Git repository yet; main will be initialized and all non-ignored files committed.'));
  }
  if (remoteUrl && !remote) throw new PublisherError('当前 origin 不是可识别的 GitHub 仓库地址，请改用 GitHub HTTPS/SSH remote。', 400, 'REMOTE_UNSUPPORTED');
  if (changedCount) warnings.push(warning('DIRTY_TREE', { count: changedCount, files: changedFiles }, `工作区有 ${changedCount} 项未提交更改，将随本次版本一起提交；请确认没有无关文件。`, `${changedCount} uncommitted change(s) will be included in this release; make sure no unrelated files are present.`));

  const auth = await capture(run, 'gh', ['auth', 'status'], { cwd: dir });
  if (!auth.ok) throw new PublisherError('GitHub CLI（gh）不可用或尚未登录。请先在终端完成 gh auth login。', 400, 'GH_AUTH_REQUIRED', { stderr: tail(auth.stderr, 500) });

  let repoOwner = '';
  let repoName = '';
  if (request.repo) {
    if (request.repo.includes('/')) {
      const pieces = request.repo.split('/');
      if (pieces.length !== 2) throw new PublisherError('repo 使用 owner/name 格式。', 400, 'REPO_INVALID');
      [repoOwner, repoName] = pieces;
    } else {
      repoOwner = request.owner;
      repoName = request.repo;
    }
  } else if (request.owner) {
    repoOwner = request.owner;
    repoName = basename(pkg.name);
  }
  if (repoOwner && !OWNER_RE.test(repoOwner)) throw new PublisherError('GitHub 所有者名称格式不正确。', 400, 'REPO_INVALID');
  if (repoName && !REPO_RE.test(repoName)) throw new PublisherError('GitHub 仓库名称格式不正确。', 400, 'REPO_INVALID');
  let repoExists = false;
  if (remote) {
    const mismatch = (repoOwner && repoOwner.toLowerCase() !== remote.owner.toLowerCase()) || (repoName && repoName.toLowerCase() !== remote.name.toLowerCase());
    if (mismatch) throw new PublisherError(`现有 origin 指向 ${remote.full}，与指定的仓库不一致。`, 400, 'REMOTE_MISMATCH');
    repoOwner = remote.owner;
    repoName = remote.name;
  } else if (!repoOwner) {
    const who = await capture(run, 'gh', ['api', 'user', '--jq', '.login'], { cwd: dir });
    repoOwner = who.ok ? who.stdout.trim() : '';
    if (!OWNER_RE.test(repoOwner)) throw new PublisherError('无法确定 GitHub 所有者；请填写 owner 或先在终端登录 gh。', 400, 'GH_OWNER_MISSING');
    if (!repoName) repoName = basename(pkg.name);
  }
  if (!repoName) repoName = basename(pkg.name);
  if (!OWNER_RE.test(repoOwner) || !REPO_RE.test(repoName)) throw new PublisherError('GitHub 仓库的 owner/name 格式不正确。', 400, 'REPO_INVALID');
  const full = `${repoOwner}/${repoName}`;
  const repoUrl = `https://github.com/${full}`;
  const view = await capture(run, 'gh', ['repo', 'view', full, '--json', 'nameWithOwner,url'], { cwd: dir });
  repoExists = view.ok;
  if (remote && !repoExists) throw new PublisherError(`现有 origin 指向的 GitHub 仓库 ${full} 不存在或当前账号无权访问。`, 400, 'REMOTE_NOT_FOUND');
  if (!remote && repoExists) warnings.push(warning('REPO_EXISTS', { repo: full }, `GitHub 仓库 ${full} 已存在；将添加 origin 并推送，不会强制覆盖历史。`, `GitHub repository ${full} already exists; origin will be added and pushed without force-overwriting history.`));
  else if (!remote) warnings.push(warning('REPO_CREATE', { repo: full, visibility: request.visibility }, `将创建${request.visibility === 'private' ? '私有' : '公开'} GitHub 仓库 ${full}。`, `A ${request.visibility} GitHub repository ${full} will be created.`));
  else warnings.push(warning('REPO_EXISTING', { repo: full }, `将向现有 GitHub 仓库 ${full} 的 ${branch} 分支追加提交并推送。`, `Commits will be pushed to the existing GitHub repository ${full} (${branch}).`));
  if (request.visibility === 'private') warnings.push(warning('PRIVATE_REPO', {}, '私有仓库的 Release 与原始索引仅对有权访问的账号可见。', 'Releases and raw index URLs of a private repository are visible only to authorized accounts.'));

  const tag = `v${targetVersion}`;
  if (hasRepo) {
    const tagRun = await capture(run, 'git', ['tag', '--list', tag], { cwd: dir });
    if (tagRun.ok && tagRun.stdout.trim().split(/\r?\n/).includes(tag)) throw new PublisherError(`本地已存在标签 ${tag}，请换一个版本号。`, 409, 'TAG_EXISTS');
  }
  if (repoExists) {
    const releaseView = await capture(run, 'gh', ['release', 'view', tag, '--repo', full, '--json', 'name'], { cwd: dir });
    if (releaseView.ok) throw new PublisherError(`仓库 ${full} 已存在 Release ${tag}，请换一个版本号。`, 409, 'RELEASE_EXISTS');
  }
  const icon = await resolveIcon(dir, pkg);
  if (icon.fallback) warnings.push(warning('ICON_FALLBACK', { reason: icon.reason }, '未找到 ≤32 KiB 的可用图标，将生成首字母渐变图标写入市集索引。', 'No usable icon under 32 KiB was found; a generated initials icon will be embedded in the market index.'));

  const artifactRoot = resolve(releasesRoot);
  const artifactBaseName = `${pkg.name.replace(/^@/, '').replaceAll('/', '-')}-${targetVersion}`;
  const remoteExists = repoExists;
  const plannedSteps = [
    { id: 'validate', risk: 'local', zh: '复核项目与发布参数', en: 'Recheck project and release settings' },
    { id: 'version', risk: 'local', zh: `写入版本 ${pkg.version} → ${targetVersion}`, en: `Write version ${pkg.version} → ${targetVersion}` },
    { id: 'pack', risk: 'local', zh: '生成 tarball、SHA-256 与 release manifest', en: 'Create tarball, SHA-256 and release manifest' },
    { id: 'git', risk: 'remote', zh: hasRepo ? `提交并推送到 ${full} 的 ${branch} 分支` : `初始化仓库并提交推送到 ${full} 的 ${branch} 分支`, en: hasRepo ? `Commit and push to ${full} (${branch})` : `Initialize, commit and push to ${full} (${branch})` },
    { id: 'release', risk: 'remote', zh: `创建标签 ${tag}、GitHub Release 并上传资产`, en: `Create tag ${tag}, GitHub Release and upload assets` },
    { id: 'index', risk: 'remote', zh: '生成 DSH 市集 index.json，提交并推送', en: 'Generate, commit and push DSH market index.json' },
    { id: 'verify', risk: 'local', zh: '核对提交、标签、Release 与索引结果', en: 'Verify commits, tag, Release and index result' },
  ];
  const plan = {
    project: {
      dir,
      name: pkg.name,
      title: pkg.name,
      description: typeof pkg.description === 'string' ? pkg.description : '',
      currentVersion: pkg.version,
      targetVersion,
      private: pkg.private === true,
      hasDshManifest: Boolean(pkg.dsh && typeof pkg.dsh === 'object'),
    },
    repo: {
      full,
      owner: repoOwner,
      name: repoName,
      url: repoUrl,
      visibility: request.visibility,
      exists: remoteExists,
      hasRemote: Boolean(remote),
      willCreate: !remoteExists,
      willPush: true,
    },
    git: {
      hasRepo,
      willInit: !hasRepo,
      branch,
      head,
      clean: changedCount === 0,
      changedCount,
      changedFiles,
    },
    release: {
      tag,
      confirmation: `${pkg.name}@${targetVersion}`,
      artifactRoot,
      artifactBaseName,
      assets: ['tarball', 'sha256', 'release-manifest.json'],
    },
    index: {
      path: 'index.json',
      format: 1,
      action: await pathExists(join(dir, 'index.json')) ? 'overwrite' : 'create',
      rawUrl: `https://raw.githubusercontent.com/${full}/${branch}/index.json`,
    },
    steps: plannedSteps,
    warnings,
    generatedAt: nowIso(),
  };
  return { request, plan, pkg, print, digest: sha256(JSON.stringify({ plan: { ...plan, generatedAt: undefined }, fingerprint: print })) };
}

function publicPlan(plan, planId, expiresAt, digest) {
  return { ok: true, planId, digest, expiresAt, ...plan };
}

async function applyVersion(dir, targetVersion, timestamp) {
  const pkgPath = join(dir, 'package.json');
  const pkgFile = await readJson(pkgPath);
  const pkg = pkgFile.value;
  const changed = [];
  if (pkg.version !== targetVersion) {
    pkg.version = targetVersion;
    await writeJson(pkgPath, pkg, indentOf(pkgFile.raw));
    changed.push('package.json');
  }
  const lockPath = join(dir, 'package-lock.json');
  const lockFile = await readJson(lockPath);
  if (lockFile?.value && typeof lockFile.value === 'object') {
    const lock = lockFile.value;
    let dirty = false;
    if (typeof lock.version === 'string' && lock.version !== targetVersion) {
      lock.version = targetVersion;
      dirty = true;
    }
    if (lock.packages && typeof lock.packages === 'object' && lock.packages[''] && typeof lock.packages[''] === 'object' && typeof lock.packages[''].version === 'string' && lock.packages[''].version !== targetVersion) {
      lock.packages[''].version = targetVersion;
      dirty = true;
    }
    if (dirty) {
      await writeJson(lockPath, lock, indentOf(lockFile.raw));
      changed.push('package-lock.json');
    }
  }
  const cfgPath = join(dir, 'market.config.json');
  const cfgFile = await readJson(cfgPath);
  if (cfgFile?.value && typeof cfgFile.value === 'object' && Number.isInteger(cfgFile.value.publishTimestamp)) {
    if (cfgFile.value.publishTimestamp !== timestamp) {
      cfgFile.value.publishTimestamp = timestamp;
      await writeJson(cfgPath, cfgFile.value, indentOf(cfgFile.raw));
      changed.push('market.config.json');
    }
  }
  return changed;
}

async function packProject(run, dir, artifactDir) {
  await fs.mkdir(artifactDir, { recursive: true });
  const result = await capture(run, 'npm', ['pack', '--json', '--pack-destination', artifactDir], { cwd: dir, timeout: 300_000 });
  if (!result.ok) throw new PublisherError('npm pack 执行失败，未生成发布包。', 500, 'PACK_FAILED', { stderr: tail(result.stderr || result.stdout, 2500) });
  let packed;
  try {
    const start = result.stdout.indexOf('[');
    const parsed = JSON.parse(start >= 0 ? result.stdout.slice(start) : result.stdout);
    packed = Array.isArray(parsed) ? parsed[0] : parsed;
  } catch {
    throw new PublisherError('无法解析 npm pack 的 JSON 输出。', 500, 'PACK_PARSE_FAILED', { stdout: tail(result.stdout, 1500) });
  }
  if (!packed?.filename || !packed?.version) throw new PublisherError('npm pack 未返回文件名或版本。', 500, 'PACK_PARSE_FAILED');
  const filename = basename(String(packed.filename));
  if (!/\.(?:tgz|tar\.gz)$/i.test(filename)) throw new PublisherError('npm pack 返回了意外的归档文件名。', 500, 'PACK_PARSE_FAILED');
  const tarball = join(artifactDir, filename);
  let bytes;
  try {
    bytes = await fs.readFile(tarball);
  } catch {
    throw new PublisherError('npm pack 声称成功，但目标 tarball 不存在。', 500, 'PACK_FAILED');
  }
  const digest = sha256(bytes);
  const checksum = `${digest}  ${filename}\n`;
  const checksumFile = `${tarball}.sha256`;
  await writeText(checksumFile, checksum);
  const manifest = {
    schema: 1,
    name: packed.name,
    version: packed.version,
    filename,
    tarball,
    size: bytes.length,
    unpackedSize: packed.unpackedSize ?? null,
    fileCount: Array.isArray(packed.files) ? packed.files.length : null,
    sha256: digest,
    integrity: packed.integrity ?? null,
    generatedAt: nowIso(),
  };
  const manifestFile = join(artifactDir, 'release-manifest.json');
  await writeJson(manifestFile, manifest, 2);
  return { filename, tarball, checksumFile, manifestFile, sha256: digest, size: bytes.length, integrity: packed.integrity ?? null, version: String(packed.version), artifactDir };
}

function defaultIndexConfig(pkg) {
  const titleEn = `${pkg.name} plugin index`;
  const description = typeof pkg.description === 'string' && pkg.description.trim() ? pkg.description.trim() : `${pkg.name} — DSH plugin`;
  return {
    title: titleEn,
    description,
    metadata: {
      categories: { 'developer-tools': { title: { en: 'Developer tools', zh: '开发工具' } } },
      labels: { 'dsh-plugin': { title: { en: 'DSH plugin', zh: 'DSH 插件' } } },
      sortKeys: { updated: { title: { en: 'Last updated', zh: '最近更新' }, order: 'desc' } },
    },
    pluginTitle: pkg.name,
    pluginDescription: description,
    pluginMetadata: {
      category: 'developer-tools',
      keywords: Array.isArray(pkg.keywords) ? pkg.keywords.filter((item) => typeof item === 'string') : ['dsh', 'dsh-plugin'],
      labels: ['dsh-plugin'],
    },
  };
}

function buildIndex(pkg, cfgFile, repoFull, branch, commit, timestamp, icon) {
  const cfgValue = cfgFile?.value && typeof cfgFile.value === 'object' ? cfgFile.value : {};
  const defaults = defaultIndexConfig(pkg);
  // Keep an explicit market.config.json authoritative: adding default
  // categories/labels would change the serialized index and make projects
  // with their own `build-index.mjs --check` disagree after an auto release.
  const useConfig = Boolean(cfgFile?.value && typeof cfgFile.value === 'object');
  const cfg = useConfig ? {
    ...cfgValue,
    title: cfgValue.title || defaults.title,
    description: cfgValue.description || defaults.description,
    pluginTitle: cfgValue.pluginTitle || pkg.name,
    pluginDescription: cfgValue.pluginDescription || pkg.description || defaults.description,
    metadata: {
      categories: { ...(cfgValue.metadata?.categories || defaults.metadata.categories) },
      labels: { ...(cfgValue.metadata?.labels || defaults.metadata.labels) },
      sortKeys: { ...(cfgValue.metadata?.sortKeys || defaults.metadata.sortKeys) },
    },
    pluginMetadata: {
      category: cfgValue.pluginMetadata?.category || defaults.pluginMetadata.category,
      keywords: Array.isArray(cfgValue.pluginMetadata?.keywords) ? cfgValue.pluginMetadata.keywords : defaults.pluginMetadata.keywords,
      labels: Array.isArray(cfgValue.pluginMetadata?.labels) ? cfgValue.pluginMetadata.labels : defaults.pluginMetadata.labels,
    },
  } : defaults;
  const category = cfg.pluginMetadata.category;
  if (!cfg.metadata.categories[category]) cfg.metadata.categories[category] = { title: { en: category.replace(/[-_]/g, ' ') } };
  for (const label of cfg.pluginMetadata.labels) if (!cfg.metadata.labels[label]) cfg.metadata.labels[label] = { title: { en: label.replace(/[-_]/g, ' ') } };
  const indexedAt = Number.isInteger(timestamp) && timestamp >= 0 && timestamp < 1e11 ? timestamp : Math.floor(Date.now() / 1000);
  const canonicalRepo = `https://github.com/${repoFull}`;
  const homepage = typeof pkg.homepage === 'string' && pkg.homepage.trim() ? pkg.homepage.replace(/#.*$/, '') : canonicalRepo;
  const index = {
    format: 1,
    title: cfg.title || defaults.title,
    description: cfg.description || defaults.description,
    metadata: cfg.metadata,
    plugins: [{
      name: pkg.name,
      title: cfg.pluginTitle || pkg.name,
      description: cfg.pluginDescription || pkg.description || defaults.description,
      icon: `data:${icon.mime};base64,${icon.base64}`,
      author: typeof pkg.author === 'string' ? pkg.author : (pkg.author?.name || ''),
      homepage,
      repository: { url: canonicalRepo },
      metadata: {
        category,
        keywords: cfg.pluginMetadata.keywords,
        labels: cfg.pluginMetadata.labels,
        sortKeys: { updated: indexedAt },
      },
      versions: [{
        version: pkg.version,
        publishTimestamp: indexedAt,
        source: { type: 'git', url: canonicalRepo, commit },
        engines: { dsh: pkg.engines?.dsh || '*' },
      }],
    }],
  };
  return `${JSON.stringify(index, null, 2)}\n`;
}

async function gitPush(run, dir, branch) {
  return must(await capture(run, 'git', ['push', '-u', 'origin', branch], { cwd: dir, timeout: 300_000 }), `推送分支 ${branch} 失败。`, 'GIT_PUSH_FAILED');
}

async function executeJob(publisher, job, work) {
  const { run, plan, request, releasesRoot } = work;
  job.status = 'running';
  job.phase = 'validate';
  job.updatedAt = nowIso();
  const started = nowIso();
  let current = 'validate';
  const mark = (id, status, detail = '') => {
    const step = job.steps.find((item) => item.id === id);
    if (step) {
      step.status = status;
      if (detail) step.detail = detail;
      if (status === 'running') step.startedAt = nowIso();
      if (status === 'done' || status === 'failed' || status === 'skipped') step.finishedAt = nowIso();
    }
    job.phase = id;
    job.updatedAt = nowIso();
  };
  try {
    current = 'validate';
    mark('validate', 'done', '计划摘要复核通过，确认短语匹配。');
    current = 'version';
    mark('version', 'running');
    const timestamp = Math.floor(Date.now() / 1000);
    const changed = await applyVersion(plan.project.dir, plan.project.targetVersion, timestamp);
    job.versionTimestamp = timestamp;
    mark('version', 'done', changed.length ? `已更新：${changed.join('、')}` : '版本已是目标值，未改写字段。');

    current = 'pack';
    mark('pack', 'running');
    const artifactDir = join(resolve(releasesRoot), `${plan.release.artifactBaseName}-${job.id.slice(0, 8)}`);
    const artifact = await packProject(run, plan.project.dir, artifactDir);
    job.artifacts = {
      directory: artifact.artifactDir,
      tarball: artifact.tarball,
      tarballName: artifact.filename,
      checksumFile: artifact.checksumFile,
      manifestFile: artifact.manifestFile,
      sha256: artifact.sha256,
      size: artifact.size,
    };
    mark('pack', 'done', `${artifact.filename} · ${artifact.size} bytes · sha256 ${artifact.sha256.slice(0, 12)}…`);

    current = 'git';
    mark('git', 'running');
    const dir = plan.project.dir;
    let branch = plan.git.branch;
    if (plan.git.willInit) {
      must(await capture(run, 'git', ['init'], { cwd: dir }), 'git init 失败。', 'GIT_INIT_FAILED');
      must(await capture(run, 'git', ['symbolic-ref', 'HEAD', 'refs/heads/main'], { cwd: dir }), '无法把初始分支设为 main。', 'GIT_INIT_FAILED');
      branch = 'main';
    }
    must(await capture(run, 'git', ['add', '-A'], { cwd: dir }), 'git add 失败。', 'GIT_ADD_FAILED');
    const staged = (await capture(run, 'git', ['diff', '--cached', '--name-only'], { cwd: dir })).stdout.trim();
    if (staged) {
      must(await capture(run, 'git', ['commit', '-m', `release: ${plan.project.name}@${plan.project.targetVersion}`], { cwd: dir }), 'git commit 失败；请检查仓库是否配置了 user.name / user.email，以及是否存在 Git hooks 拒绝提交。', 'GIT_COMMIT_FAILED');
    } else if (!(await capture(run, 'git', ['rev-parse', '--verify', 'HEAD'], { cwd: dir })).ok) {
      throw new PublisherError('没有任何可提交的文件，无法创建 Release 来源提交。', 400, 'NOTHING_TO_COMMIT');
    }
    const sourceCommit = must(await capture(run, 'git', ['rev-parse', 'HEAD'], { cwd: dir }), '无法读取来源提交 SHA。', 'GIT_FAILED');
    if (!plan.git.hasRemote) {
      if (plan.repo.exists) {
        must(await capture(run, 'git', ['remote', 'add', 'origin', plan.repo.url], { cwd: dir }), '无法添加 origin 远端。', 'GIT_REMOTE_FAILED');
      } else {
        must(await capture(run, 'gh', ['repo', 'create', plan.repo.full, `--${request.visibility}`, '--source', dir, '--remote', 'origin'], { cwd: dir, timeout: 300_000 }), '创建 GitHub 仓库失败。请确认 gh 登录账号有权限、仓库名未被占用。', 'GH_REPO_CREATE_FAILED');
      }
    }
    await gitPush(run, dir, branch);
    job.commits = { sourceCommit };
    mark('git', 'done', `来源提交 ${sourceCommit.slice(0, 10)} 已推送到 ${plan.repo.full}@${branch}`);

    current = 'release';
    mark('release', 'running');
    must(await capture(run, 'git', ['tag', '-a', plan.release.tag, '-m', `Release ${plan.project.name} ${plan.release.tag}`], { cwd: dir }), '创建 Git 标签失败。', 'GIT_TAG_FAILED');
    must(await capture(run, 'git', ['push', 'origin', `refs/tags/${plan.release.tag}`], { cwd: dir, timeout: 300_000 }), '推送标签失败。', 'GIT_TAG_PUSH_FAILED');
    const notes = `${plan.project.name} ${plan.release.tag}\n\n${plan.project.description || 'DSH plugin release.'}`.trim();
    const created = must(await capture(run, 'gh', ['release', 'create', plan.release.tag, artifact.tarball, artifact.checksumFile, artifact.manifestFile, '--repo', plan.repo.full, '--title', `${plan.project.name} ${plan.release.tag}`, '--notes', notes], { cwd: dir, timeout: 300_000 }), '创建 GitHub Release 或上传资产失败。', 'GH_RELEASE_FAILED');
    const releaseUrl = created.split(/\r?\n/).map((line) => line.trim()).find((line) => /^https:\/\/github\.com\//.test(line)) || `${plan.repo.url}/releases/tag/${plan.release.tag}`;
    job.release = { tag: plan.release.tag, url: releaseUrl, assets: [artifact.filename, basename(artifact.checksumFile), basename(artifact.manifestFile)] };
    mark('release', 'done', `${plan.release.tag} · ${releaseUrl}`);

    current = 'index';
    mark('index', 'running');
    const currentPkg = (await readJson(join(dir, 'package.json'))).value;
    const cfgFile = await readJson(join(dir, 'market.config.json'));
    const icon = await resolveIcon(dir, currentPkg);
    const indexText = buildIndex(currentPkg, cfgFile, plan.repo.full, branch, sourceCommit, timestamp, icon);
    await writeText(join(dir, 'index.json'), indexText);
    must(await capture(run, 'git', ['add', 'index.json'], { cwd: dir }), '无法暂存 index.json。', 'GIT_INDEX_FAILED');
    const indexStaged = (await capture(run, 'git', ['diff', '--cached', '--name-only'], { cwd: dir })).stdout.trim();
    if (indexStaged) {
      must(await capture(run, 'git', ['commit', '-m', `chore: publish DSH market index for ${plan.project.targetVersion}`], { cwd: dir }), '提交市集索引失败。', 'GIT_INDEX_COMMIT_FAILED');
    }
    const indexCommit = must(await capture(run, 'git', ['rev-parse', 'HEAD'], { cwd: dir }), '无法读取索引提交 SHA。', 'GIT_FAILED');
    await gitPush(run, dir, branch);
    job.commits = { ...job.commits, indexCommit };
    job.index = { file: join(dir, 'index.json'), commit: indexCommit, rawUrl: plan.index.rawUrl };
    mark('index', 'done', `index.json 已提交 ${indexCommit.slice(0, 10)} 并推送 · ${plan.index.rawUrl}`);

    current = 'verify';
    mark('verify', 'running');
    const finalHead = (await capture(run, 'git', ['rev-parse', 'HEAD'], { cwd: dir })).stdout.trim();
    const statusAfter = (await capture(run, 'git', ['status', '--porcelain', '--untracked-files=all'], { cwd: dir })).stdout.trim();
    if (finalHead !== indexCommit) throw new PublisherError('索引提交后 HEAD 又发生变化，无法确认发布一致性。', 500, 'VERIFY_FAILED');
    if (statusAfter) throw new PublisherError('发布流程结束后工作区仍有未提交更改，请检查项目生成脚本。', 500, 'VERIFY_FAILED', { status: tail(statusAfter, 1200) });
    mark('verify', 'done', '提交、标签、资产与索引记录一致；工作区干净。');
    job.status = 'completed';
    job.phase = 'done';
    job.result = {
      ok: true,
      name: plan.project.name,
      version: plan.project.targetVersion,
      repository: plan.repo.full,
      repositoryUrl: plan.repo.url,
      branch,
      sourceCommit,
      indexCommit,
      tag: plan.release.tag,
      releaseUrl,
      artifacts: job.artifacts,
      indexFile: join(dir, 'index.json'),
      rawIndexUrl: plan.index.rawUrl,
      startedAt: started,
      finishedAt: nowIso(),
    };
  } catch (error) {
    const failure = error instanceof PublisherError
      ? { code: error.code, message: error.message, details: error.details || undefined }
      : { code: 'INTERNAL', message: '发布过程遇到未预期错误，已停止后续步骤。' };
    if (!(error instanceof PublisherError)) console.error('[plugin-dev-forge] publish job failed:', error);
    mark(current, 'failed', failure.message);
    job.status = 'failed';
    job.phase = 'failed';
    job.error = { ...failure, step: current };
    job.result = { ok: false, failedStep: current, ...job.commits, artifacts: job.artifacts, release: job.release || null, index: job.index || null };
  } finally {
    job.updatedAt = nowIso();
    publisher._finish(job.id);
  }
}

function publicJob(job) {
  return JSON.parse(JSON.stringify(job));
}

export function createPublisher(options = {}) {
  const releasesRoot = resolve(options.releasesRoot || process.env.DSH_PLUGIN_FORGE_RELEASES || join(homedir(), '.dsh', 'plugin-forge', 'releases'));
  const run = makeRunner(options.run);
  const pending = new Map();
  const jobs = new Map();
  let activeJobId = null;

  function prune() {
    const now = Date.now();
    for (const [id, item] of pending) if (item.expiresAt <= now) pending.delete(id);
    while (jobs.size > JOB_HISTORY) {
      const oldest = [...jobs.values()].find((job) => job.id !== activeJobId);
      if (!oldest) break;
      jobs.delete(oldest.id);
    }
  }

  return {
    releasesRoot,
    pendingCount: () => pending.size,
    async dryRun(input) {
      prune();
      const inspected = await preflight(run, input, releasesRoot);
      const planId = newId(12);
      const expiresAt = Date.now() + PLAN_TTL_MS;
      pending.set(planId, { request: inspected.request, digest: inspected.digest, plan: inspected.plan, expiresAt });
      return publicPlan(inspected.plan, planId, new Date(expiresAt).toISOString(), inspected.digest);
    },
    async confirm(input = {}) {
      prune();
      const planId = typeof input.planId === 'string' ? input.planId.trim() : '';
      const confirmation = typeof input.confirmation === 'string' ? input.confirmation : '';
      const candidate = pending.get(planId);
      if (!candidate) throw new PublisherError('没有找到这个 Dry Run 计划，可能已过期或已使用；请重新生成计划。', 404, 'PLAN_NOT_FOUND');
      if (confirmation !== candidate.plan.release.confirmation) {
        throw new PublisherError(`二次确认短语不匹配。请准确输入 ${candidate.plan.release.confirmation} 并确认这是要执行的发布。`, 400, 'CONFIRMATION_MISMATCH');
      }
      if (activeJobId) throw new PublisherError('已有发布任务正在运行，请等待它结束；不会并行启动第二个发布。', 409, 'PUBLISH_BUSY', { jobId: activeJobId });
      let fresh;
      try {
        fresh = await preflight(run, candidate.request, releasesRoot);
      } catch (error) {
        pending.delete(planId);
        if (error instanceof PublisherError) throw error;
        throw new PublisherError('Dry Run 后无法重新校验项目，计划已作废；请重新生成。', 409, 'STALE_PLAN');
      }
      if (fresh.digest !== candidate.digest) {
        pending.delete(planId);
        throw new PublisherError('项目内容或发布参数在 Dry Run 后发生了变化，原计划已作废。请重新执行 Dry Run 并确认新计划。', 409, 'STALE_PLAN');
      }
      pending.delete(planId);
      const jobId = newId(10);
      const createdAt = nowIso();
      const job = {
        id: jobId,
        status: 'running',
        phase: 'validate',
        createdAt,
        updatedAt: createdAt,
        project: fresh.plan.project,
        repo: fresh.plan.repo,
        branch: fresh.plan.git.branch,
        plan: publicPlan(fresh.plan, planId, new Date(candidate.expiresAt).toISOString(), fresh.digest),
        steps: fresh.plan.steps.map((step) => ({ ...step, status: 'pending' })),
        artifacts: null,
        commits: null,
        release: null,
        index: null,
        result: null,
        error: null,
      };
      jobs.set(jobId, job);
      activeJobId = jobId;
      const publisher = this;
      void executeJob(publisher, job, { run, plan: fresh.plan, request: fresh.request, releasesRoot });
      return { ok: true, accepted: true, job: publicJob(job) };
    },
    cancel(planId) {
      const id = typeof planId === 'string' ? planId.trim() : '';
      const existed = pending.delete(id);
      return { ok: true, cancelled: existed, planId: id };
    },
    getJob(jobId) {
      const job = jobs.get(String(jobId || ''));
      if (!job) throw new PublisherError('没有找到这个发布任务。', 404, 'JOB_NOT_FOUND');
      return { ok: true, job: publicJob(job) };
    },
    listJobs() {
      prune();
      return {
        ok: true,
        activeJobId,
        defaults: { releasesRoot, version: 'patch', visibility: 'public' },
        jobs: [...jobs.values()].reverse().map((job) => {
          const copy = publicJob(job);
          delete copy.plan;
          delete copy.steps;
          return copy;
        }),
      };
    },
    async waitForJob(jobId, timeoutMs = MAX_TOOL_WAIT_MS) {
      const job = jobs.get(String(jobId || ''));
      if (!job) throw new PublisherError('没有找到这个发布任务。', 404, 'JOB_NOT_FOUND');
      const deadline = Date.now() + Math.min(Math.max(0, timeoutMs), MAX_TOOL_WAIT_MS);
      while (job.status === 'running' && Date.now() < deadline) await new Promise((resolveWait) => setTimeout(resolveWait, 150));
      return publicJob(job);
    },
    _finish(jobId) {
      if (activeJobId === jobId) activeJobId = null;
    },
  };
}

function planText(plan) {
  const lines = [
    'Dry Run 完成（尚未写入或推送任何内容）',
    `项目：${plan.project.dir}`,
    `包：${plan.project.name}@${plan.project.currentVersion} → ${plan.project.targetVersion}`,
    `GitHub：${plan.repo.full}（${plan.repo.visibility}，${plan.repo.exists ? '仓库已存在' : '将创建仓库'}）`,
    `分支 / 标签：${plan.git.branch} / ${plan.release.tag}`,
    `产物目录：${plan.release.artifactRoot}`,
    `市集索引：${plan.index.path}（${plan.index.action === 'create' ? '新建' : '覆盖'}）→ ${plan.index.rawUrl}`,
    `有效计划：${plan.planId}（15 分钟内有效）`,
    '',
    '将执行：',
    ...plan.steps.map((step, index) => `${index + 1}. ${step.zh}${step.risk === 'remote' ? '【远端写入】' : ''}`),
  ];
  if (plan.warnings.length) {
    lines.push('', '注意：', ...plan.warnings.map((item) => `- ${item.zh}`));
  }
  lines.push('', '二次确认短语（必须逐字一致）：', plan.release.confirmation);
  lines.push('', '只有向用户展示以上计划并获得明确发布许可后，才可调用 action="confirm" 并传入 planId 与 confirmation。');
  return lines.join('\n');
}

function jobText(job) {
  const lines = [
    `发布任务 ${job.id}：${job.status}${job.startedAt ? '' : ''}`,
    `包：${job.project.name}@${job.project.targetVersion} → ${job.repo.full}（${job.branch}）`,
    ...job.steps.map((step) => `${step.status === 'done' ? '✓' : step.status === 'failed' ? '✗' : step.status === 'running' ? '…' : '·'} ${step.zh}${step.detail ? ` — ${step.detail}` : ''}`),
  ];
  if (job.result?.ok) {
    lines.push('', '发布完成：', `仓库：${job.result.repositoryUrl}`, `Release：${job.result.releaseUrl}`, `来源提交：${job.result.sourceCommit}`, `索引提交：${job.result.indexCommit}`, `市集索引：${job.result.rawIndexUrl}`, `Tarball：${job.result.artifacts.tarball}`, `SHA-256：${job.result.artifacts.sha256}`);
  } else if (job.error) {
    lines.push('', `失败步骤：${job.error.step || job.phase}`, `原因：${job.error.message}`);
    if (job.artifacts?.directory) lines.push(`已生成产物保留在：${job.artifacts.directory}`);
    lines.push('已完成的远端操作不会自动回滚；请检查任务进度和 Git 状态后决定重试或手动修复。');
  } else if (job.status === 'running') {
    lines.push('', '任务仍在运行。请稍后用 action="status" 并传 jobId 查询，或让用户打开插件工坊的发布面板查看。');
  }
  return lines.join('\n');
}

export function publisherToolDefinition(publisher = createPublisher()) {
  return {
    name: 'plugin_forge_publish',
    description: '为任意 DSH 插件项目执行可审计的自动发布，或查询发布任务。流程为：校验 → 写入版本 → npm pack 生成 tarball/checksum/manifest → 初始化或复用 Git 仓库、commit、push（必要时创建 GitHub 仓库）→ 创建 tag 与 GitHub Release、上传资产 → 生成并提交 DSH 市集 index.json → 核对结果。必须遵守二次确认：先调用 action="dry_run" 获取计划，向用户完整展示目标版本、仓库、可见性、提交内容与警告；只有用户明确同意发布后，才可调用 action="confirm"，并逐字传入返回的 planId 与 confirmation（name@version）。绝不可跳过 Dry Run 或代替用户表示同意。发布可能创建公开仓库、推送代码并上传 Release；遇到 STALE_PLAN/PUBLISH_BUSY/认证失败时不要盲目重试，先解释并重新获取计划。action="status" 查询任务，action="cancel" 仅取消尚未确认的 Dry Run 计划。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['dry_run', 'confirm', 'status', 'cancel'], description: 'dry_run：只读预检并生成待确认计划；confirm：执行已确认的计划；status：查询任务或最近任务；cancel：取消待确认计划。' },
        dir: { type: 'string', description: 'dry_run 必填：待发布插件项目的绝对目录路径。' },
        version: { type: 'string', description: 'dry_run 可选：patch / minor / major（默认 patch）或精确 SemVer，如 1.2.0。' },
        repo: { type: 'string', description: 'dry_run 可选：GitHub 仓库 name 或 owner/name；省略时由 gh 账号与包名推导。' },
        visibility: { type: 'string', enum: ['public', 'private'], description: '创建新仓库时的可见性，默认 public。' },
        planId: { type: 'string', description: 'confirm / cancel 必填：Dry Run 返回的计划 ID。' },
        confirmation: { type: 'string', description: 'confirm 必填：逐字复制 Dry Run 返回的 confirmation（格式 name@version）。' },
        jobId: { type: 'string', description: 'status 可选：查询指定任务；省略则返回最近任务。' },
      },
      required: ['action'],
    },
    output: {
      schema: {
        type: 'object',
        properties: {
          ok: { type: 'boolean' },
          action: { type: 'string' },
          message: { type: 'string' },
        },
        required: ['ok', 'action', 'message'],
      },
      render(_args, value) {
        return [{ type: 'text', text: value && typeof value.message === 'string' ? value.message : String(value) }];
      },
    },
    async execute(args) {
      const action = String(args?.action || '').trim();
      try {
        if (action === 'dry_run') {
          const plan = await publisher.dryRun({ dir: args.dir, version: args.version, repo: args.repo, visibility: args.visibility });
          return { ok: true, action, message: planText(plan), plan: publicPlan(plan, plan.planId, plan.expiresAt, plan.digest) };
        }
        if (action === 'confirm') {
          if (!args.planId || !args.confirmation) throw new PublisherError('confirm 需要同时提供 Dry Run 返回的 planId 与 confirmation。', 400, 'CONFIRMATION_REQUIRED');
          const accepted = await publisher.confirm({ planId: args.planId, confirmation: args.confirmation });
          const finished = await publisher.waitForJob(accepted.job.id, MAX_TOOL_WAIT_MS);
          return { ok: finished.status !== 'failed', action, message: jobText(finished), job: finished };
        }
        if (action === 'status') {
          if (args.jobId) {
            const job = (await publisher.waitForJob(args.jobId, 0));
            return { ok: job.status !== 'failed', action, message: jobText(job), job };
          }
          const listed = publisher.listJobs();
          if (!listed.jobs.length) return { ok: true, action, message: '还没有发布任务。先调用 action="dry_run" 生成计划。' };
          const latest = publisher.getJob(listed.jobs[0].id).job;
          const message = [`最近 ${listed.jobs.length} 个发布任务：`, ...listed.jobs.slice(0, 8).map((job) => `${job.status === 'completed' ? '✓' : job.status === 'failed' ? '✗' : '…'} ${job.id} ${job.project.name}@${job.project.targetVersion} → ${job.repo.full} [${job.status}]`)].join('\n');
          return { ok: true, action, message: `${message}\n\n${jobText(latest)}`, job: latest };
        }
        if (action === 'cancel') {
          if (!args.planId) throw new PublisherError('cancel 需要 planId。', 400, 'PLAN_ID_REQUIRED');
          const result = publisher.cancel(args.planId);
          return { ok: true, action, message: result.cancelled ? `已取消待确认计划 ${args.planId}；没有写入任何文件。` : '未找到这个待确认计划（可能已过期或已执行）。', cancelled: result.cancelled };
        }
        throw new PublisherError('action 只能是 dry_run、confirm、status 或 cancel。', 400, 'UNKNOWN_ACTION');
      } catch (error) {
        if (error instanceof PublisherError) {
          const detail = error.details ? `\n${JSON.stringify(error.details)}` : '';
          return { ok: false, action, message: `发布操作未完成（${error.code}）：${error.message}${detail}` };
        }
        throw error;
      }
    },
  };
}
