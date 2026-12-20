// Host half for dsh-plugin-forge-studio v3.1.
//
// Three jobs:
//   1. Keep one durable, human-editable Markdown lessons file for the local
//      user, and expose it to the browser half through a same-origin,
//      authenticated API.
//   2. Register `plugin_forge_lessons`, so the preset's Agent can read proven
//      lessons before starting and append a new one after verification.
//   3. Run the Dry Run / second-confirmation release pipeline for arbitrary
//      plugin projects via the authenticated API and `plugin_forge_publish`.
//
// The package has no runtime dependencies. Everything here uses Node built-ins.
import { createHash, randomBytes } from 'node:crypto';
import { constants as fsConstants, promises as fs } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPublisher, publisherToolDefinition, PublisherError } from './publisher.js';

export { createPublisher, publisherToolDefinition, PublisherError } from './publisher.js';

export const name = 'plugin-dev-forge';
export const inject = ['webServer', 'tools'];

const HERE = dirname(fileURLToPath(import.meta.url));
const SEED_FILE = join(HERE, 'lessons.seed.md');
const API_PREFIX = '/api/plugin-forge';
const FORGE_VERSION = '3.1.0';
const MAX_DOCUMENT_BYTES = 220 * 1024;
const MAX_REQUEST_BYTES = 256 * 1024;
const HISTORY_KEEP = 8;
const LESSON_HEADING = /^###\s+/;

export class ForgeStoreError extends Error {
  constructor(message, status = 400, code = 'BAD_REQUEST', current = null) {
    super(message);
    this.name = 'ForgeStoreError';
    this.status = status;
    this.code = code;
    this.current = current;
  }
}

function digest(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function byteLength(text) {
  return Buffer.byteLength(text, 'utf8');
}

function normaliseNewlines(text) {
  return String(text).replace(/\r\n?/g, '\n').replace(/^\uFEFF/, '');
}

function countLessons(content) {
  let count = 0;
  for (const line of String(content).split('\n')) if (LESSON_HEADING.test(line)) count += 1;
  return count;
}

function splitLessons(content) {
  const blocks = [];
  let current = null;
  for (const line of String(content).split('\n')) {
    if (LESSON_HEADING.test(line)) {
      if (current) blocks.push(current.join('\n').trim());
      current = [line];
    } else if (current) {
      current.push(line);
    }
  }
  if (current) blocks.push(current.join('\n').trim());
  return blocks;
}

function lessonsIndex(blocks) {
  return blocks.map((block) => {
    const first = block.split('\n', 1)[0].replace(/^###\s+/, '').trim();
    return `- ${first}`;
  }).join('\n');
}

function cleanLine(value, label, min, max) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (text.length < min) throw new ForgeStoreError(`${label}不能少于 ${min} 个字符。`, 400, 'VALIDATION');
  if (text.length > max) throw new ForgeStoreError(`${label}不能超过 ${max} 个字符。`, 400, 'VALIDATION');
  return text;
}

function cleanBlock(value, label, max, required = true) {
  const text = normaliseNewlines(value ?? '').trim();
  if (required && text.length < 4) throw new ForgeStoreError(`${label}至少写 4 个字符，把可复用的经验说清楚。`, 400, 'VALIDATION');
  if (text.length > max) throw new ForgeStoreError(`${label}不能超过 ${max} 个字符。`, 400, 'VALIDATION');
  return text;
}

function cleanTags(value) {
  const source = Array.isArray(value) ? value : String(value ?? '').split(/[,，、;；]+/);
  const out = [];
  const seen = new Set();
  for (const raw of source) {
    const tag = String(raw).replace(/^#+/, '').replace(/\s+/g, '-').replace(/[`*_<>[\]{}]/g, '').trim().slice(0, 24);
    if (!tag || seen.has(tag.toLowerCase())) continue;
    seen.add(tag.toLowerCase());
    out.push(tag);
    if (out.length === 6) break;
  }
  return out.length ? out : ['通用'];
}

function defaultLessonDir() {
  if (process.env.DSH_PLUGIN_FORGE_DIR) return resolve(process.env.DSH_PLUGIN_FORGE_DIR);
  return join(homedir(), '.dsh', 'plugin-forge');
}

/**
 * A small, dependency-free store. `dir` / `seedFile` can be overridden for
 * isolated tests; the running plugin uses DSH_PLUGIN_FORGE_DIR or
 * ~/.dsh/plugin-forge.
 */
export function createLessonStore(options = {}) {
  const dir = resolve(options.dir || defaultLessonDir());
  const file = resolve(options.file || join(dir, 'lessons.md'));
  const historyDir = join(dirname(file), 'history');
  const seedFile = resolve(options.seedFile || SEED_FILE);
  let queue = Promise.resolve();
  let defaultSeedCache = null;

  function withLock(task) {
    const run = queue.then(task, task);
    queue = run.catch(() => {});
    return run;
  }

  async function loadSeed() {
    if (options.seed != null) return normaliseNewlines(options.seed);
    if (defaultSeedCache != null && seedFile === SEED_FILE) return defaultSeedCache;
    try {
      const seed = normaliseNewlines(await fs.readFile(seedFile, 'utf8'));
      if (seedFile === SEED_FILE) defaultSeedCache = seed;
      return seed;
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error;
      return '# DSH 插件开发经验手册\n\n> 记录经过验证、可复用的经验；不要写入密钥和私有日志。\n';
    }
  }

  async function atomicWrite(content) {
    await fs.mkdir(dirname(file), { recursive: true });
    const temp = join(dirname(file), `.${Date.now()}-${process.pid}-${randomBytes(3).toString('hex')}.tmp`);
    try {
      await fs.writeFile(temp, content, { encoding: 'utf8', mode: 0o600 });
      await fs.rename(temp, file);
    } catch (error) {
      await fs.rm(temp, { force: true }).catch(() => {});
      if (!['EPERM', 'EEXIST', 'EACCES'].includes(error?.code)) throw error;
      // A conservative fallback for Windows filesystems that disallow replacing
      // an open target by rename. It is rare and only used after rename fails.
      await fs.writeFile(file, content, 'utf8');
    }
  }

  async function ensureFile() {
    await fs.mkdir(dirname(file), { recursive: true });
    try {
      await fs.access(file, fsConstants.F_OK);
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error;
      await atomicWrite(await loadSeed());
    }
  }

  function publicState(content, stat, extra = {}) {
    const hash = digest(content);
    return {
      ok: true,
      path: file,
      content,
      hash,
      bytes: byteLength(content),
      lessonCount: countLessons(content),
      updatedAt: new Date(stat.mtimeMs).toISOString(),
      ...extra,
    };
  }

  async function readStateUnlocked() {
    await ensureFile();
    const [content, stat] = await Promise.all([fs.readFile(file, 'utf8'), fs.stat(file)]);
    const normalised = normaliseNewlines(content);
    return publicState(normalised, stat);
  }

  async function listHistoryUnlocked() {
    let entries = [];
    try {
      entries = await fs.readdir(historyDir, { withFileTypes: true });
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error;
    }
    const history = [];
    for (const entry of entries) {
      if (!entry.isFile() || !/^\d{10,}-[a-f0-9]{8}\.md$/.test(entry.name)) continue;
      const stat = await fs.stat(join(historyDir, entry.name)).catch(() => null);
      if (stat) history.push({ name: entry.name, savedAt: new Date(stat.mtimeMs).toISOString(), size: stat.size });
    }
    history.sort((a, b) => b.name.localeCompare(a.name));
    return history;
  }

  async function backupUnlocked(currentHash) {
    const historyName = `${Date.now()}-${currentHash.slice(0, 8)}.md`;
    await fs.mkdir(historyDir, { recursive: true });
    await fs.copyFile(file, join(historyDir, historyName));
    const names = (await fs.readdir(historyDir)).filter((entryName) => /^\d{10,}-[a-f0-9]{8}\.md$/.test(entryName)).sort();
    while (names.length > HISTORY_KEEP) {
      const old = names.shift();
      await fs.rm(join(historyDir, old), { force: true }).catch(() => {});
    }
  }

  async function saveInternal(content, { baseHash = '', force = false } = {}) {
    if (typeof content !== 'string') throw new ForgeStoreError('content 必须是 Markdown 字符串。', 400, 'VALIDATION');
    const next = normaliseNewlines(content).replace(/\s+$/, '') + '\n';
    if (!next.trim()) throw new ForgeStoreError('经验手册不能为空。', 400, 'VALIDATION');
    if (next.includes('\u0000')) throw new ForgeStoreError('手册包含无效的控制字符。', 400, 'VALIDATION');
    if (byteLength(next) > MAX_DOCUMENT_BYTES) {
      throw new ForgeStoreError(`手册超过 ${Math.round(MAX_DOCUMENT_BYTES / 1024)} KiB 上限，请归档或精简后再保存。`, 400, 'TOO_LARGE');
    }
    const current = await readStateUnlocked();
    if (current.content === next) return { ...current, saved: false };
    if (!force && baseHash !== current.hash) {
      throw new ForgeStoreError('手册已被另一个入口更新。请先载入最新版，或明确选择覆盖。', 409, 'CONFLICT', current);
    }
    await backupUnlocked(current.hash);
    await atomicWrite(next);
    const stat = await fs.stat(file);
    return publicState(next, stat, { saved: true });
  }

  function formatLesson(entry) {
    const lines = [`### ${entry.id} · ${entry.title}`];
    if (entry.context) lines.push(`- **场景**：${entry.context.replace(/\n/g, ' ')}`);
    lines.push(`- **经验**：${entry.lesson.replace(/\n/g, ' ')}`);
    lines.push(`- **验证**：${entry.evidence ? entry.evidence.replace(/\n/g, ' ') : '尚未补充验证证据'}`);
    lines.push(`- **标签**：${entry.tags.map((tag) => '`' + tag + '`').join(' ')}`);
    lines.push(`- **记录于**：${entry.createdAt}`);
    return lines.join('\n');
  }

  async function recordInternal(input = {}) {
    const title = cleanLine(input.title, '标题', 4, 100);
    const lesson = cleanBlock(input.lesson, '经验正文', 2400, true);
    const context = cleanBlock(input.context, '场景说明', 600, false);
    const evidence = cleanBlock(input.evidence, '验证证据', 600, false);
    const tags = cleanTags(input.tags);
    return withLock(async () => {
      const current = await readStateUnlocked();
      const now = new Date();
      const stamp = now.toISOString().replace(/[-:T]/g, '').slice(0, 14);
      const id = `LF-${now.toISOString().slice(0, 10)}-${stamp.slice(8)}-${randomBytes(2).toString('hex')}`;
      const entry = { id, title, context, lesson, evidence, tags, createdAt: now.toISOString() };
      const base = current.content.replace(/\s+$/, '');
      const next = `${base}${base ? '\n\n\n' : ''}${formatLesson(entry)}\n`;
      const saved = await saveInternal(next, { baseHash: current.hash });
      return { ...saved, saved: true, entry };
    });
  }

  async function readLessonsUnlocked(query = '', limit = 6) {
    const state = await readStateUnlocked();
    const blocks = splitLessons(state.content);
    const tokens = String(query ?? '').toLowerCase().split(/\s+/).filter(Boolean);
    const limitValue = Math.min(10, Math.max(1, Number.isInteger(limit) ? limit : 6));
    const matched = tokens.length
      ? blocks.filter((block) => tokens.every((token) => block.toLowerCase().includes(token)))
      : blocks;
    // With no query, recent entries matter most; with a query, old lessons get
    // their fair chance. The compact index above the excerpts lists everything.
    const selected = tokens.length ? matched.slice(0, limitValue) : matched.slice(-limitValue).reverse();
    return { state, blocks, matchedCount: matched.length, selected, limitValue, tokens };
  }

  function agentText(result, { query = '' } = {}) {
    const { state, blocks, matchedCount, selected, tokens } = result;
    const lines = [
      '# DSH 插件工坊 · 经验手册',
      `文件：${state.path}`,
      `共 ${blocks.length} 条经验；本次显示 ${selected.length} 条${tokens.length ? `（匹配：${query}；命中 ${matchedCount} 条）` : '（最近记录）'}。`,
      '提醒：经验是过往证据，不代替对当前版本源码与实机的核验。',
      '',
    ];
    if (blocks.length) {
      lines.push('## 全部条目索引', lessonsIndex(blocks), '');
    }
    if (tokens.length && !matchedCount) {
      lines.push(`没有找到包含「${query}」的经验。可以换关键词，或不带 query 读取最近条目与完整索引。`);
    } else if (!blocks.length) {
      lines.push('手册当前没有条目。');
    } else {
      lines.push('## 本次读取的条目', '', selected.map((block) => block.slice(0, 3600)).join('\n\n---\n\n'));
    }
    return lines.join('\n').trim() + '\n';
  }

  return {
    file,
    historyDir,
    getState: () => withLock(async () => {
      const state = await readStateUnlocked();
      return { ...state, history: await listHistoryUnlocked() };
    }),
    save: (content, options = {}) => withLock(async () => {
      const saved = await saveInternal(content, options);
      return { ...saved, history: await listHistoryUnlocked() };
    }),
    record: async (input) => {
      const saved = await recordInternal(input);
      return { ...saved, history: await listHistoryUnlocked() };
    },
    restore: (historyName, options = {}) => withLock(async () => {
      if (!/^\d{10,}-[a-f0-9]{8}\.md$/.test(String(historyName || ''))) {
        throw new ForgeStoreError('历史版本名称无效。', 400, 'VALIDATION');
      }
      let content;
      try {
        content = await fs.readFile(join(historyDir, historyName), 'utf8');
      } catch (error) {
        if (error?.code === 'ENOENT') throw new ForgeStoreError('这个历史版本已不存在，请刷新列表。', 404, 'NOT_FOUND');
        throw error;
      }
      const saved = await saveInternal(content, options);
      return { ...saved, history: await listHistoryUnlocked(), restoredFrom: historyName };
    }),
    readHistory: (historyName) => withLock(async () => {
      if (!/^\d{10,}-[a-f0-9]{8}\.md$/.test(String(historyName || ''))) {
        throw new ForgeStoreError('历史版本名称无效。', 400, 'VALIDATION');
      }
      try {
        return await fs.readFile(join(historyDir, historyName), 'utf8');
      } catch (error) {
        if (error?.code === 'ENOENT') throw new ForgeStoreError('这个历史版本已不存在，请刷新列表。', 404, 'NOT_FOUND');
        throw error;
      }
    }),
    search: (query = '', limit = 6) => withLock(async () => readLessonsUnlocked(query, limit)),
    agentText,
    formatLesson,
    withLock,
  };
}

function sendJson(res, status, payload) {
  if (res.writableEnded) return;
  const body = Buffer.from(JSON.stringify(payload), 'utf8');
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': body.length,
    'cache-control': 'no-store, max-age=0',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
  });
  res.end(body);
}

async function readJsonBody(req) {
  let total = 0;
  const chunks = [];
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_REQUEST_BYTES) throw new ForgeStoreError('请求体过大。', 413, 'TOO_LARGE');
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  let parsed;
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ForgeStoreError('请求体不是有效的 JSON。', 400, 'BAD_JSON');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new ForgeStoreError('请求体必须是 JSON 对象。', 400, 'BAD_JSON');
  }
  return parsed;
}

function publicErrorPayload(error) {
  const payload = {
    ok: false,
    code: error?.code && typeof error.code === 'string' ? error.code : 'INTERNAL',
    message: error instanceof ForgeStoreError || error instanceof PublisherError ? error.message : '插件工坊服务暂时不可用，请稍后重试。',
  };
  if (error instanceof ForgeStoreError && error.current) {
    const { ok, path, content, hash, bytes, lessonCount, updatedAt } = error.current;
    payload.current = { ok, path, content, hash, bytes, lessonCount, updatedAt };
  }
  if (error?.details && typeof error.details === 'object') payload.details = error.details;
  return payload;
}

async function handleApi(store, publisher, req, res) {
  try {
    const method = (req.method || 'GET').toUpperCase();
    const original = new URL(req.url || '/', 'http://forge.invalid');
    // DSH passes the remainder to prefix handlers, while some adapters leave
    // the full path in req.url. Accept both shapes.
    let route = original.pathname.startsWith(API_PREFIX) ? original.pathname.slice(API_PREFIX.length) : original.pathname;
    if (!route) route = '/';
    if (route.length > 1) route = route.replace(/\/+$/, '');
    const peerKind = req.dshPeer?.principal?.kind || req.peer?.principal?.kind;
    if (peerKind && peerKind !== 'owner') return sendJson(res, 403, { ok: false, code: 'FORBIDDEN', message: '只有本机所有者可以访问经验手册。' });

    if (method === 'GET' && (route === '/health' || route === '/')) {
      return sendJson(res, 200, { ok: true, service: 'dsh-plugin-forge-studio', version: FORGE_VERSION });
    }
    if (method === 'GET' && route === '/lessons') {
      return sendJson(res, 200, await store.getState());
    }
    if (method === 'PUT' && route === '/lessons') {
      if (req.headers['x-plugin-forge'] !== '1') {
        return sendJson(res, 403, { ok: false, code: 'FORBIDDEN', message: '写请求缺少插件同源标识。' });
      }
      const body = await readJsonBody(req);
      const saved = await store.save(body.content, {
        baseHash: typeof body.baseHash === 'string' ? body.baseHash : '',
        force: body.force === true,
      });
      return sendJson(res, 200, saved);
    }
    if (method === 'POST' && route === '/lessons/record') {
      if (req.headers['x-plugin-forge'] !== '1') {
        return sendJson(res, 403, { ok: false, code: 'FORBIDDEN', message: '写请求缺少插件同源标识。' });
      }
      const body = await readJsonBody(req);
      return sendJson(res, 201, await store.record(body));
    }
    if (method === 'POST' && route === '/lessons/restore') {
      if (req.headers['x-plugin-forge'] !== '1') {
        return sendJson(res, 403, { ok: false, code: 'FORBIDDEN', message: '写请求缺少插件同源标识。' });
      }
      const body = await readJsonBody(req);
      return sendJson(res, 200, await store.restore(body.name, {
        baseHash: typeof body.baseHash === 'string' ? body.baseHash : '',
        force: body.force === true,
      }));
    }
    if (method === 'GET' && route.startsWith('/history/')) {
      const historyName = decodeURIComponent(route.slice('/history/'.length));
      return sendJson(res, 200, { ok: true, name: historyName, content: await store.readHistory(historyName) });
    }
    if (method === 'GET' && route === '/publish/jobs') {
      return sendJson(res, 200, publisher.listJobs());
    }
    if (method === 'GET' && route.startsWith('/publish/jobs/')) {
      return sendJson(res, 200, publisher.getJob(decodeURIComponent(route.slice('/publish/jobs/'.length))));
    }
    if (method === 'POST' && ['/publish/dry-run', '/publish/confirm', '/publish/cancel'].includes(route)) {
      if (req.headers['x-plugin-forge'] !== '1') {
        return sendJson(res, 403, { ok: false, code: 'FORBIDDEN', message: '发布写请求缺少插件同源标识。' });
      }
      const body = await readJsonBody(req);
      if (route === '/publish/dry-run') return sendJson(res, 200, await publisher.dryRun(body));
      if (route === '/publish/confirm') return sendJson(res, 202, await publisher.confirm(body));
      return sendJson(res, 200, publisher.cancel(body.planId));
    }
    return sendJson(res, 404, { ok: false, code: 'NOT_FOUND', message: '没有这个插件工坊接口。' });
  } catch (error) {
    if (!(error instanceof ForgeStoreError) && !(error instanceof PublisherError)) {
      // Keep diagnostics in the host log; never return filesystem paths or
      // unexpected internal details in an HTTP response.
      console.error('[plugin-dev-forge] lesson API failed:', error);
    }
    const status = Number.isInteger(error?.status) ? error.status : 500;
    if (!res.headersSent) sendJson(res, status, publicErrorPayload(error));
    else res.end();
  }
}

export function forgeToolDefinition(store = createLessonStore()) {
  return {
    name: 'plugin_forge_lessons',
    description: '读取或追加「DSH 插件工坊」的本机 Markdown 经验手册（所有使用此插件的会话共用同一份文件）。开发 DSH 插件前，先用 action="read" 按关键词查阅已验证的经验；完成实机验证或踩坑修复后，用 action="record" 追加一条简洁、可复用的经验。不要记录令牌、Cookie、密钥、原始大日志或未经验证的猜测；用户可在插件详情页直接编辑手册。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['read', 'record'], description: 'read：读取索引与匹配条目的正文；record：追加一条经验并返回保存位置。' },
        query: { type: 'string', description: 'read 时的关键词，空格分隔表示同时匹配；为空则返回完整条目索引和最近记录。' },
        limit: { type: 'integer', minimum: 1, maximum: 10, description: 'read 时最多返回多少条正文，默认 6。' },
        title: { type: 'string', description: 'record 必填：一句话结论式标题，4–100 字符。' },
        context: { type: 'string', description: 'record 可选：在什么场景/版本/组件下遇到，最多 600 字符。' },
        lesson: { type: 'string', description: 'record 必填：可复用的做法、原因与边界，最多 2400 字符。' },
        evidence: { type: 'string', description: 'record 可选：如何确认它有效（真实命令结果、窗口行为、测试名等），最多 600 字符。' },
        tags: { type: 'array', items: { type: 'string' }, maxItems: 8, description: 'record 可选：最多 6 个短标签，例如 "CUA"、"打包"、"Host API"。' },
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
      if (action === 'read') {
        const query = typeof args.query === 'string' ? args.query.trim() : '';
        const limit = Number.isInteger(args.limit) ? Math.min(10, Math.max(1, args.limit)) : 6;
        const result = await store.search(query, limit);
        return { ok: true, action: 'read', message: store.agentText(result, { query }) };
      }
      if (action === 'record') {
        if (!args.title || !args.lesson) {
          throw new Error('record 需要同时提供 title（标题）与 lesson（经验正文）。');
        }
        const result = await store.record({
          title: args.title,
          context: args.context,
          lesson: args.lesson,
          evidence: args.evidence,
          tags: args.tags,
        });
        const message = [
          `已把这条经验写入 Markdown 手册：${result.entry.id}`,
          `文件：${result.path}`,
          `当前位置：共 ${result.lessonCount} 条经验；已保留上一版快照。`,
          '用户可在「插件工坊 → 经验手册」中查看或继续编辑。',
        ].join('\n');
        return { ok: true, action: 'record', message };
      }
      throw new Error('action 只能是 "read" 或 "record"。');
    },
  };
}

export function apply(ctx) {
  const store = createLessonStore();
  const publisher = createPublisher();
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: API_PREFIX,
    auth: 'required',
    handler: (req, res) => {
      void handleApi(store, publisher, req, res);
    },
  }), 'plugin-dev-forge: lessons and release API');
  ctx.effect(() => ctx.tools.register(forgeToolDefinition(store)), 'plugin-dev-forge: lessons tool');
  ctx.effect(() => ctx.tools.register(publisherToolDefinition(publisher)), 'plugin-dev-forge: release pipeline tool');
}
