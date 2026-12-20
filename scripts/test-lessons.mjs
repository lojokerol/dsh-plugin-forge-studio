#!/usr/bin/env node
/**
 * Dependency-free behaviour tests for the Markdown field-notes store, the
 * Host tool definition, and the web-route registration contract.
 */
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createLessonStore, apply, forgeToolDefinition, ForgeStoreError } from '../index.js';

const temp = mkdtempSync(join(tmpdir(), 'dsh-forge-lessons-test-'));
let checks = 0;
const ok = (condition, message) => { assert.ok(condition, message); checks += 1; };
const eq = (actual, expected, message) => { assert.deepEqual(actual, expected, message); checks += 1; };

try {
  const store = createLessonStore({ dir: temp });
  const initial = await store.getState();
  ok(initial.ok === true, 'state carries ok flag');
  eq(initial.path, join(temp, 'lessons.md'), 'default file lives in the chosen directory');
  ok(initial.lessonCount >= 9, 'seed handbook contains the nine starter lessons');
  ok(initial.content.includes('LF-0001 · 先读当前安装版本的契约'), 'seed content is bundled');
  eq(initial.history.length, 0, 'first-run seed creates no history snapshot');

  const afterRecord = await store.record({
    title: '测试：用锁保护追加',
    context: '两个入口同时写同一份手册',
    lesson: '串行队列配合原子替换，并在每次改写前保留上一版。',
    evidence: 'node scripts/test-lessons.mjs 并发用例',
    tags: ['测试', '并发', '#测试'],
  });
  ok(afterRecord.saved === true, 'record reports a real save');
  ok(afterRecord.entry.id.startsWith('LF-'), 'record creates a stable lesson id');
  eq(afterRecord.entry.tags, ['测试', '并发'], 'tags are normalised and deduplicated');
  eq(afterRecord.lessonCount, initial.lessonCount + 1, 'record appends exactly one lesson');
  ok(afterRecord.content.includes('### ' + afterRecord.entry.id + ' · 测试：用锁保护追加'), 'record writes the heading in Markdown');
  eq(afterRecord.history.length, 1, 'record snapshots the previous version');
  eq(await store.readHistory(afterRecord.history[0].name), initial.content, 'snapshot equals the version it replaced');

  const found = await store.search('EADDRINUSE', 4);
  ok(found.matchedCount >= 1 && found.selected.some((block) => block.includes('LF-0002')), 'full-text search finds the port-conflict lesson');
  const agentRead = store.agentText(found, { query: 'EADDRINUSE' });
  ok(agentRead.includes('全部条目索引') && agentRead.includes('LF-0002') && agentRead.includes('匹配：EADDRINUSE'), 'agent text contains an index and a matched excerpt');
  const noMatch = store.agentText(await store.search('一定不存在的关键词', 4), { query: '一定不存在的关键词' });
  ok(noMatch.includes('没有找到'), 'empty search gets a helpful message');

  const beforeStale = await store.getState();
  await assert.rejects(
    store.save(beforeStale.content + '\n追加冲突', { baseHash: '0'.repeat(64) }),
    (error) => error instanceof ForgeStoreError && error.status === 409 && error.code === 'CONFLICT' && error.current?.hash === beforeStale.hash,
  );
  checks += 1;
  eq((await store.getState()).hash, beforeStale.hash, 'a rejected stale save leaves the file untouched');

  const saved = await store.save(beforeStale.content.replace('## 先学会判断，再开始构建', '## 先学会判断，再开始构建（已验证）'), { baseHash: beforeStale.hash });
  ok(saved.saved === true && saved.content.includes('（已验证）'), 'a matching base hash saves the edit');
  ok(saved.history.length === 2, 'the previous version is snapshotted');
  eq(await store.readHistory(saved.history[0].name), beforeStale.content, 'newest snapshot is the immediate predecessor');
  const unchanged = await store.save(saved.content, { baseHash: saved.hash });
  eq(unchanged.saved, false, 'saving identical content is a no-op');
  eq(unchanged.history.length, saved.history.length, 'no-op save does not rotate history');

  await assert.rejects(store.save('', { baseHash: saved.hash }), (error) => error.code === 'VALIDATION');
  await assert.rejects(store.record({ title: '太短', lesson: '' }), (error) => error.code === 'VALIDATION');
  await assert.rejects(store.save('x'.repeat(230 * 1024), { baseHash: saved.hash, force: true }), (error) => error.code === 'TOO_LARGE');
  checks += 3;

  // Serialise more writes than the snapshot budget. Every append must survive
  // and the history ring must stay bounded.
  const parallel = await Promise.all([
    store.record({ title: '并发条目 A', lesson: '并发写入的第一条可复用经验。' }),
    store.record({ title: '并发条目 B', lesson: '并发写入的第二条可复用经验。' }),
    store.record({ title: '并发条目 C', lesson: '并发写入的第三条可复用经验。' }),
  ]);
  const finalState = await store.getState();
  const uniqueIds = new Set(parallel.map((item) => item.entry.id));
  eq(uniqueIds.size, 3, 'three concurrent appends get unique ids');
  ok(finalState.lessonCount === saved.lessonCount + 3, 'no concurrent append is lost');
  ok(['并发条目 A', '并发条目 B', '并发条目 C'].every((title) => finalState.content.includes(title)), 'all concurrent titles are on disk');
  ok(finalState.history.length <= 8 && finalState.history.length >= 2, 'history is populated and capped at eight snapshots');

  const snapshot = finalState.history[finalState.history.length - 1];
  const expectedOld = await store.readHistory(snapshot.name);
  const restored = await store.restore(snapshot.name, { baseHash: finalState.hash });
  ok(restored.restoredFrom === snapshot.name && restored.content === expectedOld.replace(/\s+$/, '') + '\n', 'restore writes the selected snapshot back');
  ok(restored.history.length <= 8 && restored.content.includes('LF-0001'), 'restore also rotates history and keeps seed content valid');
  await assert.rejects(store.restore('../outside.md', { baseHash: restored.hash }), (error) => error.code === 'VALIDATION');
  checks += 1;

  const tool = forgeToolDefinition(store);
  eq(tool.name, 'plugin_forge_lessons', 'tool keeps its public name');
  ok(tool.parameters.required.includes('action'), 'tool requires action');
  const readResult = await tool.execute({ action: 'read', query: 'CUA', limit: 2 });
  ok(readResult.ok === true && readResult.action === 'read' && readResult.message.includes('匹配：CUA'), 'tool read returns a rendered handbook excerpt');
  ok(tool.output.render({ action: 'read' }, readResult)[0].text === readResult.message, 'tool output render returns the final text');
  const toolRecord = await tool.execute({
    action: 'record', title: '工具写入测试', context: '由自动化测试调用', lesson: '工具追加后应同时返回文件位置和条目计数。', evidence: 'test-lessons.mjs', tags: ['工具'],
  });
  ok(toolRecord.ok === true && toolRecord.message.includes(join(temp, 'lessons.md')), 'tool record reports the file location');
  await assert.rejects(tool.execute({ action: 'delete' }), /action 只能是/);
  checks += 1;

  // Contract-level wiring: execute the callbacks passed to ctx.effect and
  // invoke the health endpoint with a minimal Node-like req/res pair.
  const registrations = { routes: [], tools: [], effects: 0 };
  const fakeCtx = {
    webServer: { register(route) { registrations.routes.push(route); return () => {}; } },
    tools: { register(tool) { registrations.tools.push(tool); return () => {}; } },
    effect(callback) { registrations.effects += 1; callback(); },
  };
  apply(fakeCtx);
  eq(registrations.routes.length, 1, 'apply registers one web route');
  eq(registrations.routes[0].path, '/api/plugin-forge', 'route uses the public API prefix');
  eq(registrations.routes[0].auth, 'required', 'route opts into DSH authentication');
  eq(registrations.tools.length, 2, 'apply registers both agent tools');
  eq(registrations.tools[0].name, 'plugin_forge_lessons', 'registered tool is the field-notes tool');
  eq(registrations.tools[1].name, 'plugin_forge_publish', 'registered tool is the release pipeline tool');
  eq(registrations.effects, 3, 'all registrations are owned by Cordis effects');
  const req = { method: 'GET', url: '/api/plugin-forge/health', headers: {} };
  const res = {
    writableEnded: false, headersSent: false, status: 0, body: null,
    writeHead(status) { this.status = status; this.headersSent = true; },
    end(body) { this.body = body ? body.toString('utf8') : ''; this.writableEnded = true; },
  };
  registrations.routes[0].handler(req, res);
  await new Promise((resolve) => setTimeout(resolve, 30));
  eq(res.status, 200, 'health route answers 200');
  ok(JSON.parse(res.body).service === 'dsh-plugin-forge-studio', 'health route identifies the service');

  console.log(`Field notes tests: PASS — ${checks} checks`);
  console.log('  seed, record, search, conflict, atomic save, snapshots, restore, concurrent appends, tools, route wiring');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
