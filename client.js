/* DSH Plugin Forge — prebuilt Client half of dsh-plugin-forge-studio.
 *
 * Runtime contract (DSH 0.3.0-rc.4):
 *   - `window.__ModuleLoader__.load({ id, factory })` registers a browser module.
 *   - The factory may require React, but must not import undeclared Client packages.
 *   - `plugins.bundle.config` is a keyed slot: our key is the bundle package name.
 *   - Brief/checklist drafts stay in this browser. The Field Notes tab talks only
 *     to the plugin's same-origin, authenticated Markdown API on this machine.
 *
 * The file is intentionally dependency-free and prebuilt by hand, so a linked local
 * package can be reloaded by DSH without a separate bundler or build step.
 */
window.__ModuleLoader__.load({
  id: 'dsh-plugin-forge-studio',
  factory: (require) => {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useMemo, useRef } = React;

    const NS = 'pluginDevForge';
    const PACKAGE_NAME = 'dsh-plugin-forge-studio';
    const STORAGE_KEY = 'dsh.pluginForge.draft.v1';
    const MODULE_NAME = 'plugin-dev-forge';
    const FORGE_VERSION = '3.1';
    const API_BASE = '/api/plugin-forge';
    const inject = ['slots', 'locale'];

    // ────────────────────────────────────────────────────────────────────────
    // 1. Localisation
    // ────────────────────────────────────────────────────────────────────────

    const ZH = {
      lang: 'zh',
      heroKicker: 'DSH PLUGIN FORGE',
      heroHeadA: '把想法，锻造成',
      heroHeadAccent: '能装上、看得见',
      heroHeadB: '的插件。',
      heroLead: '从第一行源码，到真实窗口里的最后一次点击。用清晰任务单锁定目标，用实战蓝图选对路线，用交付清单守住质量。',
      pillLocal: '草稿仅存本机',
      pillBilingual: '中英双语',
      pillTheme: '跟随 DSH 主题',
      tabCompose: '任务工坊',
      tabBlueprints: '实战蓝图',
      tabAudit: '交付清单',
      tabJournal: '经验手册',
      tabsAria: '插件工坊分区',
      editorEyebrow: 'STEP 01 · 定义问题',
      editorTitle: '把模糊想法，问成一笔清楚的任务',
      editorLead: '只填你此刻知道的。空白不可怕，任务单会提醒接手的 AI：先核对事实，再补齐边界。',
      goalLabel: '你希望做出什么？',
      goalHint: '说清用户、场景和期望结果，不必先写代码。',
      goalPlaceholder: '例如：在插件详情页放一个会随主题换肤的「发布前检查」面板，能勾选、保存进度、一键清空……',
      examplesLabel: '或从一个小灵感开始',
      shapeLabel: '它更像哪一种形态？',
      shapeHint: '选一个最接近的起点，任务单会自动补上对应交付要求。',
      constraintsLabel: '边界与约束',
      constraintsOptional: '可选',
      constraintsPlaceholder: '例如：只读本地文件、不请求网络、不修改宿主目录、兼容现有中英文……',
      cuaTitle: '加入 CUA 实机验收',
      cuaDesc: '让接手的 AI 在真实界面走完关键路径，用截图和行为证据回答「它真的生效了吗」。',
      previewKicker: 'TASK BRIEF · 实时草拟',
      previewTitle: '任务单预览',
      savedLabel: '本地自动保存',
      notSavedLabel: '本次会话有效 · 未持久化',
      copyLabel: '复制任务单',
      copiedLabel: '已复制',
      downloadLabel: '导出 .md',
      resetLabel: '重置',
      copyHint: '复制后可直接交给任意 AI 对话。',
      noticeCopied: '任务单已复制，去开启你的下一轮对话吧。',
      noticeCopyFailed: '浏览器拒绝了剪贴板访问，请手动选中预览文本后复制。',
      noticeDownloaded: 'Markdown 已开始下载。',
      noticeDownloadFailed: '无法生成下载文件，请先复制任务单文本。',
      noticeReset: '任务单已重置为初始状态。',
      noticeBlueprint: '已载入蓝图，补上你的具体场景即可开单。',
      noticeExample: '灵感已填入，改成你的真实场景再开工。',
      footerRight: '本地优先 · 草稿留在浏览器，经验手册写入本机文件',
      readyLabel: '就绪度',
      ready0: '还只是灵感',
      ready1: '轮廓初现',
      ready2: '可以开工',
      ready3: '清晰可执行',
      previewAria: '任务单预览',
      blueprintEyebrow: 'FIELD NOTES · 实战蓝图',
      blueprintTitle: '四条路线，从最小可行到完整交付',
      blueprintLead: '别从「我要写个插件」开始。先选一条离目标最近的路，再沿着关键路径推进。',
      blueprintSteps: '关键路径',
      blueprintQuestion: '动手前，先问这一句：',
      blueprintFiles: '核心文件',
      blueprintUse: '用此蓝图开单',
      blueprintComplexity: '复杂度',
      auditEyebrow: 'SHIP WITH CONFIDENCE · 交付清单',
      auditTitle: '做完，不等于交付。',
      auditLead: '边做边勾选。清单不会替你写代码，但会提醒你：装配、行为、体验和清理，哪一处还没有证据。',
      auditReset: '清空勾选',
      auditUnitDone: '项已完成',
      auditSaved: '勾选自动保存',
      auditStatusTitle0: '从边界开始',
      auditStatusTitle1: '先把问题说清',
      auditStatusTitle2: '正在成形',
      auditStatusTitle3: '只差临门一脚',
      auditStatusTitle4: '可以交付',
      auditStatus0: '还没开始？从第一节开始，边做边勾。',
      auditStatus1: '别急着写代码——先把目标和范围说清楚。',
      auditStatus2: '节奏不错，继续把体验和验证补齐。',
      auditStatus3: '别跳过真实环境里的最后验证。',
      auditStatus4: '可以交付，但记得如实说明剩余限制。',
      auditGroupDone: '已完成',
      routeLabel: '从想法到交付的工作流',
      routeIdea: '说清目标',
      routeBrief: '生成任务单',
      routeProof: '实机取证',
      routeShip: '清单交付',
      blueprintSearchLabel: '搜索蓝图',
      blueprintSearchPlaceholder: '搜索标题、文件或关键词…',
      blueprintFilterLabel: '按插件形态筛选',
      blueprintAll: '全部',
      blueprintFavOnly: '仅收藏',
      blueprintFavAdd: '收藏此蓝图',
      blueprintFavRemove: '取消收藏',
      blueprintResults: '条路线',
      blueprintClear: '清除筛选',
      blueprintEmptyTitle: '没有匹配的蓝图',
      blueprintEmptyDesc: '试试更短的关键词，或切回全部路线。',
      constraintShelfLabel: '常用边界 · 点选即加入',
      auditReport: '导出验收报告',
      auditCopy: '复制报告',
      auditResetConfirm: '确认清空',
      auditResetDone: '全部勾选已清空。',
      auditResetArmedNotice: '再点一次「确认清空」才会移除全部勾选。',
      auditGroupAll: '全选本组',
      auditGroupClear: '清除本组',
      auditReportGenerated: '生成时间',
      auditReportSummary: '完成进度',
      auditReportShape: '插件形态',
      auditReportProject: '目标任务',
      noticeReportCopied: '验收报告已复制，可直接粘贴到交付说明中。',
      noticeReportExported: '验收报告 Markdown 已开始下载。',
      noticeReportFailed: '无法生成报告，请检查浏览器下载或剪贴板权限后重试。',
    };

    const EN = {
      lang: 'en',
      heroKicker: 'DSH PLUGIN FORGE',
      heroHeadA: 'Forge ideas into',
      heroHeadAccent: 'real, testable',
      heroHeadB: 'plugins.',
      heroLead: 'From the first line of source to the last click in a real window. Lock the goal with a clear brief, pick the right route with a field-tested blueprint, and guard quality with a delivery checklist.',
      pillLocal: 'Local-only drafts',
      pillBilingual: 'Chinese + English',
      pillTheme: 'Follows DSH theme',
      tabCompose: 'Brief studio',
      tabBlueprints: 'Blueprint library',
      tabAudit: 'Delivery checks',
      tabJournal: 'Field notes',
      tabsAria: 'Plugin Forge sections',
      editorEyebrow: 'STEP 01 · FRAME THE PROBLEM',
      editorTitle: 'Turn a fuzzy idea into a crisp brief',
      editorLead: 'Fill in only what you know today. Gaps are fine — the brief tells the receiving AI to verify facts first and make boundaries explicit.',
      goalLabel: 'What do you want to make?',
      goalHint: 'Name the user, the situation and the outcome. No code required yet.',
      goalPlaceholder: 'e.g. Add a theme-aware pre-flight checklist panel to the plugin detail page, with progress saved locally and a reset button…',
      examplesLabel: 'Or spark it from a small idea',
      shapeLabel: 'What shape fits best?',
      shapeHint: 'Pick the closest starting point; the brief adds the matching deliverables.',
      constraintsLabel: 'Boundaries & constraints',
      constraintsOptional: 'optional',
      constraintsPlaceholder: 'e.g. Read-only local files, no network calls, never touch the DSH install directory, keep both languages working…',
      cuaTitle: 'Include real-desktop CUA acceptance',
      cuaDesc: 'Have the AI walk the critical path in the actual interface, then answer “does it really work?” with screenshots and observed behaviour.',
      previewKicker: 'TASK BRIEF · LIVE DRAFT',
      previewTitle: 'Brief preview',
      savedLabel: 'Autosaved locally',
      notSavedLabel: 'Session only · not persisted',
      copyLabel: 'Copy brief',
      copiedLabel: 'Copied',
      downloadLabel: 'Export .md',
      resetLabel: 'Reset',
      copyHint: 'Paste it straight into any AI conversation.',
      noticeCopied: 'Brief copied. Your next conversation is ready when you are.',
      noticeCopyFailed: 'Clipboard access was refused. Select the preview text and copy it manually.',
      noticeDownloaded: 'Markdown download started.',
      noticeDownloadFailed: 'Could not create the download. Copy the brief text instead.',
      noticeReset: 'The brief is back to its starting state.',
      noticeBlueprint: 'Blueprint loaded. Add your specific scenario and the brief is ready.',
      noticeExample: 'Idea added. Make it your own before you start.',
      footerRight: 'Local-first · drafts stay in the browser, field notes go to a local file',
      readyLabel: 'Readiness',
      ready0: 'Just an idea',
      ready1: 'Taking shape',
      ready2: 'Ready to start',
      ready3: 'Clear and actionable',
      previewAria: 'Task brief preview',
      blueprintEyebrow: 'FIELD NOTES · BLUEPRINT LIBRARY',
      blueprintTitle: 'Four routes, from smallest viable to full delivery',
      blueprintLead: 'Don’t start from “I need to write a plugin.” Start from the route closest to the outcome, then work the critical path.',
      blueprintSteps: 'Critical path',
      blueprintQuestion: 'Ask this before you build:',
      blueprintFiles: 'Core files',
      blueprintUse: 'Start a brief from this blueprint',
      blueprintComplexity: 'Complexity',
      auditEyebrow: 'SHIP WITH CONFIDENCE · DELIVERY CHECKLIST',
      auditTitle: 'Built is not the same as delivered.',
      auditLead: 'Tick as you go. The checklist won’t write code for you, but it keeps asking: where is the evidence for assembly, behaviour, experience and cleanup?',
      auditReset: 'Clear checks',
      auditUnitDone: 'checks complete',
      auditSaved: 'Checks autosaved',
      auditStatusTitle0: 'Start with boundaries',
      auditStatusTitle1: 'Make the problem clear',
      auditStatusTitle2: 'Taking shape',
      auditStatusTitle3: 'One push from the finish',
      auditStatusTitle4: 'Ready to deliver',
      auditStatus0: 'Not started? Begin with the first section and tick as you go.',
      auditStatus1: 'Hold the code for a moment — clarify the goal and scope first.',
      auditStatus2: 'Good rhythm. Keep filling the experience and verification gaps.',
      auditStatus3: 'Don’t skip the last verification in the real environment.',
      auditStatus4: 'Ready to ship — just state any remaining limits honestly.',
      auditGroupDone: 'done',
      routeLabel: 'From idea to delivery',
      routeIdea: 'Frame the goal',
      routeBrief: 'Shape the brief',
      routeProof: 'Prove it live',
      routeShip: 'Check & ship',
      blueprintSearchLabel: 'Search blueprints',
      blueprintSearchPlaceholder: 'Search title, files or keywords…',
      blueprintFilterLabel: 'Filter by plugin shape',
      blueprintAll: 'All',
      blueprintFavOnly: 'Saved only',
      blueprintFavAdd: 'Save this blueprint',
      blueprintFavRemove: 'Remove from saved',
      blueprintResults: 'routes',
      blueprintClear: 'Clear filters',
      blueprintEmptyTitle: 'No matching blueprints',
      blueprintEmptyDesc: 'Try a shorter keyword or return to all routes.',
      constraintShelfLabel: 'Common boundaries · click to add',
      auditReport: 'Export report',
      auditCopy: 'Copy report',
      auditResetConfirm: 'Confirm clear',
      auditResetDone: 'All checks cleared.',
      auditResetArmedNotice: 'Click “Confirm clear” once more to remove every check.',
      auditGroupAll: 'Check group',
      auditGroupClear: 'Clear group',
      auditReportGenerated: 'Generated',
      auditReportSummary: 'Progress',
      auditReportShape: 'Plugin shape',
      auditReportProject: 'Target task',
      noticeReportCopied: 'Delivery report copied — paste it into your hand-off notes.',
      noticeReportExported: 'Delivery report Markdown download started.',
      noticeReportFailed: 'Could not create the report. Check browser download or clipboard permissions and try again.',
    };

    // ────────────────────────────────────────────────────────────────────────
    // 2. Content: shapes, sparks, blueprints, delivery checks
    // ────────────────────────────────────────────────────────────────────────

    const SHAPES = [
      {
        id: 'tool', icon: 'wrench', tone: 'cyan',
        name: { zh: '工具 / 服务', en: 'Tool / Service' },
        desc: { zh: '给 Agent 一项可核对的能力', en: 'A verifiable new capability for agents' },
      },
      {
        id: 'ui', icon: 'layout', tone: 'violet',
        name: { zh: '界面扩展', en: 'Interface' },
        desc: { zh: '在真实 Slot 里创造看得见的体验', en: 'A visible experience in a real slot' },
      },
      {
        id: 'preset', icon: 'spark', tone: 'amber',
        name: { zh: 'Agent 预设', en: 'Agent preset' },
        desc: { zh: '编排会判断、会取证的专家', en: 'An expert that reasons and verifies' },
      },
      {
        id: 'bundle', icon: 'layers', tone: 'rose',
        name: { zh: '组合 Bundle', en: 'Full bundle' },
        desc: { zh: '把 Host、Client 与预设装进一个包', en: 'Host, client and preset in one package' },
      },
    ];

    const CONSTRAINT_CHIPS = [
      {
        id: 'readonly', icon: 'shield', tone: 'cyan',
        label: { zh: '只读优先', en: 'Read-only first' },
        text: {
          zh: '优先只读；确实需要写入时，先说明范围并征得同意。',
          en: 'Prefer read-only behaviour; before any write, explain the scope and get consent.',
        },
      },
      {
        id: 'host', icon: 'layers', tone: 'violet',
        label: { zh: '不改宿主', en: 'Never touch host' },
        text: {
          zh: '不修改 DSH 安装目录与宿主源码，扩展走受支持的插件接口。',
          en: 'Never modify the DSH install directory or host source; extend through supported plugin APIs.',
        },
      },
      {
        id: 'local', icon: 'monitor', tone: 'amber',
        label: { zh: '数据不离机', en: 'Keep data local' },
        text: {
          zh: '敏感数据仅留在本机；不请求外部网络，不上传草稿、日志或截图。',
          en: 'Keep sensitive data on this machine: no external network calls, no uploading drafts, logs or screenshots.',
        },
      },
      {
        id: 'undo', icon: 'reset', tone: 'rose',
        label: { zh: '可回滚', en: 'Reversible' },
        text: {
          zh: '保留原状态与回滚方法；停用或卸载后不留全局副作用。',
          en: 'Preserve the previous state and a rollback path; leave no global side effects after disable or uninstall.',
        },
      },
    ];

    const EXAMPLES = [
      {
        id: 'timer', icon: 'clock', tone: 'violet', shape: 'ui', cua: true,
        label: { zh: '写作计时器', en: 'Writing timer' },
        brief: {
          zh: '在 DSH 会话输入区旁加一个会随主题换肤的迷你写作计时器：支持开始、暂停和重置，不遮挡输入，也不自动发送消息。',
          en: 'Add a compact, theme-aware writing timer beside the DSH composer: start, pause and reset without covering the input or sending any message automatically.',
        },
        constraints: {
          zh: '纯前端；不请求网络；不保存敏感内容；键盘可操作。',
          en: 'Client-only; no network requests; no sensitive data stored; keyboard accessible.',
        },
      },
      {
        id: 'audit', icon: 'scan', tone: 'cyan', shape: 'tool', cua: false,
        label: { zh: '只读审计工具', en: 'Read-only audit tool' },
        brief: {
          zh: '为 DSH 新增只读工具 plugin_audit：检查本地插件目录的 manifest、patch、入口导出、locales 和 icon 是否齐全，返回按严重级别分组的证据。',
          en: 'Add a read-only plugin_audit tool that checks a local plugin folder for its manifest, patch, entry exports, locales and icon, returning evidence grouped by severity.',
        },
        constraints: {
          zh: '只读；不改 profile；不自动安装或重载；不访问目标目录之外的文件。',
          en: 'Read-only; never change the profile, install or reload; never read outside the target folder.',
        },
      },
      {
        id: 'reviewer', icon: 'shield', tone: 'amber', shape: 'preset', cua: true,
        label: { zh: '架构审稿人', en: 'Architecture reviewer' },
        brief: {
          zh: '从当前标准预设派生一个「插件架构审稿人」：先画清 Host、Client、服务与事件边界，再针对失败路径、生命周期清理和可验证性给出一针见血的审稿意见。',
          en: 'Derive a Plugin Architecture Reviewer preset from the current standard preset: map host, client, service and event boundaries first, then give direct review on failure paths, lifecycle cleanup and verifiability.',
        },
        constraints: {
          zh: '保留现有必要工具；不修改宿主标准预设；保持可撤销；用当前运行时证据说话。',
          en: 'Keep required tools; never edit the bundled standard preset; stay reversible; ground every claim in current-runtime evidence.',
        },
      },
      {
        id: 'forge2', icon: 'rocket', tone: 'rose', shape: 'bundle', cua: true,
        label: { zh: '团队发布包', en: 'Team release kit' },
        brief: {
          zh: '把现有「DSH 插件工坊」扩展为可分发的团队发布包：增加蓝图收藏与筛选、验收报告导出、可打印的交付摘要与团队使用手册，并保留现有草稿和全部本地功能。',
          en: 'Evolve DSH Plugin Forge into a distributable team release kit: add blueprint favourites and filters, exportable verification reports, a printable delivery summary and a team handbook while keeping existing drafts and all local-only features.',
        },
        constraints: {
          zh: '兼容旧草稿；中英文与明暗主题都要可用；不引入外部依赖或网络请求；保留现有回滚方式。',
          en: 'Keep existing drafts compatible; both languages and themes must work; add no external dependencies or network calls; preserve the rollback path.',
        },
      },
    ];

    const BLUEPRINTS = [
      {
        id: 'host-tool', icon: 'wrench', tone: 'cyan', shape: 'tool', cua: false,
        tag: 'HOST · TOOL',
        title: { zh: '极简 Host 工具', en: 'Minimal Host Tool' },
        lead: {
          zh: '让 Agent 获得一项新能力：一个输入清楚、结果可核对、权限边界明确的工具。',
          en: 'Give the agent one new capability: a tool with a clear input, checkable results and an explicit permission boundary.',
        },
        complexity: { zh: '轻度 · 单包', en: 'Light · single package' },
        steps: {
          zh: ['先查当前 tools 注册 API 与现有只读样例，确认目标 Agent 真能看见它。', '把参数 schema 和失败语义写清：哪些输入应被拒绝，错误如何让人看懂。', '实现执行函数和稳定返回结构，把副作用与权限边界显式隔离。', '从新会话真实调用，同时检查工具列表、调用证据与返回结果。'],
          en: ['Check the live tools registration API and a read-only example; confirm the target agent can actually see it.', 'Define the parameter schema and failure semantics: what is rejected, and how errors stay readable.', 'Implement the executor and stable result shape; isolate side effects and permission boundaries explicitly.', 'Call it from a fresh session and inspect the tool list, call evidence and returned result together.'],
        },
        question: {
          zh: '调用者如何判断何时该用、何时不该用这个工具？',
          en: 'How will the caller know when to use this tool — and when not to?',
        },
        files: ['index.js', 'package.json', 'cordis.patch.yml'],
        brief: {
          zh: '为 DSH 新增一个只读工具「plugin_audit」：传入本地插件目录，检查 package.json、cordis.patch.yml、入口导出与 locale/icon 是否齐全，返回按严重级别分组的清单与证据路径。先核对当前 tools 注册 API，不修改任何文件。',
          en: 'Add a read-only tool named plugin_audit to DSH. Given a local plugin directory, inspect package.json, cordis.patch.yml, entry exports, locales and icon, then return findings grouped by severity with evidence paths. Verify the live tools API first and change no files.',
        },
        constraints: {
          zh: '只读；不访问 profile 之外的文件；不自动安装或重载插件；写清调用时机与反例。',
          en: 'Read-only; stay inside the given profile; never install or reload plugins automatically; document when to call it and when not to.',
        },
      },
      {
        id: 'client-craft', icon: 'layout', tone: 'violet', shape: 'ui', cua: true,
        tag: 'CLIENT · INTERFACE',
        title: { zh: '有灵魂的 Client 面板', en: 'Client Panel with Craft' },
        lead: {
          zh: '把功能放进用户看得见的地方：从 Slot 选点、状态模型，到主题自适应的专业界面。',
          en: 'Put capability where people can see it: from slot selection and state modelling to a theme-aware, professional interface.',
        },
        complexity: { zh: '中度 · Host + Client', en: 'Moderate · Host + Client' },
        steps: {
          zh: ['确认目标 Slot 的 owner、key、props 与卸载语义，不猜 DOM、不硬改宿主样式。', '先做最小可观察界面：状态和清理全部走 ctx，避免全局副作用。', '用主题 token 打磨信息层级、空态、错误态、键盘焦点和窄屏布局。', '重载后在真实窗口检查语言、主题、刷新持久化与卸载后的表现。'],
          en: ['Confirm the target slot’s owner, key, props and teardown semantics. Do not guess DOM or override host styles.', 'Build the smallest observable UI first: state and cleanup belong to ctx, with no global side effects.', 'Use theme tokens to refine hierarchy, empty and error states, keyboard focus and narrow layouts.', 'After reload, check language, theme, refresh persistence and unmount behaviour in the real window.'],
        },
        question: {
          zh: '去掉所有装饰之后，这个面板还在帮用户完成哪一步？',
          en: 'With every ornament removed, which user step does this panel still complete?',
        },
        files: ['client.js', 'index.js', 'icon.svg', 'cordis.patch.yml'],
        brief: {
          zh: '为 DSH 的插件详情页新增一个「发布前检查」Client 面板：分组展示检查项，支持勾选并保存到本地，提供进度和清空操作；完整支持中英文、明暗主题、键盘操作与窄屏。请选择当前版本真实存在的 slot，并准备实机验证。',
          en: 'Add a Pre-flight Checks client panel to the DSH plugin detail page. Group the checks, let users tick items and keep them locally, show progress and allow a reset; support both languages, light and dark themes, the keyboard and narrow widths. Choose a real slot in this version and prepare to verify it in the actual UI.',
        },
        constraints: {
          zh: '不修改宿主源码；不创建全局样式；草稿仅存本地，不上传；保留空态与失败反馈。',
          en: 'Never modify host source; add no global CSS; keep drafts local with no uploads; keep empty and failure states legible.',
        },
      },
      {
        id: 'expert-preset', icon: 'spark', tone: 'amber', shape: 'preset', cua: true,
        tag: 'PRESET · AGENT',
        title: { zh: '专家 Agent 预设', en: 'Expert Agent Preset' },
        lead: {
          zh: '不是换一句人设，而是重新编排一个会判断、会取证的专家。',
          en: 'Not a new costume for the same chatbot — a recomposed expert that judges and verifies.',
        },
        complexity: { zh: '中度 · profile 装配', en: 'Moderate · profile composition' },
        steps: {
          zh: ['从当前版本的标准预设派生，保留必需的子插件与注入，不手写残缺组合。', '用清晰的原则、工作流和交付标准塑造判断，而不是堆砌形容词。', '配好名称、描述与执行工具边界；重建后核对 YAML、行 id 和关键子插件。', '重载后在预设选择器与新会话里确认人设、工具和实际行为。'],
          en: ['Derive from the current standard preset and keep required child plugins and injections; never hand-write a partial composition.', 'Shape judgement with clear principles, workflow and delivery standards rather than stacked adjectives.', 'Set up name, description and execution-tool boundaries; after rebuilding, verify YAML, row ids and key child plugins.', 'After reload, confirm the persona, tools and actual behaviour in the preset picker and a fresh session.'],
        },
        question: {
          zh: '这位专家在什么情况下必须拒绝想当然，转而去取证？',
          en: 'In which situations must this expert refuse to assume and gather evidence instead?',
        },
        files: ['persona-prefix.md', 'cordis.patch.yml', 'package.json'],
        brief: {
          zh: '为 DSH 设计一个「资深数据可视化审稿人」Agent 预设：收到图表或仪表盘需求时，先检查信息层级、色彩可达性、数据诚实性和交互负担，再给出可执行的修改建议。从当前标准预设派生完整组合，保留必要子插件，并写清设计原则与验证方式。',
          en: 'Design a Senior Data Visualization Reviewer agent preset for DSH. Given a chart or dashboard request, inspect information hierarchy, colour accessibility, honest data representation and interaction load before giving actionable revisions. Derive the full composition from the current standard preset, keep required child plugins, and explain the design principles and how to validate them.',
        },
        constraints: {
          zh: '不修改宿主标准预设；产出是 profile 级可撤销的预设；保留现有必要工具；人设只写真实可验证的工作标准。',
          en: 'Never edit the bundled standard preset; deliver a reversible profile-level preset; keep required tools; the persona must describe real, verifiable standards.',
        },
      },
      {
        id: 'full-bundle', icon: 'layers', tone: 'rose', shape: 'bundle', cua: true,
        tag: 'FULL-STACK · BUNDLE',
        title: { zh: '端到端的组合 Bundle', en: 'End-to-end Bundle' },
        lead: {
          zh: '把 Host 能力、Client 体验、预设与文档装进同一个可安装、可卸载的包。',
          en: 'Pack host capability, client experience, preset and docs into one installable, removable bundle.',
        },
        complexity: { zh: '进阶 · 完整交付', en: 'Advanced · full delivery' },
        steps: {
          zh: ['先画清 Host 服务或工具、Client slot 与 profile patch 的边界和依赖关系。', '拆成小闭环：先证明 Host 能独立工作，再让 Client 消费真实结果。', '统一错误格式、加载态、权限与清理路径；别让界面掩盖失败。', '安装到真实 profile，验证冷启动、重载、升级与卸载后的状态。'],
          en: ['Map the boundaries and dependencies between host services or tools, client slots and profile patches.', 'Close one loop at a time: prove the host works alone, then let the client consume real results.', 'Unify error shapes, loading states, permissions and cleanup; never let the UI hide failure.', 'Install into a real profile and verify cold start, reload, upgrade and post-uninstall state.'],
        },
        question: {
          zh: '拆掉页面之后，Host 还能独立工作吗？卸载之后，又留下了什么？',
          en: 'With the page removed, does the host still work? With the bundle removed, what remains behind?',
        },
        files: ['package.json', 'client.js', 'index.js', 'locale/*', 'docs/'],
        brief: {
          zh: '把「插件工坊」做成一整套可分发的 DSH 组合包：包含 Host 侧只读项目健康检查、Client 侧任务单与交付清单、专属预设与中英文安装文档；从真实 profile 安装并验证重载、升级与卸载。',
          en: 'Turn Plugin Forge into a complete distributable DSH bundle: a read-only host-side project health check, client-side brief and delivery checklist, a dedicated preset, plus bilingual installation docs. Install into a real profile and verify reload, upgrade and uninstall.',
        },
        constraints: {
          zh: '不依赖未确认的私有 API；不覆盖用户已有预设；保留完整回滚说明与可清理状态。',
          en: 'No unverified private APIs; never overwrite user presets; keep complete rollback notes and cleanable state.',
        },
      },
    ];

    const AUDIT = [
      {
        id: 'frame', icon: 'target', tone: 'cyan',
        title: { zh: '方向与边界', en: 'Direction & scope' },
        desc: { zh: '在写第一行代码之前，先知道什么算成功、什么绝不触碰。', en: 'Before the first line of code, know what success means and what must never be touched.' },
        items: [
          {
            id: 'scope',
            title: { zh: '目标、使用者和成功结果能在一句话里说清', en: 'Goal, user and successful outcome fit in one sentence' },
            hint: { zh: '如果说不清，先别写代码。', en: 'If you cannot say it clearly, hold the code.' },
          },
          {
            id: 'extension',
            title: { zh: '已确认最小扩展点，没有重复造轮子', en: 'The smallest extension point is confirmed; no wheel is reinvented' },
            hint: { zh: '先查当前运行时，再决定是配置、工具还是界面。', en: 'Check the live runtime before choosing config, a tool or a view.' },
          },
          {
            id: 'boundary',
            title: { zh: '写入范围、权限边界与禁改内容都已写明', en: 'Write scope, permission limits and off-limits areas are explicit' },
            hint: { zh: '尤其是 profile、会话数据和其他插件。', en: 'Especially profiles, session data and other plugins.' },
          },
        ],
      },
      {
        id: 'craft', icon: 'code', tone: 'violet',
        title: { zh: '实现与生命周期', en: 'Craft & lifecycle' },
        desc: { zh: '能加载只是起点。它还要在失败、重载和卸载时保持体面。', en: 'Loading is the starting line. It must stay well-behaved through failure, reload and removal.' },
        items: [
          {
            id: 'manifest',
            title: { zh: '清单、导出、入口与版本约束符合当前 DSH', en: 'Manifest, exports, entries and version constraints match this DSH' },
            hint: { zh: '包级、bundle 级、client 级声明各归其位。', en: 'Package, bundle and client declarations each live in the right place.' },
          },
          {
            id: 'lifecycle',
            title: { zh: '订阅、定时器、样式与临时资源都能随插件释放', en: 'Subscriptions, timers, styles and temporary resources are released with the plugin' },
            hint: { zh: '优先 ctx.effect / disposer，不留进程级副作用。', en: 'Prefer ctx.effect / disposer; leave no process-wide side effects.' },
          },
          {
            id: 'failure',
            title: { zh: '空态、错误与权限拒绝都有清晰反馈，不吞错', en: 'Empty, error and permission-denied states give clear feedback; no swallowed errors' },
            hint: { zh: '用户要能看懂发生了什么、下一步做什么。', en: 'A user should see what happened and what to do next.' },
          },
        ],
      },
      {
        id: 'experience', icon: 'palette', tone: 'amber',
        title: { zh: '体验与视觉', en: 'Experience & craft' },
        desc: { zh: '不止是好看：信息有层级，交互有回应，不同主题和输入方式都体面。', en: 'More than looking good: clear hierarchy, responsive interaction, dignity across themes and input methods.' },
        items: [
          {
            id: 'theme',
            title: { zh: '界面使用当前主题 token，明暗主题都清晰可读', en: 'Surfaces use live theme tokens and read clearly in light and dark' },
            hint: { zh: '主内容用语义色；强调色只为装饰和重点服务。', en: 'Semantic tokens for content; accents only for decoration and emphasis.' },
          },
          {
            id: 'a11y',
            title: { zh: '键盘可达、焦点可见，图标和状态有文本替代', en: 'Keyboard reachable, focus visible, icons and status have text alternatives' },
            hint: { zh: '用 Tab 和 Enter 完整走一遍，而不是只看鼠标点击。', en: 'Walk it with Tab and Enter, not just mouse clicks.' },
          },
          {
            id: 'responsive',
            title: { zh: '窄窗口不溢出，长标题和长内容不破版', en: 'Narrow widths do not overflow; long titles and content do not break the layout' },
            hint: { zh: '按真实可用宽度检查，而不是只测大屏。', en: 'Test at real available widths, not only on a wide screen.' },
          },
        ],
      },
      {
        id: 'ship', icon: 'rocket', tone: 'rose',
        title: { zh: '验证与交付', en: 'Verification & delivery' },
        desc: { zh: '把「我觉得可以」换成可重放的证据，再把限制说在前面。', en: 'Replace “I think it works” with replayable evidence, and state the limits up front.' },
        items: [
          {
            id: 'loaded',
            title: { zh: '已在当前运行时确认插件真实加载', en: 'The plugin is confirmed loaded in the current runtime' },
            hint: { zh: '安装返回成功，不等于界面已经出现。', en: 'A successful install does not prove the UI appeared.' },
          },
          {
            id: 'behavior',
            title: { zh: '关键路径和至少一个边界已经实测', en: 'The critical path and at least one edge case were actually exercised' },
            hint: { zh: '只写真正运行过的，未验证项要明确标注。', en: 'Report only what ran; label anything unverified.' },
          },
          {
            id: 'cleanup',
            title: { zh: '停用、卸载或重启后的影响已经说明与验证', en: 'Effects of disable, uninstall or restart are explained and verified' },
            hint: { zh: '说清如何撤回，以及哪些状态会被保留。', en: 'Say how to roll back and which state remains.' },
          },
        ],
      },
    ];

    const CHECK_IDS = AUDIT.flatMap((group) => group.items.map((item) => item.id));
    const CHECK_TOTAL = CHECK_IDS.length;
    const EMPTY_CHECKS = Object.freeze({});

    // ────────────────────────────────────────────────────────────────────────
    // 3. UI dictionaries (line-level prompt copy)
    // ────────────────────────────────────────────────────────────────────────

    const PROMPT_COPY = {
      zh: {
        title: '插件开发任务单',
        intro: '请作为 DSH 插件开发专家，按下面这张任务单推进。读完后先复述你理解的验收结果；如关键信息缺失，先提一个最影响实现的问题，其余采用保守默认。',
        goal: '目标',
        goalPlaceholder: '（在这里写清：谁在什么场景下，需要什么结果。）',
        shape: '插件形态',
        shapeDeliverables: '对应交付',
        deliverables: {
          tool: 'index.js、package.json、cordis.patch.yml，以及最小验证步骤',
          ui: 'index.js、client.js、package.json、cordis.patch.yml、icon.svg、locale/zh.json、locale/en.json',
          preset: 'persona-prefix.md、完整的 cordis.patch.yml、package.json 与安装/回滚说明',
          bundle: 'Host 与 Client 入口、package.json、cordis.patch.yml、icon.svg、双语 locale、docs 与 README',
        },
        constraints: '边界与约束',
        constraintsPlaceholder: '（暂无额外约束。请只改必要范围，不触碰用户配置和其他插件。）',
        acceptance: '验收标准',
        accLoaded: '装配成功：插件在当前 profile 真实启用，清单、入口与导出无报错。',
        accHappy: '功能正确：主路径按预期工作；实际调用工具、检查数据或查看界面，而不是只看静态代码。',
        accEdge: '边界可靠：至少覆盖一个失败、空状态或权限边界，并给出可理解的反馈。',
        accCleanup: '可撤销：说明停用、卸载或重启后的影响，并清理自己创建的测试状态。',
        accCuaOn: '实机验收（CUA）：在真实 GUI / 桌面走完关键路径，留存截图、操作或观察摘要。',
        accCuaOff: '本次不要求桌面验收；请说明理由，并在交付中写清仍需补充的验证。',
        rules: '工作方式',
        ruleCurrent: '先加载 dsh-doc，并以当前安装版本的源码和运行时为准；不确定的 API 不要编造。',
        rulePlan: '动手前先用几句话说明：扩展点、最小变更、失败路径、卸载方式与验证方法。',
        ruleVerify: '安装和状态变更走受支持的路径；没有实际执行的验证不要写成通过。',
        ruleReport: '最后给出：改动文件、验证证据、生效范围、已知限制与撤回方法。',
        cuaRequested: '需要（真实界面取证）',
        cuaNotRequested: '不要求',
      },
      en: {
        title: 'DSH Plugin Brief',
        intro: 'Act as a DSH plugin development expert and work from the brief below. First restate the acceptance outcome in your own words. If critical information is missing, ask the single question that most affects implementation; use conservative defaults for the rest.',
        goal: 'Goal',
        goalPlaceholder: '(Describe who needs what outcome, in which situation.)',
        shape: 'Plugin shape',
        shapeDeliverables: 'Deliverables',
        deliverables: {
          tool: 'index.js, package.json, cordis.patch.yml, plus minimal verification steps',
          ui: 'index.js, client.js, package.json, cordis.patch.yml, icon.svg, locale/zh.json, locale/en.json',
          preset: 'persona-prefix.md, the complete cordis.patch.yml, package.json, plus install and rollback notes',
          bundle: 'host and client entries, package.json, cordis.patch.yml, icon.svg, bilingual locales, docs and README',
        },
        constraints: 'Boundaries & constraints',
        constraintsPlaceholder: '(No extra constraints supplied. Keep changes minimal and never touch user configuration or unrelated plugins.)',
        acceptance: 'Acceptance criteria',
        accLoaded: 'Assembly: the plugin is genuinely enabled in the current profile; manifest, entries and exports load without errors.',
        accHappy: 'Behaviour: the main path works as intended. Exercise the tool, inspect the data or view the interface — do not rely on reading code alone.',
        accEdge: 'Boundaries: cover at least one failure, empty state or permission edge with understandable feedback.',
        accCleanup: 'Reversibility: explain the effect of disabling, uninstalling or restarting, and clean up test state you created.',
        accCuaOn: 'Real-desktop acceptance (CUA): walk the critical path in the actual GUI/desktop and keep screenshots or observed evidence.',
        accCuaOff: 'No desktop acceptance is required for this task. Explain why and state which verification still remains.',
        rules: 'How to work',
        ruleCurrent: 'Load dsh-doc first and ground every API claim in the installed version’s source or runtime; never invent interfaces.',
        rulePlan: 'Before changing anything, briefly state the extension point, smallest change, failure paths, teardown and verification method.',
        ruleVerify: 'Use supported paths for install and state changes. Never report a check as passed unless it actually ran.',
        ruleReport: 'Finish with changed files, verification evidence, scope of effect, known limits and how to roll back.',
        cuaRequested: 'Required (real-interface evidence)',
        cuaNotRequested: 'Not required',
      },
    };

    // ────────────────────────────────────────────────────────────────────────
    // 4. Pure helpers and state
    // ────────────────────────────────────────────────────────────────────────

    const pick = (value, lang) => (value && typeof value === 'object' ? value[lang] || value.zh : value);
    const shapeById = (id) => SHAPES.find((shape) => shape.id === id) || SHAPES[1];
    function buildBrief(state, lang) {
      const copy = PROMPT_COPY[lang] || PROMPT_COPY.zh;
      const shape = shapeById(state.shape);
      const goal = (state.brief || '').trim() || copy.goalPlaceholder;
      const constraints = (state.constraints || '').trim() || copy.constraintsPlaceholder;
      const lines = [
        '# ' + copy.title,
        '',
        '> ' + copy.intro,
        '',
        '## 1. ' + copy.goal,
        goal,
        '',
        '## 2. ' + copy.shape,
        '- ' + pick(shape.name, lang) + ' — ' + pick(shape.desc, lang),
        '- ' + copy.shapeDeliverables + ': ' + copy.deliverables[shape.id],
        '',
        '## 3. ' + copy.constraints,
        constraints,
        '',
        '## 4. ' + copy.acceptance,
        '- [ ] ' + copy.accLoaded,
        '- [ ] ' + copy.accHappy,
        '- [ ] ' + copy.accEdge,
        '- [ ] ' + copy.accCleanup,
        state.cua ? '- [ ] ' + copy.accCuaOn : '- [ ] ' + copy.accCuaOff,
        '',
        '## 5. ' + copy.rules,
        '- ' + copy.ruleCurrent,
        '- ' + copy.rulePlan,
        '- ' + copy.ruleVerify,
        '- ' + copy.ruleReport,
      ];
      return lines.join('\n');
    }

    function readinessOf(state) {
      const briefLength = Array.from((state.brief || '').trim()).length;
      const constraintLength = Array.from((state.constraints || '').trim()).length;
      const goalScore = Math.min(50, Math.round(Math.min(briefLength, 60) * (50 / 60)));
      const constraintScore = Math.min(20, Math.round(Math.min(constraintLength, 40) * (20 / 40)));
      const shapeScore = shapeById(state.shape) ? 15 : 0;
      const cuaScore = state.cua ? 15 : 0;
      const score = Math.max(0, Math.min(100, goalScore + constraintScore + shapeScore + cuaScore));
      const level = score < 35 ? 0 : score < 65 ? 1 : score < 90 ? 2 : 3;
      return { score, level };
    }

    const DEFAULT_STATE = Object.freeze({
      tab: 'composer',
      brief: '',
      shape: 'ui',
      cua: true,
      constraints: '',
      checks: {},
      favorites: {},
    });

    function validShape(id) {
      return SHAPES.some((shape) => shape.id === id) ? id : DEFAULT_STATE.shape;
    }

    function normaliseChecks(raw) {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
      const clean = {};
      for (const id of CHECK_IDS) if (raw[id] === true) clean[id] = true;
      return clean;
    }

    function normaliseFavorites(raw) {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
      const clean = {};
      for (const blueprint of BLUEPRINTS) if (raw[blueprint.id] === true) clean[blueprint.id] = true;
      return clean;
    }

    function loadState() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return { state: { ...DEFAULT_STATE }, storageOk: true };
        const parsed = JSON.parse(raw);
        return {
          state: {
            tab: ['composer', 'blueprints', 'audit'].includes(parsed.tab) ? parsed.tab : 'composer',
            brief: typeof parsed.brief === 'string' ? parsed.brief.slice(0, 8000) : '',
            shape: validShape(parsed.shape),
            cua: typeof parsed.cua === 'boolean' ? parsed.cua : true,
            constraints: typeof parsed.constraints === 'string' ? parsed.constraints.slice(0, 4000) : '',
            checks: normaliseChecks(parsed.checks),
            favorites: normaliseFavorites(parsed.favorites),
          },
          storageOk: true,
        };
      } catch (error) {
        return { state: { ...DEFAULT_STATE }, storageOk: false };
      }
    }

    function persistState(state) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        return true;
      } catch (error) {
        return false;
      }
    }

    function exportFilename() {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      return 'dsh-plugin-brief-' + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + '-' + pad(now.getHours()) + pad(now.getMinutes()) + '.md';
    }

    async function copyText(text) {
      let ok = false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch (error) {
        ok = false;
      }
      if (ok) return true;
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        area.style.pointerEvents = 'none';
        area.style.left = '-9999px';
        document.body.appendChild(area);
        area.focus();
        area.select();
        area.setSelectionRange(0, area.value.length);
        ok = document.execCommand('copy');
        area.remove();
      } catch (error) {
        ok = false;
      }
      return ok;
    }

    function downloadText(text, filename) {
      try {
        const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        anchor.style.display = 'none';
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
        return true;
      } catch (error) {
        return false;
      }
    }

    function toggleConstraintChip(raw, chip, lang) {
      const variants = Object.keys(chip.text).map((key) => chip.text[key]);
      const lines = (raw || '').split('\n').map((line) => line.trim()).filter(Boolean);
      const before = lines.length;
      const kept = lines.filter((line) => !variants.includes(line));
      if (kept.length === before) kept.push(chip.text[lang] || chip.text.zh);
      return kept.join('\n').slice(0, 1200);
    }

    function isConstraintChipOn(raw, chip) {
      const value = raw || '';
      return Object.keys(chip.text).some((key) => value.includes(chip.text[key]));
    }

    function buildAuditReport(state, lang) {
      const drawCopy = PROMPT_COPY[lang] || PROMPT_COPY.zh;
      const reportCopy = lang === 'en' ? EN : ZH;
      const checks = state.checks || EMPTY_CHECKS;
      const done = CHECK_IDS.reduce((count, id) => count + (checks[id] === true ? 1 : 0), 0);
      const percent = Math.round((done / CHECK_TOTAL) * 100);
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const stamp = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
      const shape = shapeById(state.shape);
      const lines = [
        '# ' + drawCopy.title + ' · ' + (lang === 'en' ? 'Delivery report' : '验收报告'),
        '',
        '> ' + reportCopy.auditReportGenerated + ': ' + stamp,
        '',
        '## ' + reportCopy.auditReportSummary,
        '- ' + done + ' / ' + CHECK_TOTAL + ' · ' + percent + '%',
        '',
        '## ' + reportCopy.auditReportShape,
        '- ' + pick(shape.name, lang) + ' — ' + pick(shape.desc, lang),
      ];
      const goal = (state.brief || '').trim();
      if (goal) lines.push('', '## ' + reportCopy.auditReportProject, goal);
      for (const group of AUDIT) {
        const groupDone = group.items.reduce((count, item) => count + (checks[item.id] === true ? 1 : 0), 0);
        lines.push('', '## ' + pick(group.title, lang) + ' · ' + groupDone + '/' + group.items.length);
        for (const item of group.items) lines.push('- [' + (checks[item.id] === true ? 'x' : ' ') + '] ' + pick(item.title, lang));
      }
      lines.push('', '---', 'DSH Plugin Forge v' + FORGE_VERSION + ' · local-only delivery checklist');
      return lines.join('\n');
    }

    function reportFilename() {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      return 'dsh-plugin-delivery-report-' + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + '-' + pad(now.getHours()) + pad(now.getMinutes()) + '.md';
    }

    // ────────────────────────────────────────────────────────────────────────
    // 5. Icons and the hero emblem (inline SVG, no external assets)
    // ────────────────────────────────────────────────────────────────────────

    const ICONS = {
      spark: ['M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9L12 3Z', 'M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z'],
      target: ['M12 3v3M12 18v3M3 12h3M18 12h3', 'M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10Z', 'M12 10.5a1.5 1.5 0 1 0 0 3a1.5 1.5 0 0 0 0-3Z'],
      wrench: ['M14.7 6.3a4.2 4.2 0 0 0-5.5 5.2L4 16.7V20h3.3l5.2-5.2a4.2 4.2 0 0 0 5.2-5.5l-2.8 2.8-2.8-2.8 2.6-3Z'],
      layout: ['M4 5h16v14H4Z', 'M4 9h16M9 9v10'],
      layers: ['M12 3 3 8l9 5 9-5-9-5Z', 'm3 12 9 5 9-5', 'm3 16 9 5 9-5'],
      clock: ['M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18Z', 'M12 7v5l3.2 2'],
      monitor: ['M3.5 4.5h17v12h-17Z', 'M8.5 20h7M12 16.5V20'],
      copy: ['M9 9h10.5v11H9Z', 'M5.5 16V4H15v3.5'],
      check: ['m4.5 12.5 5 5L20 6.8'],
      download: ['M12 3v12M7.5 11 12 15.5 16.5 11', 'M4 20h16'],
      reset: ['M4.5 11a7.7 7.7 0 1 1 2.3 6', 'M4.5 5.5V11H10'],
      arrow: ['M5 12h14M13 6l6 6-6 6'],
      shield: ['M12 3 4.8 6v5.2c0 4.3 2.8 7.4 7.2 9.8 4.4-2.4 7.2-5.5 7.2-9.8V6L12 3Z', 'm8.8 12 2.2 2.2 4.2-4.4'],
      scan: ['M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4', 'M8.5 12h7M12 8.5v7'],
      palette: ['M12 3a9 9 0 1 0 0 18c1.3 0 2-.7 2-1.6 0-.8-.5-1.2-.5-2 0-.9.7-1.6 1.7-1.6H17a4 4 0 0 0 4-4.1C20.6 6.9 16.8 3 12 3Z', 'M7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01M17 11h.01'],
      code: ['m8.5 7-5 5 5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15'],
      rocket: ['M14 4c2.8-.2 5 .9 6 2 .9 1.2 1.5 3.2 1.2 6l-4.6 4.6-4-4L14 4Z', 'M9.5 9.5 6 11l-2 4 5-1M14.5 16.5 13 20l-4 1 1.4-5M15.8 8.2h.01', 'M6 17c-2 1.3-2.5 3-2 4 1 .4 2.7 0 4-2'],
      trash: ['M4 7h16M9.5 7V4h5v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5'],
      info: ['M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18Z', 'M12 11v5M12 7.8h.01'],
      alert: ['M12 3 2.8 19.5h18.4L12 3Z', 'M12 9v5M12 17h.01'],
      bolt: ['M13 2 4.5 13H11l-1 9 8.5-11H12l1-9Z'],
      book: ['M4 5.5C6.5 4.2 9 4.3 11.5 6v14C9 18.3 6.5 18.2 4 19.5v-14ZM20 5.5C17.5 4.2 15 4.3 12.5 6v14c2.5-1.7 5-1.8 7.5-.5v-14Z'],
      search: ['M10.8 4.5a6.3 6.3 0 1 0 0 12.6a6.3 6.3 0 0 0 0-12.6Z', 'm15.5 15.5 4.3 4.3'],
      star: ['m12 3.6 2.55 5.2 5.75.85-4.15 4.05.98 5.7L12 16.7l-5.13 2.7.98-5.7L3.7 9.65l5.75-.85L12 3.6Z'],
      x: ['M6 6l12 12M18 6 6 18'],
      file: ['M6 3h8l4 4v14H6Z', 'M14 3v4h4'],
      copy: ['M9 9h11v11H9Z', 'M5 15V4h11'],
      dot: ['M12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5Z'],
    };

    function Icon({ name, size = 18, strokeWidth = 1.8, filled = false }) {
      const paths = ICONS[name] || ICONS.spark;
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: filled ? 'currentColor' : 'none', stroke: 'currentColor',
        strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth, 'aria-hidden': 'true', focusable: 'false',
      }, paths.map((d, index) => h('path', { key: index, d })));
    }

    function Emblem() {
      return h('div', { className: 'pf-hero-art', 'aria-hidden': 'true' },
        h('svg', { className: 'pf-emblem', viewBox: '0 0 240 220', fill: 'none', focusable: 'false' },
          h('defs', null,
            h('linearGradient', { id: 'pfg-top', x1: '66', y1: '60', x2: '180', y2: '102', gradientUnits: 'userSpaceOnUse' }, h('stop', { stopColor: '#7CF2FF' }), h('stop', { offset: '1', stopColor: '#3C8CFF' })),
            h('linearGradient', { id: 'pfg-left', x1: '62', y1: '86', x2: '118', y2: '170', gradientUnits: 'userSpaceOnUse' }, h('stop', { stopColor: '#666BFF' }), h('stop', { offset: '1', stopColor: '#A86BFF' })),
            h('linearGradient', { id: 'pfg-right', x1: '178', y1: '86', x2: '120', y2: '172', gradientUnits: 'userSpaceOnUse' }, h('stop', { stopColor: '#FF6CB8' }), h('stop', { offset: '0.54', stopColor: '#9B6DFF' }), h('stop', { offset: '1', stopColor: '#5768FF' })),
            h('linearGradient', { id: 'pfg-edge', x1: '62', y1: '50', x2: '178', y2: '136', gradientUnits: 'userSpaceOnUse' }, h('stop', { stopColor: '#D5FAFF' }), h('stop', { offset: '0.5', stopColor: '#C9BDFF' }), h('stop', { offset: '1', stopColor: '#FFD3E9' })),
            h('linearGradient', { id: 'pfg-ring', x1: '18', y1: '80', x2: '222', y2: '130', gradientUnits: 'userSpaceOnUse' }, h('stop', { stopColor: '#4DE3FF' }), h('stop', { offset: '0.52', stopColor: '#9B84FF' }), h('stop', { offset: '1', stopColor: '#FF8FC8' })),
            h('linearGradient', { id: 'pfg-star', x1: '186', y1: '30', x2: '218', y2: '66', gradientUnits: 'userSpaceOnUse' }, h('stop', { stopColor: '#FFF0A6' }), h('stop', { offset: '1', stopColor: '#FF9D4D' })),
            h('radialGradient', { id: 'pfg-glow', cx: '0', cy: '0', r: '1', gradientUnits: 'userSpaceOnUse', gradientTransform: 'translate(120 108) rotate(90) scale(98)' }, h('stop', { stopColor: '#735CFF', stopOpacity: '0.42' }), h('stop', { offset: '1', stopColor: '#735CFF', stopOpacity: '0' })),
          ),
          h('circle', { cx: '120', cy: '110', r: '98', fill: 'url(#pfg-glow)', opacity: '0.9' }),
          h('g', { className: 'pf-orbit pf-orbit-back' },
            h('g', { transform: 'rotate(-28 120 110)' },
              h('ellipse', { cx: '120', cy: '110', rx: '104', ry: '39', stroke: 'url(#pfg-ring)', strokeWidth: '1.35', opacity: '0.72' }),
              h('circle', { cx: '16', cy: '110', r: '4.2', fill: '#FFD166', stroke: '#FFF4CE', strokeWidth: '1' }),
              h('circle', { cx: '224', cy: '110', r: '3', fill: '#65EBFF' }),
            ),
          ),
          h('g', { className: 'pf-orbit pf-orbit-mid' },
            h('g', { transform: 'rotate(35 120 110)' },
              h('ellipse', { cx: '120', cy: '110', rx: '88', ry: '31', stroke: 'url(#pfg-ring)', strokeWidth: '1', strokeDasharray: '2 8', strokeLinecap: 'round', opacity: '0.62' }),
              h('circle', { cx: '32', cy: '110', r: '3.4', fill: '#FF89C4', stroke: '#FFE0F0', strokeWidth: '0.7' }),
              h('circle', { cx: '208', cy: '110', r: '2.6', fill: '#8DF2D4' }),
            ),
          ),
          h('g', { className: 'pf-core' },
            h('path', { d: 'M120 44 178 78 120 112 62 78Z', fill: 'url(#pfg-top)' }),
            h('path', { d: 'M62 86 118 118 118 172 62 140Z', fill: 'url(#pfg-left)' }),
            h('path', { d: 'M178 86 122 118 122 172 178 140Z', fill: 'url(#pfg-right)' }),
            h('path', { d: 'M120 112V170', stroke: '#1D1554', strokeOpacity: '0.38', strokeWidth: '1.5', strokeLinecap: 'round' }),
            h('path', { d: 'M120 45 177 78.5 120 112 63 78.5 120 45Z', stroke: 'url(#pfg-edge)', strokeOpacity: '0.85', strokeWidth: '1.25', strokeLinejoin: 'round' }),
            h('path', { d: 'M63 86.5 117.5 118V170', stroke: '#E1E5FF', strokeOpacity: '0.28', strokeWidth: '1.1', strokeLinejoin: 'round' }),
            h('path', { d: 'M145 137 150 150 163 155 150 160 145 173 140 160 127 155 140 150Z', fill: '#FFDFF1', fillOpacity: '0.18' }),
            h('path', { d: 'M119 65.5 121.3 72.7 128.5 75 121.3 77.3 119 84.5 116.7 77.3 109.5 75 116.7 72.7Z', fill: '#F2FDFF', opacity: '0.94' }),
            h('path', { d: 'M92 100 98 103 96 117 90 114Z', fill: '#E4F7FF', opacity: '0.22' }),
            h('path', { d: 'M149 101 156 97.5 160 101 153 105Z', fill: '#FFE5F3', opacity: '0.18' }),
          ),
          h('g', { className: 'pf-spark-main' },
            h('path', { d: 'M199 33 203 45 215 49 203 53 199 65 195 53 183 49 195 45Z', fill: 'url(#pfg-star)', stroke: '#9A4C12', strokeOpacity: '0.22', strokeWidth: '0.7', strokeLinejoin: 'round' }),
            h('circle', { cx: '221', cy: '67', r: '2.1', fill: '#FFD37D', opacity: '0.92' }),
            h('circle', { cx: '173', cy: '24', r: '1.4', fill: '#E9D5FF', opacity: '0.7' }),
          ),
        ),
      );
    }

    // ────────────────────────────────────────────────────────────────────────
    // 6. Composer view
    // ────────────────────────────────────────────────────────────────────────

    function lineClass(line) {
      if (line.startsWith('# ')) return 'pf-line pf-line-h1';
      if (line.startsWith('## ')) return 'pf-line pf-line-h2';
      if (line.startsWith('> ')) return 'pf-line pf-line-quote';
      if (line.startsWith('- [ ] ')) return 'pf-line pf-line-check';
      if (line.startsWith('- ')) return 'pf-line pf-line-li';
      return 'pf-line';
    }

    function Composer({ t, lang, state, update, resetComposer, notice, setNotice }) {
      const { score, level } = readinessOf(state);
      const prompt = useMemo(() => buildBrief(state, lang), [state, lang]);
      const clipRef = useRef(null);
      const focusGoal = () => {
        const input = document.getElementById('pf-brief');
        if (input && typeof input.focus === 'function') input.focus();
      };
      const copy = async () => {
        let ok = false;
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(prompt);
            ok = true;
          }
        } catch (error) {
          ok = false;
        }
        if (!ok) {
          try {
            const area = clipRef.current;
            if (area) {
              area.focus();
              area.select();
              ok = document.execCommand('copy');
              area.blur();
            }
          } catch (error) {
            ok = false;
          }
        }
        setNotice(ok ? 'copied' : 'copyFailed');
      };
      const download = () => {
        try {
          const blob = new Blob([prompt], { type: 'text/markdown;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.download = exportFilename();
          anchor.style.display = 'none';
          anchor.click();
          window.setTimeout(() => URL.revokeObjectURL(url), 1500);
          setNotice('downloaded');
        } catch (error) {
          setNotice('downloadFailed');
        }
      };
      const loadExample = (example) => {
        update({ brief: pick(example.brief, lang), shape: example.shape, cua: example.cua, constraints: pick(example.constraints, lang) });
        setNotice('example');
        window.setTimeout(focusGoal, 0);
      };
      const resizeMeter = { width: score + '%' };
      return h('div', { className: 'pf-panel pf-editor', role: 'tabpanel', id: 'pf-panel-compose', 'aria-labelledby': 'pf-tab-compose' },
        h('section', { className: 'pf-card pf-form', 'aria-labelledby': 'pf-editor-title' },
          h('p', { className: 'pf-eyebrow' }, t('editorEyebrow')),
          h('h3', { className: 'pf-h3', id: 'pf-editor-title' }, t('editorTitle')),
          h('p', { className: 'pf-lead' }, t('editorLead')),

          h('div', { className: 'pf-field' },
            h('div', { className: 'pf-label-row' },
              h('label', { className: 'pf-label', htmlFor: 'pf-brief' }, h('span', { className: 'pf-step-dot', 'aria-hidden': 'true' }, '01'), t('goalLabel')),
              h('span', { className: 'pf-count', 'aria-hidden': 'true' }, (state.brief || '').trim().length + ' / 60+'),
            ),
            h('span', { className: 'pf-hint', id: 'pf-brief-hint' }, t('goalHint')),
            h('textarea', {
              id: 'pf-brief', className: 'pf-textarea', rows: 4, maxLength: 1800,
              value: state.brief, placeholder: t('goalPlaceholder'), 'aria-describedby': 'pf-brief-hint',
              onChange: (event) => update({ brief: event.target.value }),
            }),
            h('p', { className: 'pf-examples-label' }, t('examplesLabel')),
            h('div', { className: 'pf-examples' }, EXAMPLES.map((example) => h('button', {
              key: example.id, type: 'button', className: 'pf-example pf-tone-' + example.tone,
              onClick: () => loadExample(example), title: pick(example.brief, lang),
            }, h(Icon, { name: example.icon, size: 13 }), h('span', null, pick(example.label, lang))))),
          ),

          h('div', { className: 'pf-field' },
            h('div', { className: 'pf-label-row' },
              h('span', { className: 'pf-label', id: 'pf-shape-label' }, h('span', { className: 'pf-step-dot', 'aria-hidden': 'true' }, '02'), t('shapeLabel')),
              h('span', { className: 'pf-count pf-count-soft' }, t('shapeHint')),
            ),
            h('div', { className: 'pf-shapes', role: 'radiogroup', 'aria-labelledby': 'pf-shape-label' }, SHAPES.map((shape) => {
              const selected = state.shape === shape.id;
              return h('button', {
                key: shape.id, type: 'button', role: 'radio', 'aria-checked': selected,
                className: 'pf-shape pf-tone-' + shape.tone, onClick: () => update({ shape: shape.id }),
              },
                h('span', { className: 'pf-shape-icon' }, h(Icon, { name: shape.icon, size: 18 })),
                h('span', { className: 'pf-shape-text' },
                  h('span', { className: 'pf-shape-name' }, pick(shape.name, lang)),
                  h('span', { className: 'pf-shape-desc' }, pick(shape.desc, lang)),
                ),
                selected ? h('span', { className: 'pf-shape-check' }, h(Icon, { name: 'check', size: 10, strokeWidth: 2.6 })) : null,
              );
            })),
          ),

          h('div', { className: 'pf-field' },
            h('div', { className: 'pf-label-row' },
              h('label', { className: 'pf-label', htmlFor: 'pf-constraints' }, h('span', { className: 'pf-step-dot', 'aria-hidden': 'true' }, '03'), t('constraintsLabel')),
              h('span', { className: 'pf-badge-soft' }, t('constraintsOptional')),
            ),
            h('textarea', {
              id: 'pf-constraints', className: 'pf-textarea pf-textarea-small', rows: 3, maxLength: 1200,
              value: state.constraints, placeholder: t('constraintsPlaceholder'), onChange: (event) => update({ constraints: event.target.value }),
            }),
            h('div', { className: 'pf-shelf' },
              h('span', { className: 'pf-shelf-label' }, t('constraintShelfLabel')),
              h('div', { className: 'pf-shelf-chips' }, CONSTRAINT_CHIPS.map((chip) => {
                const on = isConstraintChipOn(state.constraints, chip);
                return h('button', {
                  key: chip.id, type: 'button', className: 'pf-shelf-chip pf-tone-' + chip.tone, 'aria-pressed': on,
                  onClick: () => update({ constraints: toggleConstraintChip(state.constraints, chip, lang) }),
                },
                  h(Icon, { name: on ? 'check' : chip.icon, size: 12, strokeWidth: 2 }),
                  h('span', null, pick(chip.label, lang)),
                );
              })),
            ),
          ),

          h('div', { className: 'pf-switch-card' },
            h('div', { className: 'pf-switch-copy' },
              h('span', { className: 'pf-switch-icon' }, h(Icon, { name: 'monitor', size: 17 })),
              h('div', null,
                h('span', { className: 'pf-switch-title', id: 'pf-cua-label' }, t('cuaTitle')),
                h('span', { className: 'pf-switch-desc' }, t('cuaDesc')),
              ),
            ),
            h('button', {
              type: 'button', role: 'switch', className: 'pf-switch', 'aria-checked': state.cua,
              'aria-labelledby': 'pf-cua-label', onClick: () => update({ cua: !state.cua }),
            }),
          ),
        ),

        h('aside', { className: 'pf-card pf-preview', 'aria-labelledby': 'pf-preview-title' },
          h('div', { className: 'pf-preview-head' },
            h('div', null,
              h('p', { className: 'pf-eyebrow' }, t('previewKicker')),
              h('h3', { className: 'pf-preview-title', id: 'pf-preview-title' }, t('previewTitle')),
            ),
            h('span', { className: 'pf-savepill', 'data-ok': state.storageOk !== false },
              h(Icon, { name: state.storageOk === false ? 'alert' : 'shield', size: 11 }),
              t(state.storageOk === false ? 'notSavedLabel' : 'savedLabel'),
            ),
          ),
          h('div', { className: 'pf-readiness' },
            h('span', { className: 'pf-ready-label' }, t('readyLabel')),
            h('span', { className: 'pf-ready-value' }, h('strong', null, score + '%'), ' · ', t('ready' + level)),
          ),
          h('div', { className: 'pf-meter', role: 'progressbar', 'aria-label': t('readyLabel'), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': score },
            h('span', { className: 'pf-meter-fill', style: resizeMeter }),
          ),
          h('div', { className: 'pf-prompt', tabIndex: 0, role: 'region', 'aria-label': t('previewAria') },
            prompt.split('\n').map((line, index) => h('div', { key: index, className: lineClass(line) }, line || ' ')),
          ),
          h('div', { className: 'pf-actions' },
            h('button', { type: 'button', className: 'pf-btn-primary', onClick: copy },
              h(Icon, { name: notice === 'copied' ? 'check' : 'copy', size: 15, strokeWidth: 2 }),
              notice === 'copied' ? t('copiedLabel') : t('copyLabel'),
            ),
            h('button', { type: 'button', className: 'pf-btn-ghost', onClick: download, title: t('downloadLabel') },
              h(Icon, { name: 'download', size: 14, strokeWidth: 1.9 }), t('downloadLabel'),
            ),
            h('button', { type: 'button', className: 'pf-btn-quiet', onClick: () => { resetComposer(); setNotice('reset'); } },
              h(Icon, { name: 'reset', size: 13, strokeWidth: 1.9 }), t('resetLabel'),
            ),
          ),
          h('span', { className: 'pf-copy-hint' }, t('copyHint')),
          notice ? h('div', { className: 'pf-notice', role: 'status', 'aria-live': 'polite', 'data-tone': notice === 'copyFailed' || notice === 'downloadFailed' ? 'warn' : 'info' },
            h(Icon, { name: notice === 'copyFailed' || notice === 'downloadFailed' ? 'alert' : 'spark', size: 13 }),
            h('span', null, t('notice' + notice.charAt(0).toUpperCase() + notice.slice(1))),
          ) : null,
          h('textarea', { ref: clipRef, className: 'pf-clip', readOnly: true, tabIndex: -1, 'aria-hidden': 'true', value: prompt }),
        ),
      );
    }

    // ────────────────────────────────────────────────────────────────────────
    // 7. Blueprint view
    // ────────────────────────────────────────────────────────────────────────

    function Blueprints({ t, lang, useBlueprint, favorites, onToggleFavorite }) {
      const [query, setQuery] = React.useState('');
      const [shapeFilter, setShapeFilter] = React.useState('all');
      const [favOnly, setFavOnly] = React.useState(false);
      const saved = favorites || {};
      const needle = query.trim().toLowerCase();

      const filtered = BLUEPRINTS
        .map((blueprint, index) => ({ blueprint, index }))
        .filter(({ blueprint }) => {
          if (favOnly && saved[blueprint.id] !== true) return false;
          if (shapeFilter !== 'all' && blueprint.shape !== shapeFilter) return false;
          if (!needle) return true;
          // Search the whole blueprint, not just its card: a user who remembers
          // a phrase from the brief, a boundary or an implementation step
          // should still find the route. Both languages are indexed so a note
          // stays findable after switching the interface language.
          const haystack = [
            blueprint.id, blueprint.tag, blueprint.shape, ...blueprint.files,
            ...['zh', 'en'].flatMap((locale) => [
              pick(blueprint.title, locale), pick(blueprint.lead, locale),
              pick(blueprint.complexity, locale), pick(blueprint.question, locale),
              pick(blueprint.brief, locale), pick(blueprint.constraints, locale),
              ...(blueprint.steps[locale] || []),
            ]),
          ].join(' ').toLowerCase();
          return haystack.includes(needle);
        });
      const shape = (id) => SHAPES.find((item) => item.id === id) || SHAPES[0];
      const hasFilter = Boolean(needle) || shapeFilter !== 'all' || favOnly;
      const clearFilters = () => { setQuery(''); setShapeFilter('all'); setFavOnly(false); };
      const savedCount = BLUEPRINTS.filter((blueprint) => saved[blueprint.id] === true).length;

      return h('div', { className: 'pf-panel', role: 'tabpanel', id: 'pf-panel-blueprints', 'aria-labelledby': 'pf-tab-blueprints' },
        h('header', { className: 'pf-library-head' },
          h('div', null,
            h('p', { className: 'pf-eyebrow' }, t('blueprintEyebrow')),
            h('h3', { className: 'pf-h3' }, t('blueprintTitle')),
            h('p', { className: 'pf-lead' }, t('blueprintLead') + ' · ' + savedCount + ' ★'),
          ),
          h('span', { className: 'pf-library-mark', 'aria-hidden': 'true' }, h(Icon, { name: 'book', size: 20 }), h('span', null, '04 ROUTES')),
        ),
        h('div', { className: 'pf-library-tools' },
          h('label', { className: 'pf-search', htmlFor: 'pf-bp-search' },
            h(Icon, { name: 'search', size: 16 }),
            h('span', { className: 'pf-sr-only' }, t('blueprintSearchLabel')),
            h('input', {
              id: 'pf-bp-search', type: 'search', value: query, maxLength: 80, placeholder: t('blueprintSearchPlaceholder'),
              autoComplete: 'off', spellCheck: false, onChange: (event) => setQuery(event.target.value),
            }),
            query ? h('button', { type: 'button', className: 'pf-search-clear', 'aria-label': t('blueprintClear'), onClick: () => setQuery('') }, h(Icon, { name: 'x', size: 14 })) : null,
          ),
          h('button', {
            type: 'button', className: 'pf-fav-toggle', 'aria-pressed': favOnly,
            onClick: () => setFavOnly(!favOnly),
          }, h(Icon, { name: 'star', size: 15, filled: favOnly }), h('span', null, t('blueprintFavOnly')), h('span', { className: 'pf-count' }, savedCount)),
        ),
        h('div', { className: 'pf-shape-filters', role: 'group', 'aria-label': t('blueprintFilterLabel') },
          h('button', { type: 'button', className: 'pf-shape-filter', 'aria-pressed': shapeFilter === 'all', onClick: () => setShapeFilter('all') }, t('blueprintAll')),
          SHAPES.map((item) => h('button', {
            key: item.id, type: 'button', className: 'pf-shape-filter pf-tone-' + item.tone, 'aria-pressed': shapeFilter === item.id,
            onClick: () => setShapeFilter(item.id),
          }, h(Icon, { name: item.icon, size: 14 }), pick(item.name, lang))),
        ),
        h('div', { className: 'pf-library-meta' },
          h('span', { 'aria-live': 'polite' }, filtered.length + ' / 04 · ' + t('blueprintResults')),
          hasFilter ? h('button', { type: 'button', className: 'pf-link', onClick: clearFilters }, t('blueprintClear')) : null,
        ),
        filtered.length === 0 ? h('div', { className: 'pf-bp-empty' },
          h('span', { className: 'pf-bp-empty-icon' }, h(Icon, { name: 'search', size: 28 })),
          h('h4', null, t('blueprintEmptyTitle')),
          h('p', null, t('blueprintEmptyDesc')),
          h('button', { type: 'button', className: 'pf-btn pf-btn-quiet', onClick: clearFilters }, h(Icon, { name: 'reset', size: 15 }), t('blueprintClear')),
        ) : h('div', { className: 'pf-blueprints' }, filtered.map(({ blueprint, index }) => {
          const isSaved = saved[blueprint.id] === true;
          const shapeInfo = shape(blueprint.shape);
          return h('article', {
          key: blueprint.id, className: 'pf-card pf-blueprint pf-tone-' + blueprint.tone, 'aria-labelledby': 'pf-bp-' + blueprint.id,
        },
          h('div', { className: 'pf-bp-top' },
            h('span', { className: 'pf-bp-icon' }, h(Icon, { name: blueprint.icon, size: 22 })),
            h('div', { className: 'pf-bp-tools' },
              h('span', { className: 'pf-bp-shape' }, h(Icon, { name: shapeInfo.icon, size: 12 }), pick(shapeInfo.name, lang)),
              h('span', { className: 'pf-bp-tag' }, blueprint.tag),
              h('button', {
                type: 'button', className: 'pf-bp-fav', 'aria-pressed': isSaved,
                'aria-label': t(isSaved ? 'blueprintFavRemove' : 'blueprintFavAdd'),
                title: t(isSaved ? 'blueprintFavRemove' : 'blueprintFavAdd'),
                onClick: () => onToggleFavorite(blueprint.id),
              }, h(Icon, { name: 'star', size: 16, filled: isSaved })),
            ),
          ),
          h('h4', { className: 'pf-bp-title', id: 'pf-bp-' + blueprint.id }, pick(blueprint.title, lang)),
          h('p', { className: 'pf-bp-lead' }, pick(blueprint.lead, lang)),
          h('div', { className: 'pf-bp-meta' },
            h('span', { className: 'pf-chip' }, t('blueprintComplexity') + ' · ' + pick(blueprint.complexity, lang)),
            h('span', { className: 'pf-chip pf-chip-index' }, '0' + (index + 1) + ' / 04'),
          ),
          h('p', { className: 'pf-bp-sublabel' }, t('blueprintSteps')),
          h('ol', { className: 'pf-bp-steps' }, pick(blueprint.steps, lang).map((step, stepIndex) => h('li', { key: stepIndex, className: 'pf-bp-step' },
            h('span', { className: 'pf-step-num', 'aria-hidden': 'true' }, stepIndex + 1),
            h('span', null, step),
          ))),
          h('div', { className: 'pf-bp-question' },
            h('span', null, t('blueprintQuestion')),
            pick(blueprint.question, lang),
          ),
          h('p', { className: 'pf-bp-sublabel' }, t('blueprintFiles')),
          h('div', { className: 'pf-bp-files' }, blueprint.files.map((file) => h('code', { key: file, className: 'pf-file' }, file))),
          h('button', { type: 'button', className: 'pf-bp-use', onClick: () => useBlueprint(blueprint) },
            h('span', null, t('blueprintUse')),
            h(Icon, { name: 'arrow', size: 16, strokeWidth: 2 }),
          ),
          );
        })),
      );
    }

    // ────────────────────────────────────────────────────────────────────────
    // 8. Delivery checklist view
    // ────────────────────────────────────────────────────────────────────────

    function Checklist({ t, lang, state, toggleCheck, resetChecks, onToggleGroup, notify, notice }) {
      const checks = state.checks || EMPTY_CHECKS;
      const done = CHECK_IDS.reduce((count, id) => count + (checks[id] === true ? 1 : 0), 0);
      const percent = Math.round((done / CHECK_TOTAL) * 100);
      const statusLevel = done === 0 ? 0 : done < 5 ? 1 : done < CHECK_TOTAL - 2 ? 2 : done < CHECK_TOTAL ? 3 : 4;
      const [resetArmed, setResetArmed] = React.useState(false);
      React.useEffect(() => {
        if (!resetArmed) return undefined;
        const timer = window.setTimeout(() => setResetArmed(false), 4500);
        return () => window.clearTimeout(timer);
      }, [resetArmed]);
      const handleReset = () => {
        if (done === 0) return;
        if (!resetArmed) {
          setResetArmed(true);
          notify('auditResetArmedNotice');
          return;
        }
        setResetArmed(false);
        resetChecks();
        notify('auditResetDone');
      };
      const handleCopy = async () => {
        const ok = await copyText(buildAuditReport(state, lang));
        notify(ok ? 'noticeReportCopied' : 'noticeReportFailed');
      };
      const handleExport = () => {
        const ok = downloadText(buildAuditReport(state, lang), reportFilename());
        notify(ok ? 'noticeReportExported' : 'noticeReportFailed');
      };
      return h('div', { className: 'pf-panel pf-audit', role: 'tabpanel', id: 'pf-panel-audit', 'aria-labelledby': 'pf-tab-audit' },
        h('aside', { className: 'pf-card pf-audit-aside' },
          h('p', { className: 'pf-eyebrow' }, t('auditEyebrow')),
          h('h3', { className: 'pf-h3' }, t('auditTitle')),
          h('p', { className: 'pf-lead' }, t('auditLead')),
          h('div', { className: 'pf-ring-wrap' },
            h('div', {
              className: 'pf-ring', role: 'progressbar', 'aria-label': t('readyLabel'), 'aria-valuemin': 0, 'aria-valuemax': CHECK_TOTAL, 'aria-valuenow': done,
              style: { '--pf-deg': (done / CHECK_TOTAL) * 360 + 'deg' },
            },
              h('div', { className: 'pf-ring-inner' },
                h('span', { className: 'pf-ring-num' }, String(done).padStart(2, '0')),
                h('span', { className: 'pf-ring-total' }, '/ ' + CHECK_TOTAL),
              ),
            ),
            h('div', { className: 'pf-audit-caption' },
              h('span', { className: 'pf-audit-progress' }, done + ' / ' + CHECK_TOTAL + ' ' + t('auditUnitDone')),
              h('span', { className: 'pf-audit-percent' }, percent + '%'),
            ),
          ),
          h('div', { className: 'pf-audit-state', 'data-level': statusLevel },
            h('span', { className: 'pf-status-orb', 'aria-hidden': 'true' }, h(Icon, { name: statusLevel === 4 ? 'check' : 'bolt', size: 15, strokeWidth: 2 })),
            h('div', null,
              h('strong', { className: 'pf-status-title' }, t('auditStatusTitle' + statusLevel)),
              h('p', { className: 'pf-status-desc' }, t('auditStatus' + statusLevel)),
            ),
          ),
          h('div', { className: 'pf-audit-actions' },
            h('span', { className: 'pf-savepill', 'data-ok': state.storageOk !== false },
              h(Icon, { name: state.storageOk === false ? 'alert' : 'shield', size: 11 }),
              t(state.storageOk === false ? 'notSavedLabel' : 'auditSaved'),
            ),
            h('button', { type: 'button', className: 'pf-btn-quiet pf-btn-quiet-danger', 'data-armed': resetArmed, onClick: handleReset, disabled: done === 0 },
              h(Icon, { name: resetArmed ? 'alert' : 'trash', size: 13, strokeWidth: 1.8 }), t(resetArmed ? 'auditResetConfirm' : 'auditReset'),
            ),
          ),
          h('div', { className: 'pf-report-block' },
            h('div', { className: 'pf-report-head' },
              h('span', { className: 'pf-report-icon' }, h(Icon, { name: 'file', size: 17 })),
              h('div', null,
                h('strong', null, t('auditReport')),
                h('span', null, done + ' / ' + CHECK_TOTAL + ' · ' + percent + '%'),
              ),
            ),
            h('div', { className: 'pf-report-actions' },
              h('button', { type: 'button', className: 'pf-btn pf-btn-primary pf-report-main', onClick: handleExport },
                h(Icon, { name: 'download', size: 15, strokeWidth: 2 }), t('auditReport'),
              ),
              h('button', { type: 'button', className: 'pf-btn pf-btn-quiet pf-report-copy', onClick: handleCopy },
                h(Icon, { name: 'copy', size: 15 }), t('auditCopy'),
              ),
            ),
          ),
          notice ? h('div', {
            className: 'pf-notice pf-audit-notice', role: 'status', 'aria-live': 'polite',
            'data-tone': notice === 'noticeReportFailed' ? 'warn' : 'info',
          }, h(Icon, { name: notice === 'noticeReportFailed' ? 'alert' : 'spark', size: 13 }), h('span', null, t(notice))) : null,
        ),
        h('div', { className: 'pf-checklist' }, AUDIT.map((group) => {
          const groupDone = group.items.reduce((count, item) => count + (checks[item.id] === true ? 1 : 0), 0);
          const groupIds = group.items.map((item) => item.id);
          const groupPercent = Math.round((groupDone / group.items.length) * 100);
          const complete = groupDone === group.items.length;
          return h('section', {
            key: group.id, className: 'pf-card pf-group pf-tone-' + group.tone, 'data-complete': complete, 'aria-labelledby': 'pf-group-' + group.id,
          },
            h('div', { className: 'pf-group-head' },
              h('span', { className: 'pf-group-icon' }, h(Icon, { name: group.icon, size: 18 })),
              h('div', { className: 'pf-group-titlewrap' },
                h('h4', { className: 'pf-group-title', id: 'pf-group-' + group.id }, pick(group.title, lang)),
                h('p', { className: 'pf-group-desc' }, pick(group.desc, lang)),
              ),
              h('div', { className: 'pf-group-side' },
                h('span', { className: 'pf-group-count', 'aria-label': groupDone + ' / ' + group.items.length + ' ' + t('auditGroupDone') }, groupDone + '/' + group.items.length),
                h('div', { className: 'pf-group-actions' },
                  h('button', {
                    type: 'button', className: 'pf-mini-action', disabled: complete, onClick: () => onToggleGroup(groupIds, true),
                  }, h(Icon, { name: 'check', size: 12, strokeWidth: 2.2 }), t('auditGroupAll')),
                  h('button', {
                    type: 'button', className: 'pf-mini-action', disabled: groupDone === 0, onClick: () => onToggleGroup(groupIds, false),
                  }, h(Icon, { name: 'x', size: 12, strokeWidth: 2 }), t('auditGroupClear')),
                ),
              ),
            ),
            h('div', { className: 'pf-group-progress', 'aria-hidden': 'true' }, h('span', { style: { width: groupPercent + '%' } })),
            h('div', { className: 'pf-check-list' }, group.items.map((item) => {
              const checked = checks[item.id] === true;
              return h('button', {
                key: item.id, type: 'button', role: 'checkbox', 'aria-checked': checked, className: 'pf-check',
                onClick: () => toggleCheck(item.id),
              },
                h('span', { className: 'pf-checkbox', 'aria-hidden': 'true' }, checked ? h(Icon, { name: 'check', size: 12, strokeWidth: 2.8 }) : null),
                h('span', { className: 'pf-check-copy' },
                  h('span', { className: 'pf-check-title' }, pick(item.title, lang)),
                  h('span', { className: 'pf-check-hint' }, pick(item.hint, lang)),
                ),
              );
            })),
          );
        })),
      );
    }

    // ────────────────────────────────────────────────────────────────────────
    // 9. Field notes: editable, shared Markdown handbook
    // ────────────────────────────────────────────────────────────────────────

    const JOURNAL_COPY = {
      zh: {
        eyebrow: 'FIELD NOTES · 经验手册',
        title: '把踩过的坑，写成下一次的捷径。',
        lead: '一份真正属于你的插件开发手册。你可以直接编辑 Markdown，也可以让 AI 在验证后追加一条可复用的经验；下次开工，先读它，再动手。',
        stamp: 'LOCAL MARKDOWN · SHARED WITH AGENT',
        loading: '正在打开本机经验手册…',
        loadFailed: '暂时读不到经验手册。请确认插件已启用，然后重试。',
        retry: '重新加载',
        copyPath: '复制文件路径',
        copiedPath: '文件路径已复制到剪贴板。',
        copyFailed: '复制失败，请手动选中文件路径。',
        statLessons: '条经验',
        statSize: 'Markdown 大小',
        saved: '已与磁盘同步',
        unsaved: '有未保存修改',
        saving: '正在写入磁盘…',
        viewAria: '经验手册视图',
        edit: '编辑',
        preview: '预览',
        refresh: '刷新',
        discard: '放弃修改',
        save: '保存到磁盘',
        saveHint: 'Ctrl / ⌘ + S',
        editorAria: '经验手册 Markdown 编辑器',
        editorMeta: 'Markdown · UTF-8 · 写入本机文件',
        previewAria: '经验手册渲染预览',
        previewEmpty: '还没有可预览的内容。切回「编辑」写下第一条经验吧。',
        noticeSaved: '经验手册已保存到本机文件。',
        noticeNoChange: '内容与磁盘版本一致，无需重复保存。',
        noticeDiscarded: '已放弃未保存修改，恢复为磁盘上的版本。',
        noticeRefreshed: '已从磁盘重新读取经验手册。',
        noticeRefreshDirty: '当前有未保存修改。请先保存，或点击「放弃修改」，再刷新。',
        noticeSynced: '发现另一处更新，已同步磁盘上的最新版本。',
        noticeRecorded: '已追加到经验手册，并保存上一版快照。',
        noticeRestored: '已恢复所选历史版本，原版本也已保留为快照。',
        errorNetwork: '连接不到本机插件服务。请确认 DSH 正在运行、插件已启用。',
        errorEmpty: '经验手册不能为空。至少保留一个标题和一条经验。',
        errorTooLarge: '手册超过 220 KiB 上限，请归档旧内容或精简后再保存。',
        errorSave: '保存失败，请稍后重试。你的编辑仍留在输入框中。',
        errorRecordTitle: '请先写一个清晰的标题。',
        errorRecordLesson: '请把可复用的经验写清楚，至少 4 个字符。',
        errorRecord: '这条经验没有写入成功，请检查内容后重试。',
        conflictTitle: '磁盘上的手册已经变化',
        conflictDesc: '另一个标签页、编辑器或 AI 刚写入了新内容。为避免覆盖，本次保存已暂停。你可以载入磁盘版本，或保留当前草稿并明确覆盖。',
        conflictLoad: '载入磁盘版本',
        conflictForce: '用我的草稿覆盖',
        noticeConflictLoaded: '已载入磁盘上的最新版，可以继续编辑。',
        dirtyRefresh: '先保存修改，再刷新。',
        recordTitle: '快速沉淀一条',
        recordLead: '让 AI 也查得到的经验。只写结论、做法和证据，不贴密钥或整段日志。',
        recordGuard: '请先保存或放弃当前编辑，再追加新经验。',
        titleLabel: '结论式标题',
        titlePlaceholder: '例如：Client 样式必须限定在自有根节点',
        contextLabel: '场景（可选）',
        contextPlaceholder: '在什么版本、哪个组件、遇到什么现象？',
        lessonLabel: '可复用的经验',
        lessonPlaceholder: '写清做法、原因和边界条件，让别人能直接照着做。',
        evidenceLabel: '验证证据（可选）',
        evidencePlaceholder: '真实命令、测试名、截图或实机观察到的行为…',
        tagsLabel: '标签（可选）',
        tagsPlaceholder: '用逗号分隔，如 CUA, Host API, 发布',
        recordAction: '追加经验',
        recording: '正在写入…',
        privacy: '手册只保存在这台电脑上。请勿写入令牌、Cookie 或私人数据。',
        historyTitle: '版本回退',
        historyLead: '每次真实修改前，都会自动留存上一版。最多保留最近 8 个快照。',
        historyEmpty: '还没有历史快照。第一次保存或追加后，这里会出现上一版。',
        historySelect: '选择要恢复的版本',
        restore: '恢复这个版本',
        confirmRestore: '再次点击，确认恢复',
        historyDirty: '先保存或放弃当前编辑，再恢复历史版本。',
        snapshot: '快照',
      },
      en: {
        eyebrow: 'FIELD NOTES · LESSON HANDBOOK',
        title: 'Turn hard-won lessons into the next shortcut.',
        lead: 'A practical handbook that belongs to you. Edit Markdown directly, or let the AI append a reusable lesson after it verifies a fix. Next time, read first — then build.',
        stamp: 'LOCAL MARKDOWN · SHARED WITH AGENT',
        loading: 'Opening your local handbook…',
        loadFailed: 'The handbook is not reachable right now. Make sure the plugin is enabled, then try again.',
        retry: 'Load again',
        copyPath: 'Copy file path',
        copiedPath: 'File path copied to the clipboard.',
        copyFailed: 'Copy failed. Select the file path and copy it manually.',
        statLessons: 'lessons',
        statSize: 'Markdown size',
        saved: 'Synced with disk',
        unsaved: 'Unsaved changes',
        saving: 'Writing to disk…',
        viewAria: 'Field notes view',
        edit: 'Edit',
        preview: 'Preview',
        refresh: 'Refresh',
        discard: 'Discard changes',
        save: 'Save to disk',
        saveHint: 'Ctrl / ⌘ + S',
        editorAria: 'Field notes Markdown editor',
        editorMeta: 'Markdown · UTF-8 · saved to a local file',
        previewAria: 'Rendered field notes preview',
        previewEmpty: 'Nothing to preview yet. Switch to Edit and write your first lesson.',
        noticeSaved: 'Field notes saved to the local Markdown file.',
        noticeNoChange: 'Already identical to the disk version — no need to save again.',
        noticeDiscarded: 'Unsaved edits discarded. Restored the version from disk.',
        noticeRefreshed: 'Reloaded field notes from disk.',
        noticeRefreshDirty: 'You have unsaved edits. Save or discard them before refreshing.',
        noticeSynced: 'A newer version was found elsewhere and loaded from disk.',
        noticeRecorded: 'Lesson appended and the previous version kept as a snapshot.',
        noticeRestored: 'Selected version restored; the version it replaced is kept as a snapshot too.',
        errorNetwork: 'Cannot reach the local plugin service. Check that DSH is running and the plugin is enabled.',
        errorEmpty: 'The handbook cannot be empty. Keep at least a heading and one lesson.',
        errorTooLarge: 'The handbook exceeds the 220 KiB limit. Archive old notes or shorten it first.',
        errorSave: 'The save did not complete. Your edits are still in the editor — try again.',
        errorRecordTitle: 'Add a clear, conclusion-style title first.',
        errorRecordLesson: 'Describe the reusable lesson in at least 4 characters.',
        errorRecord: 'The lesson was not saved. Check the fields and try again.',
        conflictTitle: 'The handbook on disk has changed',
        conflictDesc: 'Another tab, editor, or AI just wrote new content. To avoid silent data loss, this save is paused. Load the disk version, or keep your draft and overwrite explicitly.',
        conflictLoad: 'Load disk version',
        conflictForce: 'Overwrite with my draft',
        noticeConflictLoaded: 'The latest disk version is loaded and ready to edit.',
        dirtyRefresh: 'Save your edits before refreshing.',
        recordTitle: 'Capture a lesson',
        recordLead: 'Write something the AI can find later. State the takeaway, the practice, and the evidence — no secrets or raw logs.',
        recordGuard: 'Save or discard your current edits before adding a new lesson.',
        titleLabel: 'Conclusion-style title',
        titlePlaceholder: 'e.g. Scope Client styles under your own root',
        contextLabel: 'Context (optional)',
        contextPlaceholder: 'Which version, component, or symptom does this apply to?',
        lessonLabel: 'Reusable lesson',
        lessonPlaceholder: 'Explain the practice, the reason, and the boundaries so someone else can apply it.',
        evidenceLabel: 'Evidence (optional)',
        evidencePlaceholder: 'Real command, test name, screenshot, or observed behaviour…',
        tagsLabel: 'Tags (optional)',
        tagsPlaceholder: 'Comma separated, e.g. CUA, Host API, release',
        recordAction: 'Append lesson',
        recording: 'Writing…',
        privacy: 'This handbook stays on this machine. Never paste tokens, cookies, or private data.',
        historyTitle: 'Version history',
        historyLead: 'Every real change snapshots the previous version first. The latest 8 snapshots are kept.',
        historyEmpty: 'No snapshots yet. After your first save or append, the previous version will appear here.',
        historySelect: 'Choose a version to restore',
        restore: 'Restore this version',
        confirmRestore: 'Click again to confirm restore',
        historyDirty: 'Save or discard your current edits before restoring a version.',
        snapshot: 'snapshot',
      },
    };

    Object.assign(ZH, { tabPublish: '自动发布' });
    Object.assign(EN, { tabPublish: 'Publish' });

    async function journalRequest(path, options = {}) {
      const method = options.method || 'GET';
      const headers = { Accept: 'application/json' };
      if (options.body !== undefined) {
        headers['Content-Type'] = 'application/json';
        headers['X-Plugin-Forge'] = '1';
      }
      let response;
      try {
        response = await fetch(API_BASE + path, {
          method, headers, credentials: 'same-origin', cache: 'no-store',
          body: options.body === undefined ? undefined : JSON.stringify(options.body),
        });
      } catch (cause) {
        const error = new Error('network');
        error.code = 'NETWORK';
        error.cause = cause;
        throw error;
      }
      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      if (!response.ok || payload?.ok === false) {
        const error = new Error(payload?.message || ('HTTP ' + response.status));
        error.code = payload?.code || ('HTTP_' + response.status);
        error.status = response.status;
        error.current = payload?.current || null;
        throw error;
      }
      return payload;
    }

    function formatSnapshotTime(iso, lang) {
      try {
        return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'zh-CN', {
          month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
        }).format(new Date(iso));
      } catch {
        return String(iso || '').slice(0, 19).replace('T', ' ');
      }
    }

    function inlineMarkdown(text, keyPrefix) {
      const nodes = [];
      const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((https?:\/\/[^)\s]+)\))/g;
      let last = 0;
      let index = 0;
      let match;
      while ((match = pattern.exec(text)) !== null) {
        if (match.index > last) nodes.push(text.slice(last, match.index));
        const token = match[0];
        const key = keyPrefix + '-i' + (index++);
        if (token.startsWith('**')) {
          nodes.push(h('strong', { key }, token.slice(2, -2)));
        } else if (token.startsWith('`')) {
          nodes.push(h('code', { key, className: 'pf-md-inline-code' }, token.slice(1, -1)));
        } else {
          const link = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(token);
          if (link) nodes.push(h('a', { key, href: link[2], target: '_blank', rel: 'noopener noreferrer' }, link[1]));
          else nodes.push(token);
        }
        last = match.index + token.length;
      }
      if (last < text.length) nodes.push(text.slice(last));
      return nodes.length ? nodes : [''];
    }

    function MarkdownPreview({ text, copy }) {
      const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
      const out = [];
      let fence = false;
      let codeLines = [];
      const flushCode = (key) => {
        if (!codeLines.length) return;
        out.push(h('pre', { key, className: 'pf-md-pre' }, h('code', null, codeLines.join('\n'))));
        codeLines = [];
      };
      if (!lines.some((line) => line.trim())) {
        return h('div', { className: 'pf-journal-empty', role: 'document', 'aria-label': copy.previewAria }, copy.previewEmpty);
      }
      lines.forEach((line, index) => {
        if (line.trim().startsWith('```')) {
          if (fence) {
            flushCode('code-' + index);
            fence = false;
          } else {
            fence = true;
          }
          return;
        }
        if (fence) {
          codeLines.push(line);
          return;
        }
        if (!line.trim()) {
          out.push(h('div', { key: 'space-' + index, className: 'pf-md-space', 'aria-hidden': 'true' }));
          return;
        }
        const heading = /^(#{1,4})\s+(.+)$/.exec(line);
        if (heading) {
          const level = Math.min(4, Math.max(2, heading[1].length + 1));
          out.push(h('h' + level, { key: 'h-' + index, className: 'pf-md-h pf-md-h' + level }, inlineMarkdown(heading[2], 'h' + index)));
          return;
        }
        if (/^\s*(---|\*\*\*|___)\s*$/.test(line)) {
          out.push(h('hr', { key: 'hr-' + index, className: 'pf-md-hr' }));
          return;
        }
        const quote = /^>\s?(.*)$/.exec(line);
        if (quote) {
          out.push(h('blockquote', { key: 'q-' + index, className: 'pf-md-quote' }, inlineMarkdown(quote[1], 'q' + index)));
          return;
        }
        const task = /^\s*[-*]\s+\[([ xX])\]\s+(.*)$/.exec(line);
        if (task) {
          const done = task[1].toLowerCase() === 'x';
          out.push(h('div', { key: 'task-' + index, className: 'pf-md-task', 'data-done': done },
            h('span', { className: 'pf-md-box', 'aria-hidden': 'true' }, done ? '✓' : ''),
            h('span', null, inlineMarkdown(task[2], 't' + index)),
          ));
          return;
        }
        const bullet = /^\s*[-*]\s+(.*)$/.exec(line);
        if (bullet) {
          out.push(h('div', { key: 'li-' + index, className: 'pf-md-li' },
            h('span', { className: 'pf-md-bullet', 'aria-hidden': 'true' }), h('span', null, inlineMarkdown(bullet[1], 'l' + index))));
          return;
        }
        const numbered = /^\s*(\d+)[.)]\s+(.*)$/.exec(line);
        if (numbered) {
          out.push(h('div', { key: 'ol-' + index, className: 'pf-md-li pf-md-ol' },
            h('span', { className: 'pf-md-num', 'aria-hidden': 'true' }, numbered[1] + '.'), h('span', null, inlineMarkdown(numbered[2], 'o' + index))));
          return;
        }
        out.push(h('p', { key: 'p-' + index, className: 'pf-md-p' }, inlineMarkdown(line, 'p' + index)));
      });
      if (fence) flushCode('code-end');
      return h('div', { className: 'pf-md', role: 'document', 'aria-label': copy.previewAria }, out);
    }

    function Journal({ lang }) {
      const c = JOURNAL_COPY[lang] || JOURNAL_COPY.zh;
      const [doc, setDoc] = useState(null);
      const [draft, setDraft] = useState('');
      const [status, setStatus] = useState('loading');
      const [view, setView] = useState('edit');
      const [notice, setNotice] = useState(null);
      const [busy, setBusy] = useState(false);
      const [conflict, setConflict] = useState(null);
      const [historyName, setHistoryName] = useState('');
      const [armedRestore, setArmedRestore] = useState(false);
      const [form, setForm] = useState({ title: '', context: '', lesson: '', evidence: '', tags: '' });
      const docRef = useRef(null);
      const dirtyRef = useRef(false);
      const dirty = Boolean(doc) && draft !== doc.content;
      docRef.current = doc;
      dirtyRef.current = dirty;

      const adopt = (data) => {
        setDoc(data);
        setDraft(data.content);
        setHistoryName((data.history && data.history[0] && data.history[0].name) || '');
        setArmedRestore(false);
        setConflict(null);
      };

      async function load(silent = false) {
        if (!silent) setStatus('loading');
        try {
          const data = await journalRequest('/lessons');
          if (silent && dirtyRef.current) return;
          adopt(data);
          setStatus('ready');
          if (silent) setNotice({ tone: 'info', text: c.noticeSynced });
        } catch (error) {
          if (silent && docRef.current) return;
          setStatus('error');
        }
      }

      useEffect(() => {
        void load();
        const timer = window.setInterval(() => {
          if (dirtyRef.current || !docRef.current) return;
          journalRequest('/lessons').then((data) => {
            if (dirtyRef.current || !docRef.current || data.hash === docRef.current.hash) return;
            adopt(data);
            setStatus('ready');
            setNotice({ tone: 'info', text: c.noticeSynced });
          }).catch(() => {});
        }, 8000);
        return () => window.clearInterval(timer);
      }, []);

      async function save(force = false) {
        if (!doc || busy) return;
        if (!draft.trim()) {
          setNotice({ tone: 'warn', text: c.errorEmpty });
          return;
        }
        if (new Blob([draft]).size > 220 * 1024) {
          setNotice({ tone: 'warn', text: c.errorTooLarge });
          return;
        }
        setBusy(true);
        setNotice(null);
        try {
          const data = await journalRequest('/lessons', {
            method: 'PUT', body: { content: draft, baseHash: doc.hash, force: force === true },
          });
          adopt(data);
          setNotice({ tone: 'ok', text: data.saved ? c.noticeSaved : c.noticeNoChange });
        } catch (error) {
          if (error.code === 'CONFLICT' && error.current) {
            setConflict(error.current);
          } else if (error.code === 'NETWORK') {
            setNotice({ tone: 'warn', text: c.errorNetwork });
          } else {
            setNotice({ tone: 'warn', text: error.message || c.errorSave });
          }
        } finally {
          setBusy(false);
        }
      }

      async function refresh() {
        if (dirty) {
          setNotice({ tone: 'warn', text: c.noticeRefreshDirty });
          return;
        }
        setNotice(null);
        await load(false);
        if (status === 'ready') setNotice({ tone: 'info', text: c.noticeRefreshed });
      }

      function discard() {
        if (!doc) return;
        setDraft(doc.content);
        setConflict(null);
        setNotice({ tone: 'info', text: c.noticeDiscarded });
      }

      function loadConflictVersion() {
        if (!conflict || !doc) return;
        const merged = { ...doc, ...conflict };
        setDoc(merged);
        setDraft(merged.content);
        setConflict(null);
        setNotice({ tone: 'info', text: c.noticeConflictLoaded });
        void load(true);
      }

      async function copyPath() {
        if (!doc) return;
        try {
          if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') throw new Error('clipboard');
          await navigator.clipboard.writeText(doc.path);
          setNotice({ tone: 'ok', text: c.copiedPath });
        } catch {
          setNotice({ tone: 'warn', text: c.copyFailed });
        }
      }

      async function appendLesson() {
        if (!doc || busy) return;
        if (dirty) {
          setNotice({ tone: 'warn', text: c.recordGuard });
          return;
        }
        if (form.title.trim().length < 4) {
          setNotice({ tone: 'warn', text: c.errorRecordTitle });
          return;
        }
        if (form.lesson.trim().length < 4) {
          setNotice({ tone: 'warn', text: c.errorRecordLesson });
          return;
        }
        setBusy(true);
        setNotice(null);
        try {
          const data = await journalRequest('/lessons/record', {
            method: 'POST',
            body: { ...form, tags: form.tags.split(/[,，]+/).map((tag) => tag.trim()).filter(Boolean) },
          });
          adopt(data);
          setForm({ title: '', context: '', lesson: '', evidence: '', tags: '' });
          setNotice({ tone: 'ok', text: c.noticeRecorded });
        } catch (error) {
          setNotice({ tone: 'warn', text: error.code === 'NETWORK' ? c.errorNetwork : (error.message || c.errorRecord) });
        } finally {
          setBusy(false);
        }
      }

      async function restoreSnapshot() {
        if (!doc || busy || !historyName) return;
        if (dirty) {
          setNotice({ tone: 'warn', text: c.historyDirty });
          return;
        }
        if (!armedRestore) {
          setArmedRestore(true);
          return;
        }
        setBusy(true);
        setNotice(null);
        try {
          const data = await journalRequest('/lessons/restore', {
            method: 'POST', body: { name: historyName, baseHash: doc.hash },
          });
          adopt(data);
          setNotice({ tone: 'ok', text: c.noticeRestored });
        } catch (error) {
          if (error.code === 'CONFLICT' && error.current) setConflict(error.current);
          else setNotice({ tone: 'warn', text: error.code === 'NETWORK' ? c.errorNetwork : (error.message || c.errorSave) });
        } finally {
          setBusy(false);
        }
      }

      function onRootKeyDown(event) {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
          event.preventDefault();
          if (!busy) void save();
        }
      }

      function setField(key, value) {
        setForm((previous) => ({ ...previous, [key]: value }));
      }

      const lessonCount = (draft.match(/^###\s+/gm) || []).length;
      const lineCount = draft ? draft.split('\n').length : 0;
      const history = (doc && doc.history) || [];
      const currentNotice = notice;

      return h('div', {
        id: 'pf-panel-journal', className: 'pf-journal pf-panel', role: 'tabpanel', 'aria-labelledby': 'pf-tab-journal', onKeyDown: onRootKeyDown,
      },
        h('div', { className: 'pf-journal-head' },
          h('div', null,
            h('p', { className: 'pf-eyebrow' }, c.eyebrow),
            h('h3', { className: 'pf-h3' }, c.title),
            h('p', { className: 'pf-lead' }, c.lead),
          ),
          h('span', { className: 'pf-library-mark' }, h(Icon, { name: 'book', size: 13 }), c.stamp),
        ),

        status === 'loading' ? h('div', { className: 'pf-card pf-journal-state', role: 'status', 'aria-live': 'polite' },
          h('span', { className: 'pf-journal-loader', 'aria-hidden': 'true' }), h('p', null, c.loading)) : null,

        status === 'error' ? h('div', { className: 'pf-card pf-journal-state pf-journal-error', role: 'alert' },
          h('span', { className: 'pf-journal-state-icon' }, h(Icon, { name: 'alert', size: 22 })),
          h('h4', null, c.loadFailed),
          h('button', { type: 'button', className: 'pf-btn-primary', onClick: () => void load(false) }, h(Icon, { name: 'reset', size: 14 }), c.retry)) : null,

        status === 'ready' && doc ? h(React.Fragment, null,
          h('div', { className: 'pf-card pf-journal-top' },
            h('div', { className: 'pf-journal-meta' },
              h('div', { className: 'pf-journal-pathwrap' },
                h('span', { className: 'pf-journal-badge' }, h(Icon, { name: 'file', size: 12 }), 'LOCAL MARKDOWN'),
                h('code', { className: 'pf-journal-path', title: doc.path }, doc.path),
                h('button', { type: 'button', className: 'pf-journal-iconbtn', onClick: () => void copyPath(), title: c.copyPath, 'aria-label': c.copyPath }, h(Icon, { name: 'copy', size: 13 })),
              ),
              h('div', { className: 'pf-journal-stats' },
                h('span', { className: 'pf-journal-stat' }, h('strong', null, String(doc.lessonCount)), h('span', null, c.statLessons)),
                h('span', { className: 'pf-journal-stat' }, h('strong', null, (doc.bytes / 1024).toFixed(1) + ' KiB'), h('span', null, c.statSize)),
                h('span', { className: 'pf-journal-save', 'data-dirty': dirty, 'aria-live': 'polite' },
                  h('i', { 'aria-hidden': 'true' }), busy ? c.saving : dirty ? c.unsaved : c.saved),
              ),
            ),
            h('div', { className: 'pf-journal-toolbar' },
              h('div', { className: 'pf-journal-segment', role: 'group', 'aria-label': c.viewAria },
                h('button', { type: 'button', 'aria-pressed': view === 'edit', onClick: () => setView('edit') }, h(Icon, { name: 'code', size: 13 }), c.edit),
                h('button', { type: 'button', 'aria-pressed': view === 'preview', onClick: () => setView('preview') }, h(Icon, { name: 'book', size: 13 }), c.preview),
              ),
              h('div', { className: 'pf-journal-actions' },
                h('button', { type: 'button', className: 'pf-btn-ghost', onClick: () => void refresh(), disabled: busy }, h(Icon, { name: 'reset', size: 13 }), c.refresh),
                h('button', { type: 'button', className: 'pf-btn-quiet', onClick: discard, disabled: !dirty || busy }, c.discard),
                h('button', { type: 'button', className: 'pf-btn-primary', onClick: () => void save(), disabled: busy || !dirty, title: c.saveHint },
                  h(Icon, { name: 'check', size: 14, strokeWidth: 2.4 }), busy ? c.saving : c.save),
              ),
            ),
          ),

          conflict ? h('div', { className: 'pf-journal-banner', 'data-tone': 'conflict', role: 'alert' },
            h(Icon, { name: 'alert', size: 17 }),
            h('div', { className: 'pf-journal-banner-copy' }, h('strong', null, c.conflictTitle), h('p', null, c.conflictDesc)),
            h('div', { className: 'pf-journal-banner-actions' },
              h('button', { type: 'button', className: 'pf-btn-ghost', onClick: loadConflictVersion, disabled: busy }, c.conflictLoad),
              h('button', { type: 'button', className: 'pf-btn-danger', onClick: () => void save(true), disabled: busy }, c.conflictForce),
            ),
          ) : null,

          currentNotice ? h('div', { className: 'pf-notice pf-journal-notice', 'data-tone': currentNotice.tone, role: 'status', 'aria-live': 'polite' },
            h(Icon, { name: currentNotice.tone === 'ok' ? 'check' : currentNotice.tone === 'warn' ? 'alert' : 'info', size: 14 }),
            h('span', null, currentNotice.text)) : null,

          h('div', { className: 'pf-journal-grid' },
            h('section', { className: 'pf-card pf-journal-main', 'aria-label': c.eyebrow },
              h('div', { className: 'pf-journal-editorbar' },
                h('span', { className: 'pf-journal-doc-title' }, h(Icon, { name: 'file', size: 13 }), 'lessons.md'),
                h('span', { className: 'pf-journal-metaline' }, lessonCount + ' ' + c.statLessons + ' · ' + lineCount + ' lines · ' + c.editorMeta),
              ),
              view === 'edit' ? h('textarea', {
                id: 'pf-journal-editor', className: 'pf-journal-editor', value: draft, spellCheck: false,
                'aria-label': c.editorAria, onChange: (event) => { setDraft(event.target.value); if (conflict) setConflict(null); setNotice(null); },
              }) : h('div', { className: 'pf-journal-preview' }, h(MarkdownPreview, { text: draft, copy: c })),
            ),

            h('aside', { className: 'pf-journal-side' },
              h('section', { className: 'pf-card pf-journal-sidecard' },
                h('div', { className: 'pf-journal-cardhead' },
                  h('span', { className: 'pf-journal-cardicon pf-tone-amber' }, h(Icon, { name: 'bolt', size: 16 })),
                  h('div', null, h('h4', null, c.recordTitle), h('p', null, c.recordLead)),
                ),
                dirty ? h('p', { className: 'pf-journal-guard' }, c.recordGuard) : null,
                h('label', { className: 'pf-journal-field' }, h('span', null, c.titleLabel),
                  h('input', { className: 'pf-journal-input', type: 'text', value: form.title, maxLength: 100, placeholder: c.titlePlaceholder, onChange: (event) => setField('title', event.target.value), disabled: busy || dirty })),
                h('label', { className: 'pf-journal-field' }, h('span', null, c.contextLabel),
                  h('textarea', { className: 'pf-journal-input pf-journal-input-small', value: form.context, maxLength: 600, placeholder: c.contextPlaceholder, onChange: (event) => setField('context', event.target.value), disabled: busy || dirty })),
                h('label', { className: 'pf-journal-field' }, h('span', null, c.lessonLabel),
                  h('textarea', { className: 'pf-journal-input', value: form.lesson, maxLength: 2400, placeholder: c.lessonPlaceholder, onChange: (event) => setField('lesson', event.target.value), disabled: busy || dirty })),
                h('label', { className: 'pf-journal-field' }, h('span', null, c.evidenceLabel),
                  h('textarea', { className: 'pf-journal-input pf-journal-input-small', value: form.evidence, maxLength: 600, placeholder: c.evidencePlaceholder, onChange: (event) => setField('evidence', event.target.value), disabled: busy || dirty })),
                h('label', { className: 'pf-journal-field' }, h('span', null, c.tagsLabel),
                  h('input', { className: 'pf-journal-input', type: 'text', value: form.tags, maxLength: 160, placeholder: c.tagsPlaceholder, onChange: (event) => setField('tags', event.target.value), disabled: busy || dirty })),
                h('button', { type: 'button', className: 'pf-btn-primary pf-journal-recordbtn', onClick: () => void appendLesson(), disabled: busy || dirty }, h(Icon, { name: 'spark', size: 13 }), busy ? c.recording : c.recordAction),
                h('p', { className: 'pf-journal-privacy' }, h(Icon, { name: 'shield', size: 12 }), c.privacy),
              ),

              h('section', { className: 'pf-card pf-journal-sidecard pf-journal-history' },
                h('div', { className: 'pf-journal-cardhead' },
                  h('span', { className: 'pf-journal-cardicon pf-tone-cyan' }, h(Icon, { name: 'clock', size: 16 })),
                  h('div', null, h('h4', null, c.historyTitle), h('p', null, c.historyLead)),
                ),
                history.length ? h(React.Fragment, null,
                  h('label', { className: 'pf-journal-field' },
                    h('span', null, c.historySelect),
                    h('select', {
                      className: 'pf-journal-input pf-journal-select', value: historyName,
                      onChange: (event) => { setHistoryName(event.target.value); setArmedRestore(false); }, disabled: busy || dirty,
                    }, history.map((item) => h('option', { key: item.name, value: item.name }, formatSnapshotTime(item.savedAt, lang) + ' · ' + (item.size / 1024).toFixed(1) + ' KiB'))),
                  ),
                  h('button', {
                    type: 'button', className: 'pf-btn-ghost pf-journal-restore', 'data-armed': armedRestore,
                    onClick: () => void restoreSnapshot(), disabled: busy || dirty || !historyName,
                  }, h(Icon, { name: 'reset', size: 13 }), armedRestore ? c.confirmRestore : c.restore),
                ) : h('p', { className: 'pf-journal-empty' }, c.historyEmpty),
                dirty ? h('p', { className: 'pf-journal-privacy' }, c.historyDirty) : null,
              ),
            ),
          ),
        ) : null,
      );
    }

    // ────────────────────────────────────────────────────────────────────────
    // 9b. Release studio: Dry Run → explicit phrase → audited job
    // ────────────────────────────────────────────────────────────────────────

    const PUBLISHER_TEXT = {
      zh: {
        kicker: 'RELEASE PIPELINE · 自动发布', title: '从工作桌，到 DSH 市集。',
        lead: '把刚做好的插件变成一个可安装、可检索的发布版本：先只读预检，再逐字确认，最后逐步执行并留下结果。',
        badgeDry: '只读预检', badgeConfirm: '短语二次确认', badgeAudit: '逐步留证',
        stages: ['校验', '版本', '打包', '推送', 'Release', '市集', '核对'],
        formTitle: '选择要发布的项目', formLead: 'Dry Run 只读取项目与 GitHub 状态并生成计划，不写版本、不打包、不创建仓库，也不推送任何内容。',
        dirLabel: '项目目录（绝对路径）', dirPlaceholder: '例如 D:\\Projects\\my-dsh-plugin',
        dirHint: '指向包含 package.json 的项目根目录；全新目录会计划 git init，已有仓库会复用 origin。',
        versionLabel: '版本策略', versionHint: 'patch / minor / major，或精确 SemVer（如 1.2.0）',
        repoLabel: 'GitHub 仓库（可选）', repoPlaceholder: '留空则使用「包名」或 owner/包名',
        visibilityLabel: '新仓库可见性', public: '公开', private: '私有',
        dry: '运行 Dry Run', planning: '正在做只读预检…', dryFoot: '不写 package.json · 不生成产物 · 不执行远端写入',
        dirRequired: '请先填写要发布的项目目录。',
        loadFail: '暂时读不到发布状态；请确认插件工坊后端已加载。', genericError: '请求未完成',
        planTitle: '发布计划', planFor: '计划已就绪，尚未改动任何文件。',
        planId: '计划 ID', expires: '有效期至', stepLocal: '本机', stepRemote: '远端写入',
        package: '发布目标', repo: 'GitHub 仓库', branch: '分支 / 标签', repoNew: '将创建新仓库', repoExisting: '复用已有仓库', repoLocalNew: '尚未连接 GitHub',
        artifacts: '产物目录', market: '市集索引', rawIndex: 'Raw 索引地址', indexAction: { create: '新建', overwrite: '覆盖' },
        warnings: '发布前请留意', stepsTitle: '将按顺序执行', confirmTitle: '二次确认',
        confirmLead: '逐字输入下方短语，确认你了解将写入版本、推送代码、创建公开或私有 Release 以及提交市集索引。',
        phrase: '确认短语', copy: '复制', copied: '已复制确认短语', copyFail: '复制失败，请手动选中短语',
        confirmLabel: '输入确认短语', confirmPlaceholder: '在这里逐字输入…', mismatch: '与确认短语不一致，发布按钮保持锁定。',
        confirm: '确认并开始发布', confirming: '正在启动发布任务…', cancel: '放弃计划',
        exactOk: '短语一致，可以确认发布。', confirmStarted: '发布任务已启动；进度会自动刷新。', cancelled: '已放弃待确认计划，没有写入任何内容。',
        trustTitle: '为什么可以放心点', trust1: 'Dry Run 只读：不初始化 Git、不改 package.json、不调用 npm pack。',
        trust2: '确认短语与计划绑定：项目内容变了，旧计划会被后端作废。', trust3: '失败不假装成功：保留已完成步骤和产物，远端操作不自动回滚。',
        rootLabel: '默认产物目录', jobsTitle: '发布任务', refresh: '刷新', noJobs: '还没有发布任务。先选择项目跑一次 Dry Run。',
        noSelection: '从上方选择或创建一个发布计划。', jobDetail: '任务详情', selectedStatus: '状态',
        status: { running: '发布中', completed: '已完成', failed: '失败' },
        progress: '步骤进度', resultTitle: '发布完成', repoLink: '仓库地址', releaseLink: 'Release 页面', sourceCommit: '来源提交', indexCommit: '索引提交', tarball: 'Tarball', sha: 'SHA-256', rawUrl: '市集索引 URL',
        failedTitle: '发布在途中失败', failedStep: '失败步骤', failedReason: '原因', keptArtifacts: '已生成的本地产物保留在', rollbackNote: '已完成的远端操作不会自动回滚；修正原因后重新生成 Dry Run 计划，再确认发布。',
        detailUnavailable: '查看任务详情失败', time: '更新时间', stepDone: '完成', stepRunning: '进行中', stepFailed: '失败', stepPending: '等待', stepSkipped: '跳过',
        inspect: '查看', jobId: '任务 ID', repoModeExisting: '已有仓库', repoModeNew: '新仓库', target: '目标',
      },
      en: {
        kicker: 'RELEASE PIPELINE · AUTOMATED PUBLISH', title: 'From your workbench to the DSH market.',
        lead: 'Turn a freshly built plugin into an installable, discoverable release: inspect read-only first, confirm word for word, then execute with a step-by-step audit trail.',
        badgeDry: 'Read-only dry run', badgeConfirm: 'Explicit phrase gate', badgeAudit: 'Audited steps',
        stages: ['Validate', 'Version', 'Pack', 'Push', 'Release', 'Index', 'Verify'],
        formTitle: 'Choose the project to publish', formLead: 'Dry Run only reads the project and GitHub state. It does not bump versions, pack files, create repositories, or push anything.',
        dirLabel: 'Project directory (absolute path)', dirPlaceholder: 'e.g. D:\\Projects\\my-dsh-plugin',
        dirHint: 'Point at the project root containing package.json. A fresh folder plans git init; an existing repo reuses origin.',
        versionLabel: 'Version strategy', versionHint: 'patch / minor / major, or an exact SemVer such as 1.2.0',
        repoLabel: 'GitHub repository (optional)', repoPlaceholder: 'Blank uses the package name or owner/name',
        visibilityLabel: 'New repository visibility', public: 'Public', private: 'Private',
        dry: 'Run Dry Run', planning: 'Running read-only checks…', dryFoot: 'No package.json writes · no artifacts · no remote mutations',
        dirRequired: 'Enter the project directory to publish first.',
        loadFail: 'Release status is unavailable right now. Check that the Forge host half is loaded.', genericError: 'Request failed',
        planTitle: 'Release plan', planFor: 'Plan is ready. Nothing has been changed yet.',
        planId: 'Plan ID', expires: 'Valid until', stepLocal: 'Local', stepRemote: 'Remote write',
        package: 'Release target', repo: 'GitHub repository', branch: 'Branch / tag', repoNew: 'Create a new repository', repoExisting: 'Reuse existing repository', repoLocalNew: 'Not connected to GitHub yet',
        artifacts: 'Artifact directory', market: 'Market index', rawIndex: 'Raw index URL', indexAction: { create: 'Create', overwrite: 'Overwrite' },
        warnings: 'Review before publishing', stepsTitle: 'What will run, in order', confirmTitle: 'Explicit confirmation',
        confirmLead: 'Type the phrase below exactly. This confirms that versions will be written, code pushed, a public or private Release created, and the market index committed.',
        phrase: 'Confirmation phrase', copy: 'Copy', copied: 'Confirmation phrase copied', copyFail: 'Copy failed — select the phrase manually',
        confirmLabel: 'Type the confirmation phrase', confirmPlaceholder: 'Type it here, exactly…', mismatch: 'The phrase does not match yet; publishing stays locked.',
        confirm: 'Confirm and start publishing', confirming: 'Starting release job…', cancel: 'Discard plan',
        exactOk: 'Phrase matches — you can confirm the release.', confirmStarted: 'Release job started. Progress refreshes automatically.', cancelled: 'Pending plan discarded. Nothing was written.',
        trustTitle: 'Why this is safe to try', trust1: 'Dry Run is read-only: no Git init, no package.json edits, no npm pack.',
        trust2: 'The phrase is bound to the plan: backend invalidates it if project contents change.', trust3: 'No false success: completed steps and artifacts stay visible; remote writes are never silently rolled back.',
        rootLabel: 'Default artifact directory', jobsTitle: 'Release jobs', refresh: 'Refresh', noJobs: 'No release jobs yet. Pick a project and run a Dry Run.',
        noSelection: 'Create or inspect a release plan above.', jobDetail: 'Job details', selectedStatus: 'Status',
        status: { running: 'Running', completed: 'Completed', failed: 'Failed' },
        progress: 'Step progress', resultTitle: 'Release completed', repoLink: 'Repository', releaseLink: 'Release page', sourceCommit: 'Source commit', indexCommit: 'Index commit', tarball: 'Tarball', sha: 'SHA-256', rawUrl: 'Market index URL',
        failedTitle: 'Release failed on the way', failedStep: 'Failed step', failedReason: 'Reason', keptArtifacts: 'Generated local artifacts are kept at', rollbackNote: 'Completed remote actions are not rolled back automatically. Fix the cause, generate a fresh Dry Run plan, then confirm again.',
        detailUnavailable: 'Could not load job details', time: 'Updated', stepDone: 'Done', stepRunning: 'Running', stepFailed: 'Failed', stepPending: 'Pending', stepSkipped: 'Skipped',
        inspect: 'View', jobId: 'Job ID', repoModeExisting: 'Existing repo', repoModeNew: 'New repo', target: 'Target',
      },
    };

    function pubTime(iso, lang) {
      try {
        return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'zh-CN', {
          month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
        }).format(new Date(iso));
      } catch {
        return String(iso || '').slice(0, 19).replace('T', ' ');
      }
    }

    function Publisher({ lang }) {
      const C = PUBLISHER_TEXT[lang] || PUBLISHER_TEXT.zh;
      const [dir, setDir] = useState('');
      const [version, setVersion] = useState('patch');
      const [repo, setRepo] = useState('');
      const [visibility, setVisibility] = useState('public');
      const [defaults, setDefaults] = useState({ releasesRoot: '', version: 'patch', visibility: 'public' });
      const [plan, setPlan] = useState(null);
      const [confirmText, setConfirmText] = useState('');
      const [planning, setPlanning] = useState(false);
      const [confirming, setConfirming] = useState(false);
      const [error, setError] = useState(null);
      const [notice, setNotice] = useState('');
      const [jobs, setJobs] = useState([]);
      const [activeJob, setActiveJob] = useState(null);
      const [inspectId, setInspectId] = useState('');
      const [pollError, setPollError] = useState('');

      useEffect(() => {
        let alive = true;
        (async () => {
          try {
            const data = await journalRequest('/publish/jobs');
            if (!alive) return;
            setJobs(data.jobs || []);
            if (data.defaults) setDefaults(data.defaults);
            if (data.activeJobId) {
              const detail = await journalRequest('/publish/jobs/' + encodeURIComponent(data.activeJobId));
              if (alive) setActiveJob(detail.job);
            }
          } catch (cause) {
            if (alive) setError({ where: 'load', code: cause.code || 'HTTP', message: C.loadFail });
          }
        })();
        return () => { alive = false; };
      }, []);

      useEffect(() => {
        if (!activeJob || activeJob.status !== 'running') return undefined;
        const id = activeJob.id;
        let alive = true;
        const timer = window.setInterval(async () => {
          try {
            const detail = await journalRequest('/publish/jobs/' + encodeURIComponent(id));
            if (!alive) return;
            setActiveJob(detail.job);
            setPollError('');
            if (detail.job.status !== 'running') {
              window.clearInterval(timer);
              try {
                const listed = await journalRequest('/publish/jobs');
                if (alive) {
                  setJobs(listed.jobs || []);
                  if (listed.defaults) setDefaults(listed.defaults);
                }
              } catch (ignored) { /* detail already gives the final result */ }
            }
          } catch (cause) {
            if (alive) {
              setPollError(cause.message || C.genericError);
              window.clearInterval(timer);
            }
          }
        }, 900);
        return () => { alive = false; window.clearInterval(timer); };
      }, [activeJob && activeJob.id, activeJob && activeJob.status]);

      const refreshJobs = async () => {
        try {
          const listed = await journalRequest('/publish/jobs');
          setJobs(listed.jobs || []);
          if (listed.defaults) setDefaults(listed.defaults);
        } catch (cause) {
          setError({ where: 'jobs', code: cause.code || 'HTTP', message: cause.message || C.genericError });
        }
      };

      const inspectJob = async (id) => {
        setInspectId(id); setError(null); setPollError('');
        try {
          const detail = await journalRequest('/publish/jobs/' + encodeURIComponent(id));
          setActiveJob(detail.job);
        } catch (cause) {
          setError({ where: 'detail', code: cause.code || 'HTTP', message: (cause.message || C.genericError) + ' · ' + C.detailUnavailable });
        } finally {
          setInspectId('');
        }
      };

      const runDry = async () => {
        if (!dir.trim()) {
          setError({ where: 'plan', code: 'DIR_REQUIRED', message: C.dirRequired });
          return;
        }
        setPlanning(true); setError(null); setNotice(''); setPlan(null); setConfirmText('');
        try {
          const body = { dir: dir.trim(), version: version.trim() || 'patch', visibility };
          if (repo.trim()) body.repo = repo.trim();
          const data = await journalRequest('/publish/dry-run', { method: 'POST', body });
          setPlan(data);
        } catch (cause) {
          setError({ where: 'plan', code: cause.code || 'ERROR', message: cause.message || C.genericError });
        } finally {
          setPlanning(false);
        }
      };

      const confirmPublish = async () => {
        if (!plan || confirmText !== plan.release.confirmation) return;
        setConfirming(true); setError(null); setNotice('');
        try {
          const data = await journalRequest('/publish/confirm', {
            method: 'POST', body: { planId: plan.planId, confirmation: confirmText },
          });
          setActiveJob(data.job);
          setPlan(null); setConfirmText('');
          setNotice(C.confirmStarted);
          await refreshJobs();
        } catch (cause) {
          setError({ where: 'confirm', code: cause.code || 'ERROR', message: cause.message || C.genericError });
          if (cause.code === 'STALE_PLAN' || cause.code === 'PLAN_NOT_FOUND' || cause.code === 'CONFIRMATION_MISMATCH') {
            if (cause.code !== 'CONFIRMATION_MISMATCH') { setPlan(null); setConfirmText(''); }
          }
        } finally {
          setConfirming(false);
        }
      };

      const discardPlan = async () => {
        if (!plan) return;
        try {
          await journalRequest('/publish/cancel', { method: 'POST', body: { planId: plan.planId } });
          setNotice(C.cancelled);
        } catch (cause) {
          setError({ where: 'cancel', code: cause.code || 'ERROR', message: cause.message || C.genericError });
        }
        setPlan(null); setConfirmText('');
      };

      const copyPhrase = async () => {
        try {
          await navigator.clipboard.writeText(plan.release.confirmation);
          setNotice(C.copied);
        } catch (cause) {
          setNotice(C.copyFail);
        }
      };

      const phraseMatches = Boolean(plan && confirmText === plan.release.confirmation);
      const running = activeJob && activeJob.status === 'running';
      const doneCount = activeJob && Array.isArray(activeJob.steps) ? activeJob.steps.filter((step) => step.status === 'done').length : 0;
      const totalSteps = activeJob && Array.isArray(activeJob.steps) ? activeJob.steps.length : 0;
      const stages = activeJob && Array.isArray(activeJob.steps) && activeJob.steps.length
        ? activeJob.steps.map((step) => ({ id: step.id, status: step.status }))
        : ['validate', 'version', 'pack', 'git', 'release', 'index', 'verify'].map((id, index) => ({
            id, status: running ? (index === 0 ? 'running' : 'pending') : 'pending',
          }));

      const stepState = (step) => {
        if (!step || !step.status) return C.stepPending;
        return { done: C.stepDone, running: C.stepRunning, failed: C.stepFailed, pending: C.stepPending, skipped: C.stepSkipped }[step.status] || step.status;
      };
      const statusLabel = activeJob ? (C.status[activeJob.status] || activeJob.status) : '';
      const stepIcon = (status) => (status === 'done' ? 'check' : status === 'failed' ? 'x' : status === 'running' ? 'clock' : 'dot');

      return h('div', { className: 'pf-pub pf-panel', id: 'pf-panel-publish', role: 'tabpanel', 'aria-labelledby': 'pf-tab-publish' },
        h('section', { className: 'pf-pub-head' },
          h('div', { className: 'pf-pub-head-copy' },
            h('p', { className: 'pf-eyebrow' }, C.kicker),
            h('h3', { className: 'pf-pub-title' }, C.title),
            h('p', { className: 'pf-pub-lead' }, C.lead),
            h('div', { className: 'pf-pub-badges' },
              h('span', null, h(Icon, { name: 'scan', size: 12 }), C.badgeDry),
              h('span', null, h(Icon, { name: 'shield', size: 12 }), C.badgeConfirm),
              h('span', null, h(Icon, { name: 'file', size: 12 }), C.badgeAudit),
            ),
          ),
          h('div', { className: 'pf-pub-orb', 'aria-hidden': 'true' },
            h('span', null, h(Icon, { name: 'rocket', size: 46, strokeWidth: 1.4 })),
            h('i', null), h('b', null), h('em', null),
          ),
        ),

        h('div', { className: 'pf-pub-rail', role: 'group', 'aria-label': C.stepsTitle },
          stages.map((stage, index) => h('div', {
            key: stage.id, className: 'pf-pub-rail-step', 'data-state': stage.status,
          },
            h('span', { className: 'pf-pub-rail-node' }, h(Icon, { name: stepIcon(stage.status), size: 13, strokeWidth: 2 })),
            h('span', { className: 'pf-pub-rail-copy' }, h('em', null, String(index + 1).padStart(2, '0')), h('strong', null, C.stages[index])),
            index < stages.length - 1 ? h('i', { className: 'pf-pub-rail-link', 'aria-hidden': 'true' }) : null,
          )),
        ),

        error ? h('div', { className: 'pf-pub-alert', role: 'alert', 'data-where': error.where },
          h(Icon, { name: 'alert', size: 16 }),
          h('div', null, h('strong', null, error.code ? error.code + ' · ' : ''), h('span', null, error.message)),
        ) : null,
        notice ? h('div', { className: 'pf-pub-notice', role: 'status' }, h(Icon, { name: 'check', size: 14 }), h('span', null, notice)) : null,

        h('div', { className: 'pf-pub-grid' },
          h('div', { className: 'pf-pub-main' },
            h('section', { className: 'pf-card pf-pub-form' },
              h('div', { className: 'pf-pub-section-head' },
                h('div', null, h('h4', null, C.formTitle), h('p', null, C.formLead)),
                h('span', { className: 'pf-pub-step-no' }, '01'),
              ),
              h('div', { className: 'pf-pub-fields' },
                h('label', { className: 'pf-pub-field pf-pub-wide' },
                  h('span', { className: 'pf-pub-label' }, C.dirLabel),
                  h('input', {
                    id: 'pf-pub-dir', className: 'pf-pub-input', type: 'text', value: dir, spellCheck: false, autoComplete: 'off',
                    placeholder: C.dirPlaceholder, onChange: (event) => { setDir(event.target.value); setError(null); setNotice(''); },
                  }),
                  h('small', null, C.dirHint),
                ),
                h('label', { className: 'pf-pub-field' },
                  h('span', { className: 'pf-pub-label' }, C.versionLabel),
                  h('input', {
                    className: 'pf-pub-input', type: 'text', value: version, list: 'pf-pub-versions', spellCheck: false, autoComplete: 'off',
                    onChange: (event) => { setVersion(event.target.value); setError(null); setNotice(''); },
                  }),
                  h('datalist', { id: 'pf-pub-versions' }, ['patch', 'minor', 'major'].map((value) => h('option', { key: value, value }))),
                  h('small', null, C.versionHint),
                ),
                h('label', { className: 'pf-pub-field' },
                  h('span', { className: 'pf-pub-label' }, C.repoLabel),
                  h('input', {
                    className: 'pf-pub-input', type: 'text', value: repo, spellCheck: false, autoComplete: 'off', placeholder: C.repoPlaceholder,
                    onChange: (event) => { setRepo(event.target.value); setError(null); setNotice(''); },
                  }),
                  h('small', null, C.dirHint),
                ),
                h('div', { className: 'pf-pub-field' },
                  h('span', { className: 'pf-pub-label' }, C.visibilityLabel),
                  h('div', { className: 'pf-pub-segment', role: 'group', 'aria-label': C.visibilityLabel },
                    ['public', 'private'].map((value) => h('button', {
                      key: value, type: 'button', 'aria-pressed': visibility === value, className: 'pf-pub-seg',
                      onClick: () => { setVisibility(value); setNotice(''); },
                    }, h(Icon, { name: value === 'public' ? 'spark' : 'shield', size: 12 }), C[value])),
                  ),
                ),
              ),
              h('div', { className: 'pf-pub-form-foot' },
                h('small', null, C.dryFoot),
                h('button', { type: 'button', className: 'pf-btn-primary pf-pub-dry', disabled: planning || Boolean(confirming), onClick: runDry, 'aria-busy': planning },
                  h(Icon, { name: planning ? 'clock' : 'scan', size: 15 }), planning ? C.planning : C.dry,
                ),
              ),
            ),

            plan ? h('section', { className: 'pf-card pf-pub-plan', 'aria-label': C.planTitle },
              h('div', { className: 'pf-pub-plan-head' },
                h('div', null, h('p', { className: 'pf-eyebrow' }, 'DRY RUN · PLAN READY'), h('h4', null, C.planTitle), h('p', null, C.planFor)),
                h('div', { className: 'pf-pub-plan-id' }, h('span', null, C.planId), h('code', null, plan.planId)),
              ),
              h('div', { className: 'pf-pub-facts' },
                h('div', { className: 'pf-pub-fact pf-pub-fact-accent' },
                  h('span', null, C.package), h('strong', null, plan.project.name),
                  h('div', { className: 'pf-pub-versions' }, h('code', null, 'v' + plan.project.currentVersion), h(Icon, { name: 'arrow', size: 13 }), h('code', null, 'v' + plan.project.targetVersion)),
                ),
                h('div', { className: 'pf-pub-fact' },
                  h('span', null, C.repo), h('strong', null, plan.repo.full),
                  h('div', { className: 'pf-pub-tags' },
                    h('em', null, plan.repo.visibility === 'private' ? C.private : C.public),
                    h('em', { 'data-tone': plan.repo.exists ? 'ok' : 'new' }, plan.repo.exists ? C.repoExisting : (plan.repo.hasRemote ? C.repoExisting : C.repoNew)),
                  ),
                ),
                h('div', { className: 'pf-pub-fact' }, h('span', null, C.branch), h('strong', null, plan.git.branch + ' / ' + plan.release.tag)),
                h('div', { className: 'pf-pub-fact' }, h('span', null, C.market), h('strong', null, plan.index.path + ' · ' + (C.indexAction[plan.index.action] || plan.index.action)),
                  h('a', { href: plan.index.rawUrl, target: '_blank', rel: 'noopener noreferrer', className: 'pf-pub-url' }, plan.index.rawUrl),
                ),
              ),
              plan.warnings && plan.warnings.length ? h('div', { className: 'pf-pub-warnings' },
                h('strong', null, h(Icon, { name: 'alert', size: 14 }), C.warnings),
                h('ul', null, plan.warnings.map((item, index) => h('li', { key: (item.code || 'warning') + index }, lang === 'en' ? (item.en || item.zh) : (item.zh || item.en)))),
              ) : null,
              h('div', { className: 'pf-pub-plan-cols' },
                h('div', null,
                  h('h5', null, C.stepsTitle),
                  h('ol', { className: 'pf-pub-plan-steps' }, plan.steps.map((step, index) => h('li', { key: step.id },
                    h('span', { className: 'pf-pub-step-dot' }, String(index + 1).padStart(2, '0')),
                    h('span', { className: 'pf-pub-step-text' }, lang === 'en' ? (step.en || step.zh) : step.zh),
                    step.risk === 'remote' ? h('em', { className: 'pf-pub-risk' }, h(Icon, { name: 'alert', size: 10 }), C.stepRemote) : h('em', { className: 'pf-pub-risk', 'data-local': 'true' }, C.stepLocal),
                  ))),
                ),
                h('div', { className: 'pf-pub-artifacts' },
                  h('span', null, C.artifacts), h('code', null, plan.release.artifactRoot),
                  h('span', null, C.rawIndex), h('code', null, plan.rawUrl || plan.index.rawUrl),
                  h('span', null, C.expires), h('strong', null, pubTime(plan.expiresAt, lang)),
                ),
              ),
              h('div', { className: 'pf-pub-confirm', 'data-ready': phraseMatches },
                h('div', { className: 'pf-pub-confirm-head' },
                  h('div', null, h('p', { className: 'pf-eyebrow' }, 'TWO-STEP GATE · HUMAN CONFIRMATION'), h('h4', null, C.confirmTitle)),
                  h('span', { className: 'pf-pub-lock' }, h(Icon, { name: phraseMatches ? 'shield' : 'clock', size: 13 }), phraseMatches ? 'READY' : 'LOCKED'),
                ),
                h('p', { className: 'pf-pub-confirm-lead' }, C.confirmLead),
                h('div', { className: 'pf-pub-phrase-row' },
                  h('span', null, C.phrase),
                  h('code', { className: 'pf-pub-phrase', id: 'pf-pub-phrase' }, plan.release.confirmation),
                  h('button', { type: 'button', className: 'pf-btn-quiet pf-pub-copy', onClick: copyPhrase }, h(Icon, { name: 'copy', size: 13 }), C.copy),
                  h('span', { className: 'pf-pub-confirm-state', 'data-ready': phraseMatches }, phraseMatches ? h(Icon, { name: 'check', size: 13 }) : null, phraseMatches ? C.exactOk : C.mismatch),
                ),
                h('label', { className: 'pf-pub-confirm-field' },
                  h('span', null, C.confirmLabel),
                  h('input', {
                    type: 'text', className: 'pf-pub-input pf-pub-confirm-input', value: confirmText, spellCheck: false, autoComplete: 'off',
                    placeholder: C.confirmPlaceholder, 'aria-invalid': confirmText.length > 0 && !phraseMatches,
                    onChange: (event) => { setConfirmText(event.target.value); setError(null); },
                    onKeyDown: (event) => { if (event.key === 'Enter' && phraseMatches && !confirming && !running) confirmPublish(); },
                  }),
                ),
                h('div', { className: 'pf-pub-confirm-actions' },
                  h('button', { type: 'button', className: 'pf-btn-quiet', onClick: discardPlan, disabled: confirming }, C.cancel),
                  h('button', {
                    type: 'button', className: 'pf-pub-go', onClick: confirmPublish, disabled: !phraseMatches || confirming || Boolean(running), 'aria-busy': confirming,
                  }, h(Icon, { name: 'rocket', size: 15 }), confirming ? C.confirming : C.confirm),
                ),
              ),
            ) : null,
          ),

          h('aside', { className: 'pf-pub-side' },
            h('section', { className: 'pf-card pf-pub-trust' },
              h('h4', null, h(Icon, { name: 'shield', size: 15 }), C.trustTitle),
              h('ol', null,
                [C.trust1, C.trust2, C.trust3].map((text, index) => h('li', { key: index }, h('span', null, String(index + 1).padStart(2, '0')), h('p', null, text))),
              ),
              h('div', { className: 'pf-pub-root' }, h('span', null, C.rootLabel), h('code', null, defaults.releasesRoot || '—')),
            ),
            h('section', { className: 'pf-card pf-pub-jobs' },
              h('div', { className: 'pf-pub-jobs-head' }, h('h4', null, h(Icon, { name: 'clock', size: 15 }), C.jobsTitle),
                h('button', { type: 'button', className: 'pf-btn-quiet', onClick: refreshJobs }, h(Icon, { name: 'reset', size: 12 }), C.refresh),
              ),
              !jobs.length ? h('p', { className: 'pf-pub-empty' }, C.noJobs) : h('div', { className: 'pf-pub-job-list' }, jobs.slice(0, 6).map((job) => {
                const selected = activeJob && activeJob.id === job.id;
                return h('button', {
                  key: job.id, type: 'button', className: 'pf-pub-job-item', 'data-status': job.status, 'data-selected': selected,
                  onClick: () => inspectJob(job.id), disabled: inspectId === job.id,
                },
                  h('span', { className: 'pf-pub-job-status' }, h(Icon, { name: job.status === 'completed' ? 'check' : job.status === 'failed' ? 'x' : 'clock', size: 12 })),
                  h('span', { className: 'pf-pub-job-copy' },
                    h('strong', null, job.project.name), h('small', null, 'v' + job.project.targetVersion + ' → ' + job.repo.full),
                    h('small', null, (C.status[job.status] || job.status) + ' · ' + pubTime(job.updatedAt, lang)),
                  ),
                  h('span', { className: 'pf-pub-job-action' }, inspectId === job.id ? '…' : C.inspect, h(Icon, { name: 'arrow', size: 11 })),
                );
              })),
            ),
          ),
        ),

        activeJob ? h('section', { className: 'pf-card pf-pub-job', 'data-status': activeJob.status, 'aria-label': C.jobDetail },
          h('div', { className: 'pf-pub-job-head' },
            h('div', null,
              h('p', { className: 'pf-eyebrow' }, C.jobDetail + ' · ' + activeJob.id),
              h('h4', null, activeJob.project.name + ' ', h('span', null, 'v' + activeJob.project.targetVersion), h('em', null, '→ ' + activeJob.repo.full)),
              h('p', { className: 'pf-pub-job-meta' }, C.time + ' ' + pubTime(activeJob.updatedAt, lang)),
            ),
            h('span', { className: 'pf-pub-status', 'data-status': activeJob.status },
              h(Icon, { name: activeJob.status === 'completed' ? 'check' : activeJob.status === 'failed' ? 'x' : 'clock', size: 14 }), statusLabel,
            ),
          ),
          pollError ? h('div', { className: 'pf-pub-alert', role: 'alert' }, h(Icon, { name: 'alert', size: 15 }), h('span', null, pollError)) : null,
          h('div', { className: 'pf-pub-progress-row' },
            h('span', null, C.progress), h('strong', null, doneCount + ' / ' + totalSteps),
            h('div', { className: 'pf-pub-progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': totalSteps || 1, 'aria-valuenow': doneCount },
              h('i', { style: { width: Math.round((doneCount / Math.max(1, totalSteps)) * 100) + '%' } }),
            ),
          ),
          h('ol', { className: 'pf-pub-run-steps' }, (activeJob.steps || []).map((step, index) => h('li', {
            key: step.id || index, 'data-state': step.status || 'pending',
          },
            h('span', { className: 'pf-pub-run-icon' }, h(Icon, { name: stepIcon(step.status || 'pending'), size: 13, strokeWidth: 2 })),
            h('span', { className: 'pf-pub-run-copy' },
              h('strong', null, lang === 'en' ? (step.en || step.zh) : step.zh),
              step.detail ? h('small', null, step.detail) : null,
            ),
            h('em', null, stepState(step)),
          ))),
          activeJob.status === 'completed' && activeJob.result?.ok ? h('div', { className: 'pf-pub-result' },
            h('div', { className: 'pf-pub-result-title' }, h('span', null, h(Icon, { name: 'spark', size: 16 })), h('strong', null, C.resultTitle), h('code', null, activeJob.result.releaseUrl)),
            h('div', { className: 'pf-pub-result-grid' },
              h('div', null, h('span', null, C.repoLink), h('a', { href: activeJob.result.repositoryUrl, target: '_blank', rel: 'noopener noreferrer' }, activeJob.result.repositoryUrl)),
              h('div', null, h('span', null, C.releaseLink), h('a', { href: activeJob.result.releaseUrl, target: '_blank', rel: 'noopener noreferrer' }, activeJob.result.releaseUrl)),
              h('div', null, h('span', null, C.rawUrl), h('a', { href: activeJob.result.rawIndexUrl, target: '_blank', rel: 'noopener noreferrer' }, activeJob.result.rawIndexUrl)),
              h('div', null, h('span', null, C.sourceCommit), h('code', null, String(activeJob.result.sourceCommit || '').slice(0, 12))),
              h('div', null, h('span', null, C.indexCommit), h('code', null, String(activeJob.result.indexCommit || '').slice(0, 12))),
              h('div', null, h('span', null, C.sha), h('code', { className: 'pf-pub-hash' }, activeJob.result.artifacts?.sha256 || '—')),
              h('div', { className: 'pf-pub-result-wide' }, h('span', null, C.tarball), h('code', null, activeJob.result.artifacts?.tarball || '—')),
            ),
          ) : null,
          activeJob.status === 'failed' ? h('div', { className: 'pf-pub-failure' },
            h('strong', null, h(Icon, { name: 'alert', size: 15 }), C.failedTitle),
            h('dl', null,
              h('dt', null, C.failedStep), h('dd', null, activeJob.error?.step || activeJob.phase || '—'),
              h('dt', null, C.failedReason), h('dd', null, activeJob.error?.message || C.genericError),
            ),
            activeJob.artifacts?.directory ? h('p', null, C.keptArtifacts + '：', h('code', null, activeJob.artifacts.directory)) : null,
            h('p', null, C.rollbackNote),
          ) : null,
        ) : (!plan && !error ? h('div', { className: 'pf-pub-empty-hero' }, h(Icon, { name: 'rocket', size: 19 }), h('span', null, C.noSelection)) : null),
      );
    }

    // ────────────────────────────────────────────────────────────────────────
    // 10. Root panel: tabs, persistence, notices
    // ────────────────────────────────────────────────────────────────────────

    const TABS = [
      { id: 'composer', icon: 'spark', label: 'tabCompose' },
      { id: 'blueprints', icon: 'book', label: 'tabBlueprints', badge: '04' },
      { id: 'audit', icon: 'shield', label: 'tabAudit' },
      { id: 'journal', icon: 'file', label: 'tabJournal' },
      { id: 'publish', icon: 'rocket', label: 'tabPublish' },
    ];

    function ForgePanel({ t }) {
      const initial = useMemo(() => {
        const loaded = loadState();
        return { ...loaded.state, storageOk: loaded.storageOk };
      }, []);
      const [state, setState] = useState(initial);
      const [notice, setNotice] = useState('');
      const [reportNotice, setReportNotice] = useState('');
      const lang = t('lang') === 'en' ? 'en' : 'zh';
      const storageOk = state.storageOk !== false;

      useEffect(() => {
        const ok = persistState({ ...state, storageOk: true });
        if (ok !== storageOk) setState((previous) => ({ ...previous, storageOk: ok }));
      }, [state.brief, state.shape, state.cua, state.constraints, state.checks, state.favorites, state.tab]);

      const update = (patch) => {
        setState((previous) => ({ ...previous, ...patch, storageOk: previous.storageOk }));
        setNotice('');
      };
      const resetComposer = () => {
        setState((previous) => ({ ...previous, brief: '', shape: DEFAULT_STATE.shape, cua: DEFAULT_STATE.cua, constraints: '', storageOk: previous.storageOk }));
      };
      const toggleCheck = (id) => {
        setState((previous) => {
          const next = { ...(previous.checks || {}) };
          if (next[id] === true) delete next[id]; else next[id] = true;
          return { ...previous, checks: next, storageOk: previous.storageOk };
        });
      };
      const resetChecks = () => setState((previous) => ({ ...previous, checks: {}, storageOk: previous.storageOk }));
      const toggleGroup = (ids, value) => {
        setState((previous) => {
          const next = { ...(previous.checks || {}) };
          for (const id of ids) {
            if (value) next[id] = true; else delete next[id];
          }
          return { ...previous, checks: next, storageOk: previous.storageOk };
        });
        setReportNotice('');
      };
      const toggleFavorite = (id) => {
        setState((previous) => {
          const next = { ...(previous.favorites || {}) };
          if (next[id] === true) delete next[id]; else next[id] = true;
          return { ...previous, favorites: next, storageOk: previous.storageOk };
        });
      };
      const selectTab = (tab) => {
        setState((previous) => ({ ...previous, tab, storageOk: previous.storageOk }));
        setNotice('');
        setReportNotice('');
      };
      const useBlueprint = (blueprint) => {
        setState((previous) => ({
          ...previous,
          tab: 'composer',
          brief: pick(blueprint.brief, lang),
          shape: blueprint.shape,
          cua: blueprint.cua,
          constraints: pick(blueprint.constraints, lang),
          storageOk: previous.storageOk,
        }));
        setNotice('blueprint');
        window.setTimeout(() => {
          const input = document.getElementById('pf-brief');
          if (input && typeof input.focus === 'function') input.focus();
        }, 0);
      };

      const onTabKeyDown = (event, index) => {
        const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        let next = index;
        if (event.key === 'ArrowRight') next = (index + 1) % TABS.length;
        else if (event.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = TABS.length - 1;
        selectTab(TABS[next].id);
        const target = document.getElementById('pf-tab-' + TABS[next].id);
        if (target && typeof target.focus === 'function') target.focus();
      };

      const checkedCount = CHECK_IDS.reduce((count, id) => count + (state.checks && state.checks[id] === true ? 1 : 0), 0);

      return h('section', { className: 'pf-shell', 'aria-label': t('heroKicker') },
        h('style', null, CSS + PUBLISHER_CSS),
        h('div', { className: 'pf-hero' },
          h('div', { className: 'pf-hero-copy' },
            h('div', { className: 'pf-kicker-row' },
              h('span', { className: 'pf-kicker' }, h('span', { className: 'pf-kicker-mark', 'aria-hidden': 'true' }, h(Icon, { name: 'spark', size: 12, strokeWidth: 2 })), t('heroKicker')),
              h('span', { className: 'pf-kicker-sep', 'aria-hidden': 'true' }),
              h('span', { className: 'pf-kicker-sub' }, 'PRESET BUNDLE · v' + FORGE_VERSION),
            ),
            h('h2', { className: 'pf-hero-title' },
              t('heroHeadA'), h('br', null),
              h('span', { className: 'pf-accent' }, t('heroHeadAccent')), t('heroHeadB'),
            ),
            h('p', { className: 'pf-hero-lead' }, t('heroLead')),
            h('div', { className: 'pf-pills' },
              h('span', { className: 'pf-pill' }, h(Icon, { name: 'shield', size: 12 }), t('pillLocal')),
              h('span', { className: 'pf-pill' }, h(Icon, { name: 'book', size: 12 }), t('pillBilingual')),
              h('span', { className: 'pf-pill' }, h(Icon, { name: 'palette', size: 12 }), t('pillTheme')),
            ),
          ),
          h(Emblem, null),
        ),

        h('div', { className: 'pf-route', role: 'group', 'aria-label': t('routeLabel') },
          [
            ['spark', 'routeIdea', '01'],
            ['file', 'routeBrief', '02'],
            ['monitor', 'routeProof', '03'],
            ['shield', 'routeShip', '04'],
          ].map(([icon, key, number], index) => h('div', { key, className: 'pf-route-step' },
            h('span', { className: 'pf-route-node' }, h(Icon, { name: icon, size: 15 })),
            h('span', { className: 'pf-route-copy' }, h('em', null, number), h('strong', null, t(key))),
            index < 3 ? h('span', { className: 'pf-route-link', 'aria-hidden': 'true' }, h('i', null), h(Icon, { name: 'arrow', size: 13 })) : null,
          )),
        ),

        h('div', { className: 'pf-tabbar' },
          h('div', { className: 'pf-tabs', role: 'tablist', 'aria-label': t('tabsAria') }, TABS.map((tab, index) => {
            const selected = state.tab === tab.id;
            return h('button', {
              key: tab.id, type: 'button', id: 'pf-tab-' + tab.id, role: 'tab', className: 'pf-tab',
              'aria-selected': selected, 'aria-controls': 'pf-panel-' + (tab.id === 'composer' ? 'compose' : tab.id),
              tabIndex: selected ? 0 : -1, onClick: () => selectTab(tab.id), onKeyDown: (event) => onTabKeyDown(event, index),
            },
              h('span', { className: 'pf-tab-icon' }, h(Icon, { name: tab.icon, size: 15 })),
              h('span', null, t(tab.label)),
              tab.id === 'blueprints' ? h('span', { className: 'pf-tab-count' }, '04') : null,
              tab.id === 'audit' ? h('span', { className: 'pf-tab-count', 'data-nonzero': checkedCount > 0 }, checkedCount + '/' + CHECK_TOTAL) : null,
              tab.id === 'journal' ? h('span', { className: 'pf-tab-count' }, 'MD') : null,
              tab.id === 'publish' ? h('span', { className: 'pf-tab-count', 'data-hot': true }, 'NEW') : null,
            );
          })),
          h('span', { className: 'pf-tab-note', 'aria-hidden': 'true' }, h('span', { className: 'pf-live-dot' }), 'FORGE / LOCAL STUDIO'),
        ),

        h('div', { className: 'pf-view', key: state.tab },
          state.tab === 'composer' ? h(Composer, { t, lang, state, update, resetComposer, notice, setNotice })
            : state.tab === 'blueprints' ? h(Blueprints, { t, lang, useBlueprint, favorites: state.favorites, onToggleFavorite: toggleFavorite })
              : state.tab === 'journal' ? h(Journal, { lang })
                : state.tab === 'publish' ? h(Publisher, { lang })
                : h(Checklist, { t, lang, state, toggleCheck, resetChecks, onToggleGroup: toggleGroup, notify: setReportNotice, notice: reportNotice }),
        ),

        h('footer', { className: 'pf-footer' },
          h('span', { className: 'pf-footer-brand' }, h(Icon, { name: 'spark', size: 11, strokeWidth: 2 }), 'DSH PLUGIN FORGE · v' + FORGE_VERSION),
          h('span', null, t('footerRight')),
        ),
      );
    }

    // ────────────────────────────────────────────────────────────────────────
    // 10. Scoped styles. Surfaces and controls inherit DSH theme tokens;
    //     fixed colours are reserved for illustration and accent decoration.
    // ────────────────────────────────────────────────────────────────────────

    const CSS = `
.pf-shell{--pf-ink:var(--dsw-alias-label-primary,#eef1fb);--pf-muted:var(--dsw-alias-label-secondary,#9aa6bc);--pf-bg:var(--dsw-alias-bg-base,#11131b);--pf-panel:var(--dsw-alias-bg-layer-1,#1a1d29);--pf-panel2:var(--dsw-alias-bg-layer-2,#212538);--pf-border:var(--dsw-alias-border-l2,rgba(255,255,255,.15));--pf-border-soft:var(--dsw-alias-border-l1,rgba(255,255,255,.085));--pf-focus:var(--dsw-alias-link,#9bb4ff);--pf-violet:color-mix(in srgb,#7c6cff 64%,var(--pf-ink));--pf-cyan:color-mix(in srgb,#16b9df 62%,var(--pf-ink));--pf-pink:color-mix(in srgb,#f060aa 60%,var(--pf-ink));--pf-amber:color-mix(in srgb,#f29d38 62%,var(--pf-ink));--pf-shadow:0 28px 70px -38px color-mix(in srgb,var(--pf-violet) 46%,transparent);position:relative;color:var(--pf-ink);font-family:inherit;font-size:14px;line-height:1.55;padding:10px;border:1px solid var(--pf-border-soft);border-radius:26px;background:var(--pf-bg);box-shadow:var(--pf-shadow);overflow:hidden;isolation:isolate;-webkit-font-smoothing:antialiased;text-align:left;}
.pf-shell *,.pf-shell *::before,.pf-shell *::after{box-sizing:border-box;}
.pf-shell h2,.pf-shell h3,.pf-shell h4,.pf-shell p,.pf-shell ol,.pf-shell ul{margin:0;padding:0;}
.pf-shell button,.pf-shell textarea{font-family:inherit;}
.pf-shell button{-webkit-tap-highlight-color:transparent;}
.pf-shell button:focus-visible,.pf-shell textarea:focus-visible,.pf-shell .pf-prompt:focus-visible{outline:2px solid var(--pf-focus);outline-offset:2px;}
.pf-hero{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 226px;align-items:center;gap:12px;min-height:244px;padding:29px 31px 28px;border:1px solid var(--pf-border-soft);border-radius:19px;overflow:hidden;background:radial-gradient(120% 160% at 100% 0%,color-mix(in srgb,var(--pf-cyan) 18%,transparent),transparent 52%),radial-gradient(95% 140% at 78% 110%,color-mix(in srgb,var(--pf-pink) 15%,transparent),transparent 56%),linear-gradient(132deg,color-mix(in srgb,var(--pf-violet) 27%,var(--pf-panel)) 0%,var(--pf-panel) 49%,color-mix(in srgb,var(--pf-cyan) 12%,var(--pf-panel)) 100%);}
.pf-hero::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(color-mix(in srgb,var(--pf-ink) 5%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--pf-ink) 5%,transparent) 1px,transparent 1px);background-size:34px 34px;mask-image:linear-gradient(100deg,transparent 18%,#000 100%);opacity:.62;}
.pf-hero::after{content:"";position:absolute;width:340px;height:340px;right:-120px;top:-200px;border-radius:50%;border:1px solid color-mix(in srgb,var(--pf-cyan) 24%,transparent);pointer-events:none;box-shadow:0 0 0 38px color-mix(in srgb,var(--pf-violet) 5%,transparent),0 0 0 78px color-mix(in srgb,var(--pf-violet) 3%,transparent);}
.pf-hero-copy{position:relative;z-index:1;min-width:0;animation:pf-rise .5s cubic-bezier(.2,.7,.2,1) both;}
.pf-kicker-row{display:flex;align-items:center;flex-wrap:wrap;gap:9px;}
.pf-kicker{display:inline-flex;align-items:center;gap:6px;font:650 10.5px/1.3 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.17em;color:var(--pf-ink);text-transform:uppercase;}
.pf-kicker-mark{display:inline-grid;place-items:center;color:var(--pf-cyan);}
.pf-kicker-sep{width:1px;height:11px;background:var(--pf-border);}
.pf-kicker-sub{font:550 10px/1.3 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.1em;color:var(--pf-muted);}
.pf-hero-title{margin:15px 0 11px !important;font-size:clamp(27px,3.25vw,39px);font-weight:760;line-height:1.24;letter-spacing:-.025em;text-wrap:balance;color:var(--pf-ink);}
.pf-accent{background:linear-gradient(102deg,var(--pf-cyan) 0%,var(--pf-violet) 48%,var(--pf-pink) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;}
.pf-hero-lead{max-width:640px;margin:0 0 17px !important;font-size:13.5px;line-height:1.78;color:color-mix(in srgb,var(--pf-ink) 78%,var(--pf-muted));}
.pf-pills{display:flex;flex-wrap:wrap;gap:7px;}
.pf-pill{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--pf-border-soft);border-radius:999px;background:color-mix(in srgb,var(--pf-panel) 56%,transparent);color:var(--pf-muted);font-size:11px;line-height:1.4;font-weight:520;backdrop-filter:blur(6px);}
.pf-pill svg{color:var(--pf-cyan);flex:none;}
.pf-hero-art{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:100%;height:204px;animation:pf-rise .6s .06s cubic-bezier(.2,.7,.2,1) both;}
.pf-hero-art::before{content:"";position:absolute;width:154px;height:154px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--pf-violet) 48%,transparent),transparent 70%);filter:blur(7px);animation:pf-breathe 6s ease-in-out infinite;pointer-events:none;}
.pf-emblem{position:relative;width:230px;height:210px;max-width:100%;overflow:visible;filter:drop-shadow(0 22px 22px rgba(5,8,24,.34)) drop-shadow(0 0 18px color-mix(in srgb,var(--pf-violet) 32%,transparent));}
.pf-orbit{transform-box:view-box;transform-origin:120px 110px;}
.pf-orbit-back{animation:pf-spin 34s linear infinite;}
.pf-orbit-mid{animation:pf-spin-rev 27s linear infinite;}
.pf-core{transform-box:fill-box;transform-origin:center;animation:pf-float 6.4s ease-in-out infinite;}
.pf-spark-main{transform-box:fill-box;transform-origin:center;animation:pf-twinkle 3.8s ease-in-out infinite;}
.pf-tabbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 7px 13px;}
.pf-tabs{display:inline-flex;align-items:center;gap:3px;padding:5px;border:1px solid var(--pf-border-soft);border-radius:16px;background:var(--pf-panel);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 4%,transparent);}
.pf-tab{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:38px;padding:8px 14px;border:1px solid transparent;border-radius:11px;background:transparent;color:var(--pf-muted);font-size:12.5px;font-weight:620;line-height:1.3;white-space:nowrap;cursor:pointer;transition:color .18s ease,background .18s ease,border-color .18s ease,box-shadow .18s ease,transform .18s ease;}
.pf-tab:hover{color:var(--pf-ink);background:color-mix(in srgb,var(--pf-ink) 5%,transparent);}
.pf-tab:active{transform:scale(.985);}
.pf-tab[aria-selected="true"]{color:var(--pf-ink);border-color:color-mix(in srgb,var(--pf-violet) 36%,var(--pf-border-soft));background:linear-gradient(135deg,color-mix(in srgb,var(--pf-violet) 18%,var(--pf-panel2)),color-mix(in srgb,var(--pf-cyan) 7%,var(--pf-panel2)));box-shadow:0 8px 20px -14px color-mix(in srgb,var(--pf-violet) 66%,transparent),inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 9%,transparent);}
.pf-tab-icon{display:inline-flex;color:color-mix(in srgb,var(--pf-muted) 92%,var(--pf-ink));transition:color .18s ease,transform .25s ease;}
.pf-tab[aria-selected="true"] .pf-tab-icon{color:var(--pf-cyan);transform:translateY(-1px);}
.pf-tab-count{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:18px;padding:0 6px;border:1px solid var(--pf-border-soft);border-radius:999px;background:color-mix(in srgb,var(--pf-ink) 4%,transparent);color:var(--pf-muted);font:600 9.5px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.02em;}
.pf-tab[aria-selected="true"] .pf-tab-count{color:var(--pf-ink);border-color:color-mix(in srgb,var(--pf-cyan) 25%,transparent);background:color-mix(in srgb,var(--pf-cyan) 9%,transparent);}
.pf-tab-count[data-nonzero="true"]{color:var(--pf-cyan);border-color:color-mix(in srgb,var(--pf-cyan) 30%,transparent);}
.pf-tab-note{display:inline-flex;align-items:center;gap:7px;padding-right:5px;color:var(--pf-muted);font:550 9.5px/1.3 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.11em;white-space:nowrap;}
.pf-live-dot{width:5px;height:5px;border-radius:50%;background:var(--pf-cyan);box-shadow:0 0 0 3px color-mix(in srgb,var(--pf-cyan) 15%,transparent);}
.pf-view{min-height:380px;}
.pf-panel{animation:pf-fade .28s ease both;}
.pf-card{position:relative;background:var(--pf-panel);border:1px solid var(--pf-border-soft);border-radius:18px;box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 4%,transparent);}
.pf-form{padding:24px 24px 25px;min-width:0;}
.pf-eyebrow{margin:0 !important;color:var(--pf-muted);font:600 9.5px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.13em;text-transform:uppercase;}
.pf-h3{margin:7px 0 7px !important;color:var(--pf-ink);font-size:21px;font-weight:700;line-height:1.35;letter-spacing:-.018em;text-wrap:balance;}
.pf-lead{max-width:630px;margin:0 0 18px !important;color:var(--pf-muted);font-size:12.5px;line-height:1.75;}
.pf-field{margin-top:18px;min-width:0;}
.pf-form>.pf-field:first-of-type{margin-top:20px;}
.pf-label-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:7px;flex-wrap:wrap;}
.pf-label{display:inline-flex;align-items:center;gap:7px;color:var(--pf-ink);font-size:12.5px;font-weight:650;line-height:1.4;}
.pf-step-dot{display:inline-grid;place-items:center;min-width:20px;height:18px;padding:0 4px;border-radius:6px;background:color-mix(in srgb,var(--pf-violet) 13%,transparent);color:var(--pf-cyan);font:650 8.5px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.04em;}
.pf-count{color:var(--pf-muted);font:500 10px/1.3 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.01em;}
.pf-count-soft{font:inherit;font-size:10.5px;letter-spacing:0;text-align:right;}
.pf-badge-soft{display:inline-flex;align-items:center;height:19px;padding:0 7px;border-radius:999px;border:1px solid var(--pf-border-soft);background:color-mix(in srgb,var(--pf-ink) 3%,transparent);color:var(--pf-muted);font:500 9.5px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.04em;}
.pf-hint{display:block;margin:0 0 7px;color:var(--pf-muted);font-size:11px;line-height:1.6;}
.pf-textarea{display:block;width:100%;min-height:104px;padding:11px 12px;resize:vertical;border:1px solid var(--pf-border);border-radius:12px;background:var(--pf-bg);color:var(--pf-ink);font-size:12.5px;line-height:1.72;outline:none;transition:border-color .18s ease,box-shadow .18s ease,background .18s ease;}
.pf-textarea-small{min-height:66px;}
.pf-textarea::placeholder{color:color-mix(in srgb,var(--pf-muted) 72%,transparent);}
.pf-textarea:hover{border-color:color-mix(in srgb,var(--pf-ink) 22%,var(--pf-border));}
.pf-textarea:focus{border-color:color-mix(in srgb,var(--pf-violet) 72%,var(--pf-border));box-shadow:0 0 0 3px color-mix(in srgb,var(--pf-violet) 17%,transparent);background:color-mix(in srgb,var(--pf-violet) 3%,var(--pf-bg));}
.pf-examples-label{margin:12px 0 6px !important;color:var(--pf-muted);font-size:10.5px;line-height:1.5;}
.pf-examples{display:flex;flex-wrap:wrap;gap:6px;}
.pf-example{appearance:none;display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border:1px solid var(--pf-border-soft);border-radius:999px;background:color-mix(in srgb,var(--pf-ink) 2.5%,transparent);color:var(--pf-muted);font-size:11px;line-height:1.5;font-weight:520;cursor:pointer;transition:color .16s ease,border-color .16s ease,background .16s ease,transform .16s ease;}
.pf-example svg{color:var(--pf-tone);flex:none;}
.pf-example:hover{color:var(--pf-ink);border-color:color-mix(in srgb,var(--pf-tone) 42%,var(--pf-border));background:color-mix(in srgb,var(--pf-tone) 8%,transparent);transform:translateY(-1px);}
.pf-example:active{transform:translateY(0) scale(.985);}
.pf-tone-cyan{--pf-tone:var(--pf-cyan);}
.pf-tone-violet{--pf-tone:var(--pf-violet);}
.pf-tone-amber{--pf-tone:var(--pf-amber);}
.pf-tone-rose{--pf-tone:var(--pf-pink);}
.pf-shapes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
.pf-shape{appearance:none;position:relative;display:flex;align-items:center;gap:10px;width:100%;min-width:0;min-height:66px;padding:11px 24px 11px 11px;text-align:left;border:1px solid var(--pf-border-soft);border-radius:13px;background:color-mix(in srgb,var(--pf-panel2) 48%,transparent);color:var(--pf-ink);font-size:inherit;line-height:inherit;cursor:pointer;transition:border-color .18s ease,background .18s ease,transform .18s ease,box-shadow .18s ease;}
.pf-shape:hover{border-color:color-mix(in srgb,var(--pf-tone) 40%,var(--pf-border-soft));transform:translateY(-1px);}
.pf-shape:active{transform:translateY(0) scale(.992);}
.pf-shape[aria-checked="true"]{border-color:color-mix(in srgb,var(--pf-tone) 60%,var(--pf-border));background:linear-gradient(135deg,color-mix(in srgb,var(--pf-tone) 14%,var(--pf-panel2)),color-mix(in srgb,var(--pf-violet) 7%,var(--pf-panel2)));box-shadow:0 10px 24px -20px color-mix(in srgb,var(--pf-tone) 62%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--pf-tone) 13%,transparent);}
.pf-shape-icon{display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:10px;border:1px solid color-mix(in srgb,var(--pf-tone) 19%,transparent);background:color-mix(in srgb,var(--pf-tone) 11%,transparent);color:var(--pf-tone);transition:background .18s ease,color .18s ease,box-shadow .18s ease;}
.pf-shape[aria-checked="true"] .pf-shape-icon{background:var(--pf-tone);border-color:transparent;color:var(--pf-bg);box-shadow:0 5px 14px -8px color-mix(in srgb,var(--pf-tone) 80%,transparent);}
.pf-shape-text{display:block;min-width:0;}
.pf-shape-name{display:block;color:var(--pf-ink);font-size:12px;font-weight:650;line-height:1.4;}
.pf-shape-desc{display:block;margin-top:2px;color:var(--pf-muted);font-size:10px;line-height:1.5;}
.pf-shape-check{position:absolute;top:8px;right:8px;display:grid;place-items:center;width:16px;height:16px;border-radius:50%;background:var(--pf-tone);color:var(--pf-bg);box-shadow:0 3px 8px -3px color-mix(in srgb,var(--pf-tone) 70%,transparent);}
.pf-switch-card{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:19px;padding:12px 13px;border:1px solid var(--pf-border-soft);border-radius:13px;background:linear-gradient(135deg,color-mix(in srgb,var(--pf-violet) 7%,transparent),color-mix(in srgb,var(--pf-cyan) 4%,transparent));}
.pf-switch-copy{display:flex;align-items:flex-start;gap:9px;min-width:0;}
.pf-switch-icon{display:grid;place-items:center;flex:none;width:29px;height:29px;border-radius:9px;border:1px solid color-mix(in srgb,var(--pf-cyan) 16%,transparent);background:color-mix(in srgb,var(--pf-cyan) 7%,transparent);color:var(--pf-cyan);}
.pf-switch-title{display:block;margin-bottom:2px;color:var(--pf-ink);font-size:12px;font-weight:650;line-height:1.45;}
.pf-switch-desc{display:block;color:var(--pf-muted);font-size:10.5px;line-height:1.6;}
.pf-switch{appearance:none;position:relative;flex:none;width:40px;height:23px;padding:0;border:1px solid var(--pf-border);border-radius:999px;background:color-mix(in srgb,var(--pf-ink) 9%,var(--pf-panel));cursor:pointer;transition:background .2s ease,border-color .2s ease,box-shadow .2s ease;}
.pf-switch::after{content:"";position:absolute;top:2px;left:2px;width:17px;height:17px;border-radius:50%;background:var(--pf-muted);box-shadow:0 2px 5px rgba(0,0,0,.28);transition:transform .2s cubic-bezier(.2,.8,.2,1),background .2s ease;}
.pf-switch[aria-checked="true"]{border-color:transparent;background:linear-gradient(100deg,var(--pf-violet),var(--pf-cyan));box-shadow:0 4px 14px -7px color-mix(in srgb,var(--pf-violet) 75%,transparent);}
.pf-switch[aria-checked="true"]::after{transform:translateX(17px);background:#fff;}
.pf-preview{position:sticky;top:16px;align-self:start;overflow:hidden;min-width:0;}
.pf-preview-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:17px 18px 13px;border-bottom:1px solid var(--pf-border-soft);background:linear-gradient(135deg,color-mix(in srgb,var(--pf-violet) 11%,transparent),transparent 58%);}
.pf-preview-title{margin:5px 0 0 !important;color:var(--pf-ink);font-size:16px;font-weight:700;line-height:1.35;letter-spacing:-.012em;}
.pf-savepill{display:inline-flex;align-items:center;gap:5px;flex:none;max-width:190px;padding:4px 8px;border:1px solid color-mix(in srgb,var(--pf-cyan) 20%,transparent);border-radius:999px;background:color-mix(in srgb,var(--pf-cyan) 6%,transparent);color:var(--pf-muted);font-size:9.5px;line-height:1.45;white-space:nowrap;}
.pf-savepill svg{color:var(--pf-cyan);flex:none;}
.pf-savepill[data-ok="false"]{border-color:color-mix(in srgb,var(--pf-amber) 32%,transparent);background:color-mix(in srgb,var(--pf-amber) 8%,transparent);white-space:normal;}
.pf-savepill[data-ok="false"] svg{color:var(--pf-amber);}
.pf-readiness{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;padding:12px 18px 7px;color:var(--pf-muted);font-size:10.5px;line-height:1.5;}
.pf-ready-label{letter-spacing:.04em;text-transform:uppercase;font-weight:600;font-size:9.5px;}
.pf-ready-value{color:var(--pf-muted);}
.pf-ready-value strong{color:var(--pf-ink);font:650 11px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;}
.pf-meter{height:4px;margin:0 18px 12px;border-radius:999px;background:color-mix(in srgb,var(--pf-ink) 8%,transparent);overflow:hidden;}
.pf-meter-fill{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--pf-cyan),var(--pf-violet) 60%,var(--pf-pink));transition:width .32s cubic-bezier(.2,.7,.2,1);}
.pf-prompt{max-height:410px;margin:0 12px;padding:14px 14px 18px;overflow:auto;border:1px solid var(--pf-border-soft);border-radius:12px;background:var(--pf-bg);color:color-mix(in srgb,var(--pf-ink) 88%,var(--pf-muted));font:500 11.5px/1.8 ui-monospace,SFMono-Regular,Consolas,"Microsoft YaHei UI",monospace;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:2;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--pf-ink) 18%,transparent) transparent;}
.pf-prompt::-webkit-scrollbar{width:7px;}
.pf-prompt::-webkit-scrollbar-thumb{border-radius:999px;background:color-mix(in srgb,var(--pf-ink) 16%,transparent);}
.pf-prompt::-webkit-scrollbar-track{background:transparent;}
.pf-line{min-height:1.05em;}
.pf-line-h1{font-size:13px;font-weight:750;letter-spacing:-.01em;line-height:1.7;background:linear-gradient(90deg,var(--pf-cyan),var(--pf-violet) 70%);-webkit-background-clip:text;background-clip:text;color:transparent;width:fit-content;max-width:100%;}
.pf-line-h2{margin-top:7px;color:var(--pf-ink);font-weight:700;font-size:11.5px;}
.pf-line-quote{color:var(--pf-muted);font-style:italic;}
.pf-line-check{color:var(--pf-ink);}
.pf-line-li{color:color-mix(in srgb,var(--pf-ink) 88%,var(--pf-muted));}
.pf-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:14px 16px 8px;}
.pf-btn-primary,.pf-btn-ghost,.pf-btn-quiet{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:35px;padding:7px 11px;border-radius:10px;font-size:11.5px;font-weight:650;line-height:1.3;cursor:pointer;transition:transform .16s ease,box-shadow .16s ease,background .16s ease,border-color .16s ease,color .16s ease,opacity .16s ease;}
.pf-btn-primary{padding:8px 13px;border:1px solid rgba(255,255,255,.28);background:linear-gradient(120deg,#8be9ff 0%,#a99cff 55%,#ffacd8 100%);color:#0b1020;box-shadow:0 12px 24px -16px rgba(124,108,255,.8);}
.pf-btn-primary:hover{transform:translateY(-1px);box-shadow:0 14px 28px -15px color-mix(in srgb,var(--pf-violet) 86%,transparent);opacity:.94;}
.pf-btn-primary:active{transform:translateY(0) scale(.985);}
.pf-btn-ghost{border:1px solid var(--pf-border);background:color-mix(in srgb,var(--pf-ink) 3%,transparent);color:var(--pf-ink);}
.pf-btn-ghost:hover{border-color:color-mix(in srgb,var(--pf-cyan) 46%,var(--pf-border));background:color-mix(in srgb,var(--pf-cyan) 8%,transparent);transform:translateY(-1px);}
.pf-btn-ghost:active{transform:translateY(0) scale(.985);}
.pf-btn-quiet{padding:7px 9px;border:1px solid transparent;background:transparent;color:var(--pf-muted);}
.pf-btn-quiet:hover:not(:disabled){color:var(--pf-ink);background:color-mix(in srgb,var(--pf-ink) 5%,transparent);}
.pf-btn-quiet:disabled{opacity:.38;cursor:not-allowed;}
.pf-btn-quiet-danger:hover:not(:disabled){color:var(--pf-pink);background:color-mix(in srgb,var(--pf-pink) 8%,transparent);}
.pf-copy-hint{display:block;padding:0 18px 12px;color:var(--pf-muted);font-size:10px;line-height:1.6;}
.pf-notice{display:flex;align-items:flex-start;gap:7px;margin:0 14px 15px;padding:9px 11px;border:1px solid color-mix(in srgb,var(--pf-cyan) 24%,transparent);border-radius:10px;background:color-mix(in srgb,var(--pf-cyan) 7%,transparent);color:color-mix(in srgb,var(--pf-ink) 86%,var(--pf-muted));font-size:11px;line-height:1.6;animation:pf-fade .2s ease both;}
.pf-notice svg{flex:none;margin-top:3px;color:var(--pf-cyan);}
.pf-notice[data-tone="warn"]{border-color:color-mix(in srgb,var(--pf-amber) 32%,transparent);background:color-mix(in srgb,var(--pf-amber) 8%,transparent);}
.pf-notice[data-tone="warn"] svg{color:var(--pf-amber);}
.pf-clip{position:absolute !important;left:-10px;bottom:-10px;width:1px !important;height:1px !important;opacity:0;pointer-events:none;}
.pf-library-head{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;padding:8px 8px 17px;}
.pf-library-head .pf-h3{font-size:23px;margin:7px 0 6px !important;}
.pf-library-head .pf-lead{margin-bottom:0 !important;}
.pf-library-mark{display:inline-flex;align-items:center;gap:7px;flex:none;padding:6px 9px;border:1px solid var(--pf-border-soft);border-radius:9px;background:color-mix(in srgb,var(--pf-ink) 2.5%,transparent);color:var(--pf-muted);font:550 9px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.08em;white-space:nowrap;}
.pf-library-mark svg{color:var(--pf-violet);}
.pf-blueprints{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;}
.pf-blueprint{display:flex;flex-direction:column;min-width:0;min-height:442px;padding:21px 21px 19px;overflow:hidden;border-radius:18px;background:var(--pf-panel);}
.pf-blueprint::before{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,var(--pf-tone),transparent 82%);opacity:.9;}
.pf-blueprint::after{content:"";position:absolute;right:-78px;top:-86px;width:190px;height:190px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--pf-tone) 14%,transparent),transparent 70%);pointer-events:none;}
.pf-bp-top{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:13px;}
.pf-bp-icon{display:grid;place-items:center;flex:none;width:43px;height:43px;border:1px solid color-mix(in srgb,var(--pf-tone) 26%,transparent);border-radius:13px;background:color-mix(in srgb,var(--pf-tone) 12%,transparent);color:var(--pf-tone);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 14%,transparent);}
.pf-bp-tag{display:inline-flex;align-items:center;padding:4px 8px;border:1px solid color-mix(in srgb,var(--pf-tone) 20%,transparent);border-radius:999px;background:color-mix(in srgb,var(--pf-tone) 7%,transparent);color:var(--pf-tone);font:600 9px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.1em;white-space:nowrap;}
.pf-bp-title{position:relative;z-index:1;margin:0 0 7px !important;color:var(--pf-ink);font-size:19px;font-weight:720;line-height:1.35;letter-spacing:-.015em;}
.pf-bp-lead{position:relative;z-index:1;min-height:42px;margin:0 0 12px !important;color:var(--pf-muted);font-size:12px;line-height:1.72;}
.pf-bp-meta{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:15px;}
.pf-chip{display:inline-flex;align-items:center;padding:3px 7px;border:1px solid var(--pf-border-soft);border-radius:6px;background:color-mix(in srgb,var(--pf-ink) 2.5%,transparent);color:var(--pf-muted);font-size:9.5px;line-height:1.5;white-space:nowrap;}
.pf-chip-index{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.03em;}
.pf-bp-sublabel{margin:0 0 6px !important;color:var(--pf-muted);font:600 9px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.11em;text-transform:uppercase;}
.pf-bp-steps{display:grid;gap:6px;margin:0 0 13px !important;list-style:none;}
.pf-bp-step{display:flex;align-items:flex-start;gap:8px;color:color-mix(in srgb,var(--pf-ink) 87%,var(--pf-muted));font-size:11.5px;line-height:1.65;}
.pf-step-num{display:grid;place-items:center;flex:none;width:18px;height:18px;margin-top:1px;border-radius:6px;background:color-mix(in srgb,var(--pf-tone) 11%,transparent);color:var(--pf-tone);font:700 9px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;}
.pf-bp-question{margin:0 0 13px;padding:9px 11px;border-left:2px solid color-mix(in srgb,var(--pf-tone) 76%,transparent);border-radius:0 9px 9px 0;background:color-mix(in srgb,var(--pf-tone) 6%,transparent);color:color-mix(in srgb,var(--pf-ink) 90%,var(--pf-muted));font-size:11px;line-height:1.65;}
.pf-bp-question>span{display:block;margin-bottom:2px;color:var(--pf-tone);font:600 9px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.06em;}
.pf-bp-files{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:15px;}
.pf-file{padding:3px 6px;border:1px solid var(--pf-border-soft);border-radius:5px;background:color-mix(in srgb,var(--pf-ink) 4%,transparent);color:var(--pf-muted);font:500 9.5px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;overflow-wrap:anywhere;}
.pf-bp-use{appearance:none;display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin-top:auto;padding:9px 11px;border:1px solid var(--pf-border);border-radius:11px;background:color-mix(in srgb,var(--pf-ink) 2.5%,transparent);color:var(--pf-ink);font-size:11.5px;font-weight:650;line-height:1.4;text-align:left;cursor:pointer;transition:border-color .18s ease,background .18s ease,transform .18s ease;position:relative;z-index:1;}
.pf-bp-use svg{flex:none;transition:transform .18s ease;}
.pf-bp-use:hover{border-color:color-mix(in srgb,var(--pf-tone) 56%,var(--pf-border));background:color-mix(in srgb,var(--pf-tone) 9%,transparent);transform:translateY(-1px);}
.pf-bp-use:hover svg{transform:translateX(3px);}
.pf-bp-use:active{transform:translateY(0) scale(.993);}
.pf-audit{display:grid;grid-template-columns:282px minmax(0,1fr);align-items:start;gap:13px;}
.pf-audit-aside{position:sticky;top:16px;padding:22px 20px 18px;overflow:hidden;background:radial-gradient(125% 110% at 0% 0%,color-mix(in srgb,var(--pf-violet) 18%,transparent),transparent 57%),var(--pf-panel);min-width:0;}
.pf-audit-aside .pf-h3{font-size:23px;margin:7px 0 8px !important;}
.pf-audit-aside .pf-lead{margin-bottom:18px !important;}
.pf-ring-wrap{display:flex;align-items:center;gap:15px;}
.pf-ring{position:relative;display:grid;place-items:center;flex:none;width:108px;height:108px;border-radius:50%;background:conic-gradient(var(--pf-cyan) 0deg,var(--pf-violet) var(--pf-deg,0deg),color-mix(in srgb,var(--pf-ink) 8%,transparent) var(--pf-deg,0deg));box-shadow:0 10px 30px -18px color-mix(in srgb,var(--pf-violet) 76%,transparent);}
.pf-ring::before{content:"";position:absolute;inset:7px;border-radius:50%;background:var(--pf-panel);box-shadow:inset 0 0 0 1px var(--pf-border-soft);}
.pf-ring-inner{position:relative;z-index:1;text-align:center;line-height:1;}
.pf-ring-num{display:block;color:var(--pf-ink);font:700 30px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:-.06em;}
.pf-ring-total{display:block;margin-top:6px;color:var(--pf-muted);font:500 9.5px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.04em;}
.pf-audit-caption{display:flex;flex-direction:column;gap:4px;min-width:0;}
.pf-audit-progress{color:var(--pf-muted);font-size:10px;line-height:1.5;}
.pf-audit-percent{color:var(--pf-ink);font:700 26px/1.1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:-.05em;}
.pf-audit-state{display:flex;align-items:flex-start;gap:8px;margin-top:17px;padding:10px 11px;border:1px solid var(--pf-border-soft);border-radius:11px;background:color-mix(in srgb,var(--pf-ink) 2.5%,transparent);}
.pf-status-orb{display:grid;place-items:center;flex:none;width:25px;height:25px;border-radius:8px;background:color-mix(in srgb,var(--pf-cyan) 10%,transparent);color:var(--pf-cyan);}
.pf-audit-state[data-level="3"] .pf-status-orb{background:color-mix(in srgb,var(--pf-amber) 12%,transparent);color:var(--pf-amber);}
.pf-audit-state[data-level="4"] .pf-status-orb{background:color-mix(in srgb,var(--pf-cyan) 16%,transparent);color:var(--pf-cyan);}
.pf-status-title{display:block;margin-bottom:2px;color:var(--pf-ink);font-size:11px;font-weight:650;line-height:1.45;}
.pf-status-desc{margin:0 !important;color:var(--pf-muted);font-size:10.5px;line-height:1.65;}
.pf-audit-actions{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-top:13px;}
.pf-audit-actions .pf-savepill{max-width:100%;white-space:normal;}
.pf-audit-actions .pf-btn-quiet{min-height:29px;padding:5px 7px;font-size:10px;}
.pf-checklist{display:grid;gap:11px;min-width:0;}
.pf-group{padding:17px 17px 13px;}
.pf-group-head{display:flex;align-items:flex-start;gap:10px;margin-bottom:8px;}
.pf-group-icon{display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:10px;border:1px solid color-mix(in srgb,var(--pf-tone) 19%,transparent);background:color-mix(in srgb,var(--pf-tone) 10%,transparent);color:var(--pf-tone);}
.pf-group-titlewrap{min-width:0;flex:1;}
.pf-group-title{margin:0 !important;color:var(--pf-ink);font-size:13.5px;font-weight:680;line-height:1.45;}
.pf-group-desc{margin:2px 0 0 !important;color:var(--pf-muted);font-size:10.5px;line-height:1.6;}
.pf-group-count{display:inline-flex;align-items:center;justify-content:center;flex:none;min-width:34px;height:21px;padding:0 6px;border:1px solid var(--pf-border-soft);border-radius:999px;background:color-mix(in srgb,var(--pf-ink) 3%,transparent);color:var(--pf-muted);font:600 9.5px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;}
.pf-check-list{display:grid;gap:2px;}
.pf-check{appearance:none;display:flex;align-items:flex-start;gap:10px;width:100%;padding:8px 8px;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--pf-ink);font-size:inherit;line-height:inherit;text-align:left;cursor:pointer;transition:background .16s ease,border-color .16s ease;}
.pf-check:hover{background:color-mix(in srgb,var(--pf-ink) 3.5%,transparent);}
.pf-check[aria-checked="true"]{background:color-mix(in srgb,var(--pf-cyan) 5%,transparent);}
.pf-checkbox{display:grid;place-items:center;flex:none;width:18px;height:18px;margin-top:1px;border:1.5px solid color-mix(in srgb,var(--pf-ink) 26%,transparent);border-radius:6px;color:var(--pf-bg);background:transparent;transition:background .18s ease,border-color .18s ease,transform .18s ease,box-shadow .18s ease;}
.pf-check:hover .pf-checkbox{border-color:var(--pf-cyan);}
.pf-check[aria-checked="true"] .pf-checkbox{border-color:transparent;background:linear-gradient(135deg,var(--pf-cyan),var(--pf-violet));box-shadow:0 4px 12px -7px color-mix(in srgb,var(--pf-cyan) 76%,transparent);animation:pf-pop .22s ease both;}
.pf-check-copy{display:block;min-width:0;}
.pf-check-title{display:block;color:var(--pf-ink);font-size:12px;font-weight:580;line-height:1.6;transition:color .16s ease;}
.pf-check[aria-checked="true"] .pf-check-title{color:color-mix(in srgb,var(--pf-ink) 72%,var(--pf-muted));}
.pf-check-hint{display:block;margin-top:1px;color:var(--pf-muted);font-size:10.5px;line-height:1.6;}
.pf-footer{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 16px;padding:13px 9px 5px;color:var(--pf-muted);font:500 9px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.04em;}
.pf-footer-brand{display:inline-flex;align-items:center;gap:5px;color:color-mix(in srgb,var(--pf-muted) 88%,var(--pf-ink));}
.pf-footer-brand svg{color:var(--pf-violet);}
@keyframes pf-spin{to{transform:rotate(360deg);}}
@keyframes pf-spin-rev{to{transform:rotate(-360deg);}}
@keyframes pf-float{0%,100%{transform:translateY(0);}50%{transform:translateY(-6px);}}
@keyframes pf-breathe{0%,100%{transform:scale(.92);opacity:.72;}50%{transform:scale(1.1);opacity:1;}}
@keyframes pf-twinkle{0%,100%{opacity:.62;transform:scale(.88) rotate(0deg);}50%{opacity:1;transform:scale(1.08) rotate(12deg);}}
@keyframes pf-rise{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
@keyframes pf-fade{from{opacity:0;transform:translateY(3px);}to{opacity:1;transform:translateY(0);}}
@keyframes pf-pop{0%{transform:scale(.82);}65%{transform:scale(1.08);}100%{transform:scale(1);}}
@media (prefers-color-scheme:light){
  .pf-shell{--pf-shadow:0 26px 60px -36px rgba(62,52,140,.34);}
  .pf-emblem{filter:drop-shadow(0 18px 22px rgba(54,42,123,.16)) drop-shadow(0 0 14px rgba(108,92,231,.16));}
  .pf-btn-primary{box-shadow:0 12px 24px -17px rgba(59,47,130,.45);}
}
@media (max-width:900px){
  .pf-hero{grid-template-columns:minmax(0,1fr) 182px;padding:25px 24px;}
  .pf-hero-art{height:178px;}
  .pf-emblem{width:188px;height:174px;}
  .pf-editor{grid-template-columns:minmax(0,1fr);}
  .pf-preview{position:static;}
  .pf-audit{grid-template-columns:minmax(0,1fr);}
  .pf-audit-aside{position:static;}
  .pf-audit-aside{display:grid;grid-template-columns:minmax(0,1fr) 230px;column-gap:18px;align-items:center;}
  .pf-audit-aside>.pf-eyebrow,.pf-audit-aside>.pf-h3,.pf-audit-aside>.pf-lead{grid-column:1;}
  .pf-ring-wrap{grid-column:2;grid-row:1 / span 3;margin:0;justify-content:center;}
  .pf-audit-state,.pf-audit-actions{grid-column:1 / -1;}
}
@media (max-width:720px){
  .pf-hero{grid-template-columns:minmax(0,1fr) 144px;gap:4px;padding:22px 20px;min-height:222px;}
  .pf-hero-art{height:152px;}
  .pf-emblem{width:158px;height:148px;}
  .pf-hero-title{font-size:28px;margin-top:12px !important;}
  .pf-hero-lead{font-size:12.5px;}
  .pf-blueprints{grid-template-columns:minmax(0,1fr);}
  .pf-blueprint{min-height:0;}
  .pf-bp-lead{min-height:0;}
  .pf-library-mark{display:none;}
  .pf-audit-aside{display:block;}
  .pf-ring-wrap{justify-content:flex-start;margin:0 0 12px;}
}
@media (max-width:560px){
  .pf-shell{padding:7px;border-radius:21px;}
  .pf-hero{grid-template-columns:minmax(0,1fr);padding:21px 17px 19px;border-radius:16px;}
  .pf-hero-art{position:absolute;right:-34px;top:-8px;width:170px;height:170px;opacity:.36;pointer-events:none;}
  .pf-emblem{width:170px;height:158px;}
  .pf-hero-title{font-size:26px;margin-top:13px !important;max-width:90%;}
  .pf-hero-lead{max-width:94%;font-size:12.25px;margin-bottom:13px !important;}
  .pf-pills{gap:5px;}
  .pf-pill{padding:4px 8px;font-size:10px;}
  .pf-kicker-sub{display:none;}
  .pf-kicker-sep{display:none;}
  .pf-tabbar{padding:11px 3px 10px;}
  .pf-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%;padding:4px;border-radius:14px;}
  .pf-tab{padding:8px 5px;font-size:11.5px;gap:5px;min-height:40px;white-space:normal;line-height:1.25;}
  .pf-tab-icon{display:none;}
  .pf-tab-count{display:none;}
  .pf-tab-note{display:none;}
  .pf-form{padding:18px 15px 19px;}
  .pf-h3{font-size:19.5px;}
  .pf-shapes{grid-template-columns:minmax(0,1fr);}
  .pf-shape{padding-top:9px;padding-bottom:9px;}
  .pf-count-soft{display:none;}
  .pf-preview-head{padding:15px 15px 12px;flex-wrap:wrap;}
  .pf-readiness{padding:11px 15px 7px;}
  .pf-meter{margin:0 15px 11px;}
  .pf-prompt{margin:0 9px;padding:12px 12px 16px;max-height:360px;}
  .pf-actions{padding:13px 13px 7px;gap:6px;}
  .pf-actions .pf-btn-primary{flex:1 1 100%;}
  .pf-actions .pf-btn-ghost{flex:1 1 auto;}
  .pf-copy-hint{padding:0 15px 11px;}
  .pf-notice{margin:0 10px 12px;}
  .pf-library-head{padding:7px 3px 13px;}
  .pf-library-head .pf-h3{font-size:21px;}
  .pf-blueprint{padding:18px 16px 16px;}
  .pf-bp-title{font-size:18px;}
  .pf-check{padding:8px 5px;gap:8px;}
  .pf-audit-aside{padding:19px 16px 15px;}
  .pf-group{padding:15px 12px 10px;}
  .pf-group-head{gap:8px;}
  .pf-footer{justify-content:center;text-align:center;padding-top:11px;}
}
@media (prefers-reduced-motion:reduce){
  .pf-shell *,.pf-shell *::before,.pf-shell *::after{animation-duration:.001ms !important;animation-iteration-count:1 !important;transition-duration:.001ms !important;scroll-behavior:auto !important;}
  .pf-hero-copy,.pf-hero-art,.pf-panel{animation:none !important;}
}

/* ── Forge 2.0 · finish pass ───────────────────────────────────────────── */
.pf-shell{background:radial-gradient(1100px 520px at 8% -6%,color-mix(in srgb,var(--pf-violet) 11%,transparent),transparent 65%),radial-gradient(900px 480px at 100% 8%,color-mix(in srgb,var(--pf-cyan) 8%,transparent),transparent 60%),var(--pf-bg);}
.pf-hero{border-color:color-mix(in srgb,var(--pf-violet) 25%,var(--pf-border-soft));background:radial-gradient(120% 170% at 100% 0%,color-mix(in srgb,var(--pf-cyan) 23%,transparent),transparent 52%),radial-gradient(95% 140% at 78% 110%,color-mix(in srgb,var(--pf-pink) 19%,transparent),transparent 56%),radial-gradient(85% 130% at 15% 108%,color-mix(in srgb,var(--pf-violet) 22%,transparent),transparent 58%),linear-gradient(132deg,color-mix(in srgb,var(--pf-violet) 30%,var(--pf-panel)) 0%,var(--pf-panel) 48%,color-mix(in srgb,var(--pf-cyan) 14%,var(--pf-panel)) 100%);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 10%,transparent),0 34px 64px -52px color-mix(in srgb,var(--pf-violet) 72%,transparent);}
.pf-hero::before{opacity:.72;}
.pf-hero::after{border-color:color-mix(in srgb,var(--pf-cyan) 30%,transparent);box-shadow:0 0 0 38px color-mix(in srgb,var(--pf-violet) 6%,transparent),0 0 0 78px color-mix(in srgb,var(--pf-violet) 3.5%,transparent),0 0 70px color-mix(in srgb,var(--pf-cyan) 14%,transparent);}
.pf-hero-title{font-weight:780;text-shadow:0 1px 0 color-mix(in srgb,#fff 5%,transparent);}
.pf-accent{filter:drop-shadow(0 4px 16px color-mix(in srgb,var(--pf-violet) 26%,transparent));}
.pf-hero-art::after{content:"";position:absolute;z-index:0;width:188px;height:188px;border-radius:50%;background:conic-gradient(from 20deg,transparent 0 20%,color-mix(in srgb,var(--pf-cyan) 64%,transparent) 27%,transparent 36% 60%,color-mix(in srgb,var(--pf-pink) 58%,transparent) 68%,transparent 78%);filter:blur(11px);opacity:.46;animation:pf-halo 18s linear infinite;pointer-events:none;}
.pf-hero-art .pf-emblem{z-index:1;}
.pf-hero-art::before{width:168px;height:168px;background:radial-gradient(circle,color-mix(in srgb,var(--pf-violet) 54%,transparent),color-mix(in srgb,var(--pf-cyan) 16%,transparent) 48%,transparent 72%);}
@keyframes pf-halo{to{transform:rotate(360deg);}}
.pf-route{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;padding:12px 7px 0;}
.pf-route-step{position:relative;display:flex;align-items:center;gap:9px;min-width:0;padding:9px 11px;border:1px solid var(--pf-border-soft);border-radius:14px;background:linear-gradient(145deg,color-mix(in srgb,var(--pf-panel2) 80%,transparent),color-mix(in srgb,var(--pf-panel) 90%,transparent));box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 4%,transparent);}
.pf-route-node{display:grid;place-items:center;flex:none;width:29px;height:29px;border:1px solid color-mix(in srgb,var(--pf-cyan) 24%,transparent);border-radius:9px;background:color-mix(in srgb,var(--pf-cyan) 10%,transparent);color:var(--pf-cyan);}
.pf-route-step:nth-child(2) .pf-route-node{border-color:color-mix(in srgb,var(--pf-violet) 26%,transparent);background:color-mix(in srgb,var(--pf-violet) 11%,transparent);color:var(--pf-violet);}
.pf-route-step:nth-child(3) .pf-route-node{border-color:color-mix(in srgb,var(--pf-amber) 26%,transparent);background:color-mix(in srgb,var(--pf-amber) 10%,transparent);color:var(--pf-amber);}
.pf-route-step:nth-child(4) .pf-route-node{border-color:color-mix(in srgb,var(--pf-pink) 26%,transparent);background:color-mix(in srgb,var(--pf-pink) 10%,transparent);color:var(--pf-pink);}
.pf-route-copy{display:flex;flex-direction:column;gap:1px;min-width:0;}
.pf-route-copy em{color:var(--pf-muted);font:600 8px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-style:normal;letter-spacing:.13em;}
.pf-route-copy strong{overflow:hidden;color:var(--pf-ink);font-size:11.5px;font-weight:650;line-height:1.45;text-overflow:ellipsis;white-space:nowrap;}
.pf-route-link{position:absolute;right:-13px;top:50%;z-index:2;display:inline-flex;align-items:center;color:var(--pf-muted);opacity:.62;transform:translateY(-50%);}
.pf-route-link i{display:none;}
.pf-shelf{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:9px;}
.pf-shelf-label{flex:1 1 100%;color:var(--pf-muted);font-size:10px;line-height:1.55;}
.pf-shelf-chips{display:flex;flex-wrap:wrap;gap:6px;}
.pf-shelf-chip{appearance:none;display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border:1px solid var(--pf-border-soft);border-radius:999px;background:color-mix(in srgb,var(--pf-ink) 2%,transparent);color:var(--pf-muted);font-size:10.5px;font-weight:540;line-height:1.5;cursor:pointer;transition:color .16s ease,border-color .16s ease,background .16s ease,transform .16s ease,box-shadow .16s ease;}
.pf-shelf-chip svg{flex:none;color:var(--pf-tone);}
.pf-shelf-chip:hover{color:var(--pf-ink);border-color:color-mix(in srgb,var(--pf-tone) 40%,var(--pf-border));background:color-mix(in srgb,var(--pf-tone) 7%,transparent);transform:translateY(-1px);}
.pf-shelf-chip[aria-pressed="true"]{color:var(--pf-ink);border-color:color-mix(in srgb,var(--pf-tone) 54%,transparent);background:color-mix(in srgb,var(--pf-tone) 13%,transparent);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 9%,transparent),0 6px 14px -10px color-mix(in srgb,var(--pf-tone) 60%,transparent);}
.pf-library-tools{display:flex;align-items:center;gap:8px;margin:0 0 10px;padding:0 2px;}
.pf-search{display:flex;align-items:center;gap:8px;flex:1;min-width:0;height:42px;padding:0 11px;border:1px solid var(--pf-border);border-radius:13px;background:var(--pf-panel);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 3%,transparent);transition:border-color .18s ease,box-shadow .18s ease,background .18s ease;}
.pf-search:focus-within{border-color:color-mix(in srgb,var(--pf-violet) 64%,var(--pf-border));background:color-mix(in srgb,var(--pf-violet) 3%,var(--pf-panel));box-shadow:0 0 0 3px color-mix(in srgb,var(--pf-violet) 14%,transparent);}
.pf-search>svg{flex:none;color:var(--pf-muted);}
.pf-search input{flex:1;min-width:0;height:100%;padding:0;border:0;outline:0;background:transparent;color:var(--pf-ink);font:inherit;font-size:12.5px;line-height:1.4;}
.pf-search input::placeholder{color:color-mix(in srgb,var(--pf-muted) 76%,transparent);}
.pf-search input::-webkit-search-cancel-button{display:none;}
.pf-search-clear{appearance:none;display:grid;place-items:center;flex:none;width:25px;height:25px;border:0;border-radius:8px;background:color-mix(in srgb,var(--pf-ink) 5%,transparent);color:var(--pf-muted);cursor:pointer;}
.pf-search-clear:hover{color:var(--pf-ink);background:color-mix(in srgb,var(--pf-ink) 9%,transparent);}
.pf-fav-toggle{appearance:none;display:inline-flex;align-items:center;gap:6px;flex:none;height:42px;padding:0 11px;border:1px solid var(--pf-border-soft);border-radius:13px;background:var(--pf-panel);color:var(--pf-muted);font-size:11.5px;font-weight:600;line-height:1.4;white-space:nowrap;cursor:pointer;transition:color .16s ease,border-color .16s ease,background .16s ease,transform .16s ease;}
.pf-fav-toggle svg{flex:none;}
.pf-fav-toggle:hover{color:var(--pf-ink);border-color:color-mix(in srgb,var(--pf-amber) 38%,var(--pf-border));transform:translateY(-1px);}
.pf-fav-toggle[aria-pressed="true"]{color:var(--pf-amber);border-color:color-mix(in srgb,var(--pf-amber) 42%,transparent);background:color-mix(in srgb,var(--pf-amber) 9%,transparent);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 8%,transparent);}
.pf-fav-toggle .pf-count{display:inline-grid;place-items:center;min-width:17px;height:17px;padding:0 4px;border-radius:999px;background:color-mix(in srgb,var(--pf-ink) 6%,transparent);color:inherit;font:650 9px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;}
.pf-shape-filters{display:flex;flex-wrap:wrap;gap:6px;padding:0 2px 9px;}
.pf-shape-filter{appearance:none;display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border:1px solid var(--pf-border-soft);border-radius:999px;background:transparent;color:var(--pf-muted);font-size:10.5px;font-weight:560;line-height:1.5;white-space:nowrap;cursor:pointer;transition:color .16s ease,border-color .16s ease,background .16s ease,box-shadow .16s ease;}
.pf-shape-filter svg{flex:none;color:var(--pf-tone,var(--pf-cyan));}
.pf-shape-filter:hover{color:var(--pf-ink);border-color:color-mix(in srgb,var(--pf-tone,var(--pf-violet)) 36%,var(--pf-border));}
.pf-shape-filter[aria-pressed="true"]{color:var(--pf-ink);border-color:color-mix(in srgb,var(--pf-tone,var(--pf-violet)) 48%,var(--pf-border-soft));background:color-mix(in srgb,var(--pf-tone,var(--pf-violet)) 12%,transparent);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 8%,transparent);}
.pf-library-meta{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 4px 12px;color:var(--pf-muted);font:500 9.5px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.04em;}
.pf-link{appearance:none;padding:2px 1px;border:0;border-bottom:1px dashed color-mix(in srgb,var(--pf-cyan) 44%,transparent);background:none;color:var(--pf-cyan);font-family:inherit;font-size:9.5px;font-weight:600;line-height:1.5;cursor:pointer;}
.pf-link:hover{color:var(--pf-ink);border-bottom-color:var(--pf-ink);}
.pf-bp-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:42px 20px;border:1px dashed var(--pf-border);border-radius:18px;background:radial-gradient(70% 90% at 50% 0%,color-mix(in srgb,var(--pf-violet) 12%,transparent),transparent 70%),var(--pf-panel);text-align:center;}
.pf-bp-empty-icon{display:grid;place-items:center;width:58px;height:58px;margin-bottom:4px;border:1px solid color-mix(in srgb,var(--pf-violet) 26%,transparent);border-radius:19px;background:color-mix(in srgb,var(--pf-violet) 11%,transparent);color:var(--pf-violet);}
.pf-bp-empty h4{margin:0;color:var(--pf-ink);font-size:16px;font-weight:680;line-height:1.4;}
.pf-bp-empty p{max-width:360px;margin:0 0 8px;color:var(--pf-muted);font-size:12px;line-height:1.7;}
.pf-blueprint{isolation:isolate;transition:transform .24s cubic-bezier(.2,.7,.2,1),border-color .24s ease,box-shadow .24s ease;}
.pf-blueprint:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--pf-tone) 34%,var(--pf-border));box-shadow:0 26px 42px -32px color-mix(in srgb,var(--pf-tone) 62%,transparent),inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 7%,transparent);}
.pf-blueprint::after{transition:transform .45s cubic-bezier(.2,.7,.2,1),opacity .3s ease;}
.pf-blueprint:hover::after{transform:scale(1.18);opacity:.9;}
.pf-bp-tools{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:5px;min-width:0;}
.pf-bp-shape{display:inline-flex;align-items:center;gap:4px;padding:4px 7px;border:1px solid var(--pf-border-soft);border-radius:999px;background:color-mix(in srgb,var(--pf-panel2) 68%,transparent);color:var(--pf-muted);font-size:9px;line-height:1.4;white-space:nowrap;}
.pf-bp-shape svg{flex:none;color:var(--pf-tone);}
.pf-bp-fav{appearance:none;display:grid;place-items:center;flex:none;width:28px;height:28px;border:1px solid var(--pf-border-soft);border-radius:9px;background:color-mix(in srgb,var(--pf-ink) 2.5%,transparent);color:var(--pf-muted);cursor:pointer;transition:color .16s ease,border-color .16s ease,background .16s ease,transform .16s ease,box-shadow .16s ease;}
.pf-bp-fav:hover{color:var(--pf-amber);border-color:color-mix(in srgb,var(--pf-amber) 42%,var(--pf-border));transform:translateY(-1px) rotate(-4deg);}
.pf-bp-fav[aria-pressed="true"]{color:var(--pf-amber);border-color:color-mix(in srgb,var(--pf-amber) 44%,transparent);background:color-mix(in srgb,var(--pf-amber) 11%,transparent);box-shadow:0 5px 13px -9px color-mix(in srgb,var(--pf-amber) 76%,transparent);}
.pf-audit-aside{background:radial-gradient(125% 115% at 0% 0%,color-mix(in srgb,var(--pf-violet) 22%,transparent),transparent 58%),radial-gradient(100% 80% at 100% 100%,color-mix(in srgb,var(--pf-cyan) 8%,transparent),transparent 60%),var(--pf-panel);}
.pf-ring{box-shadow:0 12px 30px -18px color-mix(in srgb,var(--pf-violet) 82%,transparent),0 0 0 5px color-mix(in srgb,var(--pf-violet) 6%,transparent);}
.pf-btn-quiet-danger[data-armed="true"]{color:var(--pf-pink);border-color:color-mix(in srgb,var(--pf-pink) 32%,transparent);background:color-mix(in srgb,var(--pf-pink) 9%,transparent);}
.pf-report-block{margin-top:14px;padding-top:13px;border-top:1px dashed var(--pf-border-soft);}
.pf-report-head{display:flex;align-items:center;gap:9px;margin-bottom:9px;}
.pf-report-icon{display:grid;place-items:center;flex:none;width:31px;height:31px;border:1px solid color-mix(in srgb,var(--pf-violet) 26%,transparent);border-radius:10px;background:color-mix(in srgb,var(--pf-violet) 11%,transparent);color:var(--pf-violet);}
.pf-report-head>div{display:flex;flex-direction:column;gap:1px;min-width:0;}
.pf-report-head strong{color:var(--pf-ink);font-size:11px;font-weight:650;line-height:1.5;}
.pf-report-head>div>span{color:var(--pf-muted);font:500 9px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.02em;}
.pf-report-actions{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;}
.pf-report-actions .pf-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:34px;padding:7px 9px;border-radius:10px;font-size:10px;font-weight:620;line-height:1.4;white-space:nowrap;cursor:pointer;transition:transform .16s ease,border-color .16s ease,background .16s ease;}
.pf-report-actions .pf-btn:active{transform:scale(.985);}
.pf-report-actions .pf-btn svg{flex:none;}
.pf-report-copy{border:1px solid var(--pf-border-soft);background:color-mix(in srgb,var(--pf-ink) 3%,transparent);color:var(--pf-muted);}
.pf-report-copy:hover{color:var(--pf-ink);border-color:color-mix(in srgb,var(--pf-cyan) 32%,var(--pf-border));background:color-mix(in srgb,var(--pf-cyan) 7%,transparent);}
.pf-audit-notice{margin:10px 0 0;}
.pf-group{overflow:hidden;transition:border-color .22s ease,background .22s ease,box-shadow .22s ease;}
.pf-group::before{content:"";position:absolute;left:0;top:17px;bottom:17px;width:2px;border-radius:99px;background:linear-gradient(var(--pf-tone),transparent);opacity:.62;}
.pf-group[data-complete="true"]{border-color:color-mix(in srgb,var(--pf-cyan) 28%,var(--pf-border-soft));background:linear-gradient(120deg,color-mix(in srgb,var(--pf-cyan) 4%,var(--pf-panel)),var(--pf-panel));}
.pf-group[data-complete="true"] .pf-group-count{color:var(--pf-cyan);border-color:color-mix(in srgb,var(--pf-cyan) 30%,transparent);background:color-mix(in srgb,var(--pf-cyan) 8%,transparent);}
.pf-group-side{display:flex;flex-direction:column;align-items:flex-end;flex:none;gap:4px;}
.pf-group-actions{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:1px;}
.pf-mini-action{appearance:none;display:inline-flex;align-items:center;gap:3px;padding:2px 5px;border:0;border-radius:6px;background:transparent;color:var(--pf-muted);font-size:9px;font-weight:560;line-height:1.5;white-space:nowrap;cursor:pointer;transition:color .16s ease,background .16s ease;}
.pf-mini-action svg{flex:none;}
.pf-mini-action:hover:not(:disabled){color:var(--pf-ink);background:color-mix(in srgb,var(--pf-tone) 12%,transparent);}
.pf-mini-action:disabled{opacity:.32;cursor:default;}
.pf-group-progress{height:3px;margin:0 0 9px;border-radius:99px;background:color-mix(in srgb,var(--pf-ink) 5%,transparent);overflow:hidden;}
.pf-group-progress span{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--pf-tone),color-mix(in srgb,var(--pf-tone) 52%,var(--pf-cyan)));transition:width .36s cubic-bezier(.2,.7,.2,1);}
.pf-group[data-complete="true"] .pf-check-title{color:color-mix(in srgb,var(--pf-ink) 78%,var(--pf-muted));}
.pf-sr-only{position:absolute !important;width:1px !important;height:1px !important;padding:0 !important;margin:-1px !important;overflow:hidden !important;clip:rect(0 0 0 0) !important;white-space:nowrap !important;border:0 !important;}
@media (max-width:900px){
  .pf-route{grid-template-columns:repeat(2,minmax(0,1fr));padding:11px 4px 0;}
  .pf-route-link{display:none;}
  .pf-report-block{grid-column:1 / -1;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-top:11px;}
  .pf-report-head{margin-bottom:0;}
  .pf-report-actions{grid-template-columns:auto auto;}
  .pf-audit-notice{grid-column:1 / -1;}
}
@media (max-width:720px){
  .pf-route{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;}
  .pf-route-step{padding:8px 9px;}
  .pf-search{height:40px;}
  .pf-fav-toggle{height:40px;padding:0 9px;}
  .pf-bp-tools{gap:4px;}
}
@media (max-width:560px){
  .pf-hero-art::after{width:150px;height:150px;opacity:.32;}
  .pf-route{padding:10px 2px 0;gap:6px;}
  .pf-route-step{padding:7px 8px;gap:7px;border-radius:12px;}
  .pf-route-node{width:25px;height:25px;border-radius:8px;}
  .pf-route-copy strong{font-size:10.5px;}
  .pf-route-copy em{display:none;}
  .pf-shelf-label{font-size:9.5px;}
  .pf-shelf-chip{padding:4px 8px;font-size:10px;}
  .pf-library-tools{gap:6px;padding:0;}
  .pf-fav-toggle span:nth-child(2){display:none;}
  .pf-fav-toggle{padding:0 10px;}
  .pf-shape-filters{padding:0 0 8px;gap:5px;}
  .pf-shape-filter{padding:4px 8px;font-size:10px;}
  .pf-library-meta{padding:0 2px 10px;}
  .pf-bp-shape{display:none;}
  .pf-bp-fav{width:29px;height:29px;}
  .pf-report-block{display:block;}
  .pf-report-head{margin-bottom:9px;}
  .pf-report-actions{grid-template-columns:minmax(0,1fr) auto;}
  .pf-group-head{gap:7px;}
  .pf-group-side{gap:3px;}
  .pf-mini-action{padding:2px 4px;font-size:8.5px;}
  .pf-group-progress{margin-bottom:7px;}
  .pf-btn-quiet-danger[data-armed="true"]{border-color:color-mix(in srgb,var(--pf-pink) 42%,transparent);}
}

/* ── 10. Field notes · editable Markdown handbook ─────────────────────────── */
.pf-journal{min-width:0;}
.pf-journal-head{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;padding:8px 8px 17px;}
.pf-journal-head>div:first-child{min-width:0;}
.pf-journal-head .pf-h3{font-size:23px;margin:7px 0 6px !important;}
.pf-journal-head .pf-lead{margin-bottom:0 !important;}
.pf-journal-state{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:13px;min-height:300px;padding:42px 24px;text-align:center;color:var(--pf-muted);font-size:12px;line-height:1.7;}
.pf-journal-state p{margin:0 !important;}
.pf-journal-loader{width:30px;height:30px;border-radius:50%;border:2px solid color-mix(in srgb,var(--pf-cyan) 18%,transparent);border-top-color:var(--pf-cyan);animation:pf-journal-turn .85s linear infinite;}
.pf-journal-error{background:radial-gradient(90% 110% at 50% 0%,color-mix(in srgb,var(--pf-amber) 11%,transparent),transparent 70%),var(--pf-panel);}
.pf-journal-state-icon{display:grid;place-items:center;width:48px;height:48px;border-radius:15px;border:1px solid color-mix(in srgb,var(--pf-amber) 26%,transparent);background:color-mix(in srgb,var(--pf-amber) 10%,transparent);color:var(--pf-amber);}
.pf-journal-error h4{margin:0 !important;color:var(--pf-ink);font-size:15px;font-weight:650;line-height:1.5;}
.pf-journal-top{overflow:hidden;padding:14px 16px 15px;border-color:color-mix(in srgb,var(--pf-violet) 22%,var(--pf-border-soft));background:linear-gradient(135deg,color-mix(in srgb,var(--pf-violet) 9%,var(--pf-panel)),color-mix(in srgb,var(--pf-cyan) 4%,var(--pf-panel)) 60%,var(--pf-panel));box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 7%,transparent),0 16px 34px -28px color-mix(in srgb,var(--pf-violet) 60%,transparent);}
.pf-journal-meta{display:grid;gap:10px;min-width:0;}
.pf-journal-pathwrap{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap;}
.pf-journal-badge{display:inline-flex;align-items:center;gap:6px;flex:none;padding:4px 8px;border:1px solid color-mix(in srgb,var(--pf-cyan) 24%,transparent);border-radius:7px;background:color-mix(in srgb,var(--pf-cyan) 8%,transparent);color:var(--pf-cyan);font:650 9px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.09em;white-space:nowrap;}
.pf-journal-path{flex:1 1 240px;min-width:0;padding:4px 8px;border:1px solid var(--pf-border-soft);border-radius:7px;background:color-mix(in srgb,var(--pf-bg) 74%,transparent);color:color-mix(in srgb,var(--pf-ink) 82%,var(--pf-muted));font:500 10.5px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;direction:ltr;unicode-bidi:plaintext;user-select:all;}
.pf-journal-iconbtn{appearance:none;display:inline-grid;place-items:center;flex:none;width:28px;height:28px;padding:0;border:1px solid var(--pf-border-soft);border-radius:8px;background:color-mix(in srgb,var(--pf-ink) 3%,transparent);color:var(--pf-muted);cursor:pointer;transition:color .16s ease,border-color .16s ease,background .16s ease,transform .16s ease;}
.pf-journal-iconbtn:hover{color:var(--pf-cyan);border-color:color-mix(in srgb,var(--pf-cyan) 36%,var(--pf-border));background:color-mix(in srgb,var(--pf-cyan) 8%,transparent);transform:translateY(-1px);}
.pf-journal-iconbtn:active{transform:translateY(0) scale(.96);}
.pf-journal-stats{display:flex;align-items:center;flex-wrap:wrap;gap:7px 18px;}
.pf-journal-stat{display:inline-flex;align-items:baseline;gap:5px;color:var(--pf-muted);font-size:10.5px;line-height:1.5;}
.pf-journal-stat strong{color:var(--pf-ink);font:650 11px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;}
.pf-journal-save{display:inline-flex;align-items:center;gap:6px;margin-left:auto;color:var(--pf-muted);font-size:10.5px;line-height:1.5;white-space:nowrap;}
.pf-journal-save i{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--pf-cyan);box-shadow:0 0 0 3px color-mix(in srgb,var(--pf-cyan) 13%,transparent);}
.pf-journal-save[data-dirty="true"]{color:var(--pf-amber);}
.pf-journal-save[data-dirty="true"] i{background:var(--pf-amber);box-shadow:0 0 0 3px color-mix(in srgb,var(--pf-amber) 15%,transparent);animation:pf-journal-pulse 1.9s ease-in-out infinite;}
.pf-journal-toolbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:9px;margin-top:13px;padding-top:12px;border-top:1px solid var(--pf-border-soft);}
.pf-journal-segment{display:inline-flex;align-items:center;gap:2px;padding:3px;border:1px solid var(--pf-border-soft);border-radius:10px;background:color-mix(in srgb,var(--pf-bg) 66%,transparent);}
.pf-journal-segment button{appearance:none;display:inline-flex;align-items:center;gap:5px;min-height:29px;padding:5px 10px;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--pf-muted);font-size:11px;font-weight:600;line-height:1.3;cursor:pointer;transition:color .16s ease,background .16s ease,border-color .16s ease;}
.pf-journal-segment button:hover{color:var(--pf-ink);}
.pf-journal-segment button[aria-pressed="true"]{color:var(--pf-ink);border-color:color-mix(in srgb,var(--pf-violet) 34%,var(--pf-border-soft));background:color-mix(in srgb,var(--pf-violet) 14%,var(--pf-panel2));box-shadow:0 6px 14px -12px color-mix(in srgb,var(--pf-violet) 62%,transparent);}
.pf-journal-segment button[aria-pressed="true"] svg{color:var(--pf-cyan);}
.pf-journal-actions{display:flex;align-items:center;flex-wrap:wrap;gap:5px;}
.pf-journal-actions .pf-btn-ghost,.pf-journal-actions .pf-btn-primary,.pf-journal-actions .pf-btn-quiet{min-height:32px;padding:6px 10px;font-size:11px;}
.pf-btn-danger{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:32px;padding:6px 11px;border:1px solid color-mix(in srgb,var(--pf-amber) 44%,var(--pf-border));border-radius:10px;background:color-mix(in srgb,var(--pf-amber) 13%,transparent);color:var(--pf-ink);font-size:11px;font-weight:650;line-height:1.3;cursor:pointer;transition:background .16s ease,border-color .16s ease,transform .16s ease,opacity .16s ease;}
.pf-btn-danger:hover{background:color-mix(in srgb,var(--pf-amber) 21%,transparent);border-color:color-mix(in srgb,var(--pf-amber) 64%,var(--pf-border));transform:translateY(-1px);}
.pf-btn-danger:active{transform:translateY(0) scale(.985);}
.pf-btn-danger:disabled{opacity:.45;cursor:not-allowed;transform:none;}
.pf-journal-banner{display:flex;align-items:flex-start;gap:11px;flex-wrap:wrap;margin-top:12px;padding:13px 14px;border:1px solid color-mix(in srgb,var(--pf-amber) 36%,var(--pf-border-soft));border-radius:13px;background:linear-gradient(120deg,color-mix(in srgb,var(--pf-amber) 12%,var(--pf-panel)),var(--pf-panel));color:var(--pf-ink);}
.pf-journal-banner>svg{flex:none;margin-top:2px;color:var(--pf-amber);}
.pf-journal-banner-copy{flex:1 1 280px;min-width:0;}
.pf-journal-banner-copy strong{display:block;margin-bottom:3px;font-size:12.5px;font-weight:680;line-height:1.5;}
.pf-journal-banner-copy p{margin:0 !important;color:var(--pf-muted);font-size:11px;line-height:1.66;}
.pf-journal-banner-actions{display:flex;align-items:center;flex-wrap:wrap;gap:7px;align-self:center;margin-left:auto;}
.pf-journal-notice{margin:12px 0 0;padding:10px 12px;border-radius:11px;}
.pf-journal-notice[data-tone="info"]{border-color:color-mix(in srgb,var(--pf-violet) 30%,transparent);background:color-mix(in srgb,var(--pf-violet) 8%,transparent);}
.pf-journal-notice[data-tone="info"] svg{color:var(--pf-violet);}
.pf-journal-notice[data-tone="ok"]{border-color:color-mix(in srgb,var(--pf-cyan) 30%,transparent);background:color-mix(in srgb,var(--pf-cyan) 8%,transparent);}
.pf-journal-grid{display:grid;grid-template-columns:minmax(0,1fr) 322px;align-items:start;gap:13px;margin-top:13px;min-width:0;}
.pf-journal-main{overflow:hidden;min-width:0;border-color:color-mix(in srgb,var(--pf-violet) 19%,var(--pf-border-soft));background:var(--pf-bg);box-shadow:0 24px 54px -38px color-mix(in srgb,var(--pf-violet) 48%,transparent),inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 5%,transparent);}
.pf-journal-editorbar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:11px 16px;border-bottom:1px solid var(--pf-border-soft);background:linear-gradient(120deg,color-mix(in srgb,var(--pf-violet) 13%,var(--pf-panel)),var(--pf-panel) 65%,color-mix(in srgb,var(--pf-cyan) 6%,var(--pf-panel)));}
.pf-journal-doc-title{display:inline-flex;align-items:center;gap:7px;color:var(--pf-ink);font:650 11px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.02em;}
.pf-journal-doc-title svg{color:var(--pf-cyan);}
.pf-journal-metaline{color:var(--pf-muted);font:500 9.5px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.01em;}
.pf-journal-editor{display:block;width:100%;min-height:620px;max-height:760px;resize:vertical;padding:20px 22px 26px;border:0;border-radius:0;outline:none;background:radial-gradient(80% 55% at 100% 0%,color-mix(in srgb,var(--pf-violet) 6%,transparent),transparent 72%),var(--pf-bg);color:color-mix(in srgb,var(--pf-ink) 91%,var(--pf-muted));font:500 12.5px/1.85 ui-monospace,SFMono-Regular,Consolas,"Microsoft YaHei UI",monospace;tab-size:2;caret-color:var(--pf-cyan);scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--pf-ink) 18%,transparent) transparent;}
.pf-journal-editor:focus{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--pf-violet) 42%,transparent);background-color:var(--pf-bg);}
.pf-journal-editor::selection{background:color-mix(in srgb,var(--pf-violet) 28%,transparent);}
.pf-journal-main:focus-within{border-color:color-mix(in srgb,var(--pf-violet) 42%,var(--pf-border-soft));}
.pf-journal-preview{min-height:620px;max-height:760px;overflow:auto;padding:22px 26px 30px;background:radial-gradient(75% 48% at 100% 0%,color-mix(in srgb,var(--pf-cyan) 5%,transparent),transparent 72%),var(--pf-bg);color:var(--pf-ink);scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--pf-ink) 18%,transparent) transparent;}
.pf-journal-side{position:sticky;top:16px;display:grid;gap:12px;min-width:0;}
.pf-journal-sidecard{min-width:0;padding:17px 16px 16px;background:var(--pf-panel);}
.pf-journal-cardhead{display:flex;align-items:flex-start;gap:9px;margin-bottom:13px;}
.pf-journal-cardicon{display:grid;place-items:center;flex:none;width:33px;height:33px;border-radius:10px;border:1px solid color-mix(in srgb,var(--pf-tone) 20%,transparent);background:color-mix(in srgb,var(--pf-tone) 10%,transparent);color:var(--pf-tone);}
.pf-journal-cardhead h4{margin:0 0 2px !important;color:var(--pf-ink);font-size:13px;font-weight:680;line-height:1.45;}
.pf-journal-cardhead p{margin:0 !important;color:var(--pf-muted);font-size:10.5px;line-height:1.62;}
.pf-journal-guard{margin:0 0 10px !important;padding:7px 9px;border:1px solid color-mix(in srgb,var(--pf-amber) 26%,transparent);border-radius:8px;background:color-mix(in srgb,var(--pf-amber) 7%,transparent);color:var(--pf-amber);font-size:10px;line-height:1.55;}
.pf-journal-field{display:flex;flex-direction:column;gap:4px;margin-top:9px;min-width:0;}
.pf-journal-field>span{color:color-mix(in srgb,var(--pf-ink) 84%,var(--pf-muted));font-size:10.5px;font-weight:620;line-height:1.45;}
.pf-journal-input{display:block;width:100%;min-width:0;padding:8px 9px;border:1px solid var(--pf-border);border-radius:9px;background:var(--pf-bg);color:var(--pf-ink);font:500 11.5px/1.65 ui-monospace,SFMono-Regular,Consolas,"Microsoft YaHei UI",monospace;outline:none;transition:border-color .16s ease,box-shadow .16s ease,background .16s ease;}
.pf-journal-input::placeholder{color:color-mix(in srgb,var(--pf-muted) 67%,transparent);}
.pf-journal-input:hover:not(:disabled){border-color:color-mix(in srgb,var(--pf-ink) 24%,var(--pf-border));}
.pf-journal-input:focus{border-color:color-mix(in srgb,var(--pf-violet) 70%,var(--pf-border));box-shadow:0 0 0 3px color-mix(in srgb,var(--pf-violet) 15%,transparent);}
.pf-journal-input:disabled{opacity:.54;cursor:not-allowed;}
.pf-journal-input-small{min-height:52px;resize:vertical;}
.pf-journal-field textarea.pf-journal-input:not(.pf-journal-input-small){min-height:76px;resize:vertical;}
.pf-journal-select{appearance:auto;cursor:pointer;padding-right:8px;}
.pf-journal-select option{background:var(--pf-panel2);color:var(--pf-ink);}
.pf-journal-recordbtn{width:100%;margin-top:12px;}
.pf-journal-recordbtn:disabled,.pf-journal-actions button:disabled{opacity:.42;cursor:not-allowed;transform:none;box-shadow:none;}
.pf-journal-privacy{display:flex;align-items:flex-start;gap:6px;margin:10px 0 0 !important;color:var(--pf-muted);font-size:9.5px;line-height:1.62;}
.pf-journal-privacy svg{flex:none;margin-top:2px;color:var(--pf-cyan);}
.pf-journal-history .pf-journal-restore{justify-content:center;width:100%;margin-top:9px;min-height:32px;font-size:11px;}
.pf-journal-history .pf-journal-restore[data-armed="true"]{border-color:color-mix(in srgb,var(--pf-amber) 55%,transparent);background:color-mix(in srgb,var(--pf-amber) 12%,transparent);color:var(--pf-ink);}
.pf-journal-empty{margin:0 !important;color:var(--pf-muted);font-size:11.5px;line-height:1.75;}
.pf-journal-preview .pf-journal-empty{padding-top:34px;text-align:center;}

/* Rendered Markdown in the preview */
.pf-md{max-width:72ch;min-width:0;overflow-wrap:anywhere;}
.pf-md-h{color:var(--pf-ink);font-weight:730;letter-spacing:-.015em;line-height:1.42;text-wrap:balance;}
.pf-md-h2{margin:0 0 15px !important;padding-bottom:10px;border-bottom:1px solid var(--pf-border-soft);font-size:24px;background:linear-gradient(102deg,var(--pf-cyan),var(--pf-violet) 62%,var(--pf-pink));-webkit-background-clip:text;background-clip:text;color:transparent;}
.pf-md-h3{margin:24px 0 8px !important;font-size:17px;}
.pf-md-h4{margin:19px 0 6px !important;font-size:14.5px;color:color-mix(in srgb,var(--pf-ink) 90%,var(--pf-cyan));}
.pf-md-p{margin:0 0 9px !important;color:color-mix(in srgb,var(--pf-ink) 89%,var(--pf-muted));font-size:12.5px;line-height:1.85;}
.pf-md-quote{margin:10px 0;padding:10px 13px;border-left:2px solid color-mix(in srgb,var(--pf-cyan) 66%,transparent);border-radius:0 9px 9px 0;background:color-mix(in srgb,var(--pf-cyan) 5%,transparent);color:var(--pf-muted);font-size:11.5px;line-height:1.8;}
.pf-md-space{height:7px;}
.pf-md-li{display:flex;align-items:flex-start;gap:8px;margin:0 0 6px;color:color-mix(in srgb,var(--pf-ink) 88%,var(--pf-muted));font-size:12.3px;line-height:1.8;}
.pf-md-bullet{display:inline-block;flex:none;width:5px;height:5px;margin-top:9px;border-radius:50%;background:var(--pf-cyan);box-shadow:0 0 0 3px color-mix(in srgb,var(--pf-cyan) 10%,transparent);}
.pf-md-num{flex:none;min-width:19px;color:var(--pf-violet);font:700 11px/1.9 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;}
.pf-md-li>span:last-child{min-width:0;}
.pf-md-task{display:flex;align-items:flex-start;gap:8px;margin:0 0 6px;font-size:12px;line-height:1.78;color:color-mix(in srgb,var(--pf-ink) 87%,var(--pf-muted));}
.pf-md-task[data-done="true"]{color:var(--pf-muted);}
.pf-md-box{display:inline-grid;place-items:center;flex:none;width:16px;height:16px;margin-top:4px;border:1.5px solid color-mix(in srgb,var(--pf-cyan) 48%,var(--pf-border));border-radius:5px;color:var(--pf-cyan);font-size:10px;line-height:1;}
.pf-md-inline-code{padding:2px 5px;border:1px solid var(--pf-border-soft);border-radius:5px;background:color-mix(in srgb,var(--pf-ink) 5%,transparent);color:color-mix(in srgb,var(--pf-ink) 88%,var(--pf-cyan));font:500 11px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;}
.pf-md-pre{margin:10px 0 12px;padding:13px 14px;overflow:auto;border:1px solid var(--pf-border-soft);border-radius:10px;background:var(--pf-panel);color:color-mix(in srgb,var(--pf-ink) 88%,var(--pf-muted));font:500 11px/1.75 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre;}
.pf-md a{color:var(--pf-cyan);text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px;}
.pf-md a:hover{color:var(--pf-violet);}
.pf-md strong{color:var(--pf-ink);font-weight:700;}
.pf-md-hr{margin:16px 0;border:0;border-top:1px solid var(--pf-border-soft);}
@keyframes pf-journal-turn{to{transform:rotate(360deg);}}
@keyframes pf-journal-pulse{0%,100%{opacity:1;}50%{opacity:.45;}}
@media (max-width: 940px){
  .pf-journal-grid{grid-template-columns:minmax(0,1fr);}
  .pf-journal-side{position:static;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;}
  .pf-journal-editor,.pf-journal-preview{min-height:480px;}
}
@media (max-width: 680px){
  .pf-journal-head{align-items:flex-start;flex-wrap:wrap;gap:10px;}
  .pf-journal-head .pf-h3{font-size:20px;}
  .pf-journal-side{grid-template-columns:minmax(0,1fr);}
  .pf-journal-stats{gap:5px 13px;}
  .pf-journal-save{margin-left:0;flex-basis:100%;}
  .pf-journal-toolbar{align-items:stretch;}
  .pf-journal-actions{justify-content:flex-start;}
  .pf-journal-actions .pf-btn-primary{margin-left:auto;}
  .pf-journal-editor,.pf-journal-preview{padding:16px 15px 22px;min-height:420px;}
  .pf-journal-metaline{font-size:9px;}
  .pf-journal-banner-actions{margin-left:0;width:100%;}
  .pf-journal-banner-actions button{flex:1 1 140px;}
  .pf-journal-path{flex-basis:100%;order:3;}
  .pf-journal-iconbtn{margin-left:auto;}
  .pf-md-h2{font-size:20px;}
  .pf-md-h3{font-size:15.5px;}
}
@media (prefers-reduced-motion: reduce){
  .pf-journal *,.pf-journal *::before,.pf-journal *::after{animation:none !important;transition:none !important;}
}
`;

    const PUBLISHER_CSS = `
.pf-pub{display:flex;flex-direction:column;gap:14px;min-width:0;}
.pf-pub *{min-width:0;}
.pf-pub input{font-family:inherit;}
.pf-pub h4,.pf-pub h5,.pf-pub p,.pf-pub ol,.pf-pub ul{margin:0;padding:0;}
.pf-pub a{color:var(--pf-cyan);text-decoration:none;overflow-wrap:anywhere;}
.pf-pub a:hover{text-decoration:underline;}
.pf-pub-head{position:relative;display:flex;align-items:center;justify-content:space-between;gap:24px;padding:25px 28px;overflow:hidden;border:1px solid var(--pf-border-soft);border-radius:20px;background:radial-gradient(90% 150% at 90% 20%,color-mix(in srgb,var(--pf-cyan) 17%,transparent),transparent 56%),radial-gradient(80% 130% at 15% 120%,color-mix(in srgb,var(--pf-violet) 27%,transparent),transparent 62%),linear-gradient(125deg,color-mix(in srgb,var(--pf-panel2) 86%,var(--pf-violet)),var(--pf-panel) 60%);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 6%,transparent);}
.pf-pub-head::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(color-mix(in srgb,var(--pf-ink) 5%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--pf-ink) 5%,transparent) 1px,transparent 1px);background-size:28px 28px;mask-image:linear-gradient(105deg,transparent 35%,#000);opacity:.55;}
.pf-pub-head-copy{position:relative;z-index:1;max-width:740px;}
.pf-pub-title{margin:9px 0 8px !important;font-size:clamp(24px,3.1vw,34px);font-weight:760;line-height:1.22;letter-spacing:-.025em;color:var(--pf-ink);}
.pf-pub-lead{margin:0 0 14px !important;font-size:13px;line-height:1.8;color:color-mix(in srgb,var(--pf-ink) 76%,var(--pf-muted));}
.pf-pub-badges{display:flex;flex-wrap:wrap;gap:7px;}
.pf-pub-badges span{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border:1px solid var(--pf-border-soft);border-radius:999px;background:color-mix(in srgb,var(--pf-panel) 60%,transparent);color:var(--pf-muted);font-size:10.5px;font-weight:560;}
.pf-pub-badges svg{color:var(--pf-cyan);}
.pf-pub-orb{position:relative;z-index:1;flex:none;display:grid;place-items:center;width:132px;height:132px;margin-right:8px;border-radius:50%;color:#f4f7ff;border:1px solid color-mix(in srgb,var(--pf-cyan) 44%,transparent);background:radial-gradient(circle at 30% 24%,rgba(114,238,255,.48),transparent 40%),linear-gradient(140deg,rgba(107,98,255,.88),rgba(30,39,88,.9) 58%,rgba(22,185,223,.62));box-shadow:0 0 0 10px color-mix(in srgb,var(--pf-violet) 9%,transparent),0 0 0 22px color-mix(in srgb,var(--pf-cyan) 4%,transparent),0 24px 44px -18px rgba(7,11,35,.75);}
.pf-pub-orb::before{content:"";position:absolute;inset:11px;border-radius:50%;border:1px dashed rgba(224,244,255,.42);}
.pf-pub-orb svg{position:relative;z-index:1;transform:rotate(-8deg);filter:drop-shadow(0 6px 12px rgba(0,0,0,.26));}
.pf-pub-orb i,.pf-pub-orb b,.pf-pub-orb em{position:absolute;border-radius:50%;pointer-events:none;}
.pf-pub-orb i{width:8px;height:8px;top:12px;right:17px;background:#ffe39b;box-shadow:0 0 12px #ffd77a;}
.pf-pub-orb b{width:5px;height:5px;left:8px;bottom:27px;background:#87f7ff;}
.pf-pub-orb em{width:3px;height:3px;right:5px;bottom:39px;background:#ff9fd6;}
.pf-pub-rail{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:0;padding:10px;border:1px solid var(--pf-border-soft);border-radius:17px;background:var(--pf-panel);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 4%,transparent);}
.pf-pub-rail-step{position:relative;display:flex;align-items:center;gap:8px;padding:6px 9px;border-radius:11px;transition:background .2s ease;}
.pf-pub-rail-node{flex:none;display:grid;place-items:center;width:26px;height:26px;border:1px solid var(--pf-border-soft);border-radius:9px;background:color-mix(in srgb,var(--pf-ink) 4%,transparent);color:var(--pf-muted);}
.pf-pub-rail-copy{display:flex;flex-direction:column;gap:1px;min-width:0;}
.pf-pub-rail-copy em{font:600 8px/1.2 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.1em;color:color-mix(in srgb,var(--pf-muted) 75%,transparent);font-style:normal;}
.pf-pub-rail-copy strong{font-size:10.5px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--pf-muted);}
.pf-pub-rail-link{position:absolute;right:-3px;top:50%;width:7px;height:1px;background:var(--pf-border);}
.pf-pub-rail-step[data-state="done"]{background:color-mix(in srgb,var(--pf-cyan) 6%,transparent);}
.pf-pub-rail-step[data-state="done"] .pf-pub-rail-node{border-color:color-mix(in srgb,var(--pf-cyan) 36%,var(--pf-border));background:color-mix(in srgb,var(--pf-cyan) 14%,var(--pf-panel));color:var(--pf-cyan);}
.pf-pub-rail-step[data-state="done"] .pf-pub-rail-copy strong{color:var(--pf-ink);}
.pf-pub-rail-step[data-state="running"]{background:color-mix(in srgb,var(--pf-violet) 10%,transparent);}
.pf-pub-rail-step[data-state="running"] .pf-pub-rail-node{border-color:color-mix(in srgb,var(--pf-violet) 46%,var(--pf-border));background:linear-gradient(140deg,var(--pf-violet),var(--pf-cyan));color:#fff;box-shadow:0 0 16px -2px color-mix(in srgb,var(--pf-violet) 68%,transparent);}
.pf-pub-rail-step[data-state="running"] .pf-pub-rail-copy strong{color:var(--pf-ink);}
.pf-pub-rail-step[data-state="failed"]{background:color-mix(in srgb,var(--pf-pink) 8%,transparent);}
.pf-pub-rail-step[data-state="failed"] .pf-pub-rail-node{border-color:var(--pf-pink);color:var(--pf-pink);}
.pf-pub-alert{display:flex;align-items:flex-start;gap:10px;padding:12px 14px;border:1px solid color-mix(in srgb,var(--pf-amber) 34%,var(--pf-border-soft));border-radius:13px;background:color-mix(in srgb,var(--pf-amber) 8%,var(--pf-panel));color:var(--pf-ink);font-size:12px;line-height:1.65;}
.pf-pub-alert>svg{flex:none;margin-top:2px;color:var(--pf-amber);}
.pf-pub-alert strong{font-weight:700;margin-right:2px;}
.pf-pub-alert[data-where="confirm"]{border-color:color-mix(in srgb,var(--pf-pink) 38%,var(--pf-border-soft));background:color-mix(in srgb,var(--pf-pink) 7%,var(--pf-panel));}
.pf-pub-notice{display:flex;align-items:center;gap:8px;padding:10px 14px;border:1px solid color-mix(in srgb,var(--pf-cyan) 30%,var(--pf-border-soft));border-radius:12px;background:color-mix(in srgb,var(--pf-cyan) 7%,var(--pf-panel));color:var(--pf-ink);font-size:12px;}
.pf-pub-notice svg{color:var(--pf-cyan);flex:none;}
.pf-pub-grid{display:grid;grid-template-columns:minmax(0,1fr) 306px;gap:14px;align-items:start;}
.pf-pub-main{display:flex;flex-direction:column;gap:14px;}
.pf-pub-form{padding:20px 21px 17px;}
.pf-pub-section-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:16px;}
.pf-pub-section-head h4{font-size:18px;font-weight:720;letter-spacing:-.01em;color:var(--pf-ink);margin-bottom:5px !important;}
.pf-pub-section-head p{font-size:12px;line-height:1.75;color:var(--pf-muted);max-width:620px;}
.pf-pub-step-no{flex:none;display:grid;place-items:center;width:35px;height:35px;border:1px solid color-mix(in srgb,var(--pf-violet) 34%,var(--pf-border-soft));border-radius:11px;background:color-mix(in srgb,var(--pf-violet) 10%,var(--pf-panel));font:650 10px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--pf-violet);}
.pf-pub-fields{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:13px 14px;}
.pf-pub-field{display:flex;flex-direction:column;gap:6px;}
.pf-pub-wide{grid-column:1/-1;}
.pf-pub-label{font-size:11.5px;font-weight:650;color:var(--pf-ink);}
.pf-pub-field small{font-size:10.5px;line-height:1.55;color:var(--pf-muted);}
.pf-pub-input{display:block;width:100%;height:37px;padding:8px 11px;border:1px solid var(--pf-border);border-radius:10px;background:var(--pf-panel2);color:var(--pf-ink);font-size:12.5px;line-height:1.4;outline:none;transition:border-color .18s ease,box-shadow .18s ease,background .18s ease;}
.pf-pub-input::placeholder{color:color-mix(in srgb,var(--pf-muted) 72%,transparent);}
.pf-pub-input:hover{border-color:color-mix(in srgb,var(--pf-cyan) 40%,var(--pf-border));}
.pf-pub-input:focus{border-color:var(--pf-focus);box-shadow:0 0 0 3px color-mix(in srgb,var(--pf-focus) 18%,transparent);background:color-mix(in srgb,var(--pf-panel2) 86%,var(--pf-cyan) 4%);}
.pf-pub-input[aria-invalid="true"]{border-color:var(--pf-amber);box-shadow:0 0 0 3px color-mix(in srgb,var(--pf-amber) 12%,transparent);}
.pf-pub-segment{display:inline-flex;align-items:center;gap:3px;padding:3px;border:1px solid var(--pf-border-soft);border-radius:11px;background:var(--pf-panel2);width:fit-content;}
.pf-pub-seg{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:29px;padding:5px 11px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--pf-muted);font-size:11px;font-weight:620;cursor:pointer;transition:all .16s ease;}
.pf-pub-seg:hover{color:var(--pf-ink);}
.pf-pub-seg[aria-pressed="true"]{border-color:color-mix(in srgb,var(--pf-cyan) 32%,var(--pf-border-soft));background:color-mix(in srgb,var(--pf-cyan) 10%,var(--pf-panel));color:var(--pf-ink);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pf-ink) 6%,transparent);}
.pf-pub-seg[aria-pressed="true"] svg{color:var(--pf-cyan);}
.pf-pub-form-foot{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-top:16px;padding-top:14px;border-top:1px solid var(--pf-border-soft);}
.pf-pub-form-foot small{font-size:10.5px;line-height:1.55;color:var(--pf-muted);}
.pf-pub-dry{min-height:38px;padding:8px 15px;font-size:12px;flex:none;}
.pf-pub-dry:disabled,.pf-pub-go:disabled{opacity:.48;cursor:not-allowed;transform:none !important;box-shadow:none !important;}
.pf-pub-side{display:flex;flex-direction:column;gap:14px;}
.pf-pub-trust{padding:18px 18px 15px;}
.pf-pub-trust h4,.pf-pub-jobs h4{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:700;color:var(--pf-ink);}
.pf-pub-trust h4 svg{color:var(--pf-cyan);}
.pf-pub-trust ol{display:flex;flex-direction:column;gap:11px;margin:14px 0 13px !important;list-style:none;}
.pf-pub-trust li{display:flex;align-items:flex-start;gap:9px;}
.pf-pub-trust li>span{flex:none;display:grid;place-items:center;width:23px;height:23px;border-radius:8px;border:1px solid var(--pf-border-soft);background:color-mix(in srgb,var(--pf-violet) 9%,transparent);color:var(--pf-violet);font:650 8px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;}
.pf-pub-trust li p{font-size:11px;line-height:1.7;color:var(--pf-muted);}
.pf-pub-root{display:flex;flex-direction:column;gap:4px;padding-top:11px;border-top:1px solid var(--pf-border-soft);}
.pf-pub-root span{font-size:9px;letter-spacing:.09em;text-transform:uppercase;font-weight:650;color:var(--pf-muted);}
.pf-pub-root code{font-size:9.5px;line-height:1.55;color:color-mix(in srgb,var(--pf-ink) 68%,var(--pf-muted));overflow-wrap:anywhere;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;}
.pf-pub-jobs{padding:17px 14px 12px;}
.pf-pub-jobs-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 3px 9px;}
.pf-pub-jobs-head h4 svg{color:var(--pf-violet);}
.pf-pub-jobs-head .pf-btn-quiet{min-height:25px;padding:3px 6px;font-size:10px;gap:4px;}
.pf-pub-empty{padding:7px 4px 5px;font-size:11px;line-height:1.7;color:var(--pf-muted);}
.pf-pub-job-list{display:flex;flex-direction:column;gap:5px;}
.pf-pub-job-item{appearance:none;display:flex;align-items:flex-start;gap:8px;width:100%;padding:9px 8px;border:1px solid transparent;border-radius:11px;background:transparent;text-align:left;color:var(--pf-ink);cursor:pointer;transition:background .16s ease,border-color .16s ease;}
.pf-pub-job-item:hover{background:color-mix(in srgb,var(--pf-ink) 4%,transparent);border-color:var(--pf-border-soft);}
.pf-pub-job-item[data-selected="true"]{background:color-mix(in srgb,var(--pf-violet) 9%,transparent);border-color:color-mix(in srgb,var(--pf-violet) 28%,var(--pf-border-soft));}
.pf-pub-job-status{flex:none;display:grid;place-items:center;width:23px;height:23px;border-radius:8px;background:color-mix(in srgb,var(--pf-muted) 12%,transparent);color:var(--pf-muted);}
.pf-pub-job-item[data-status="completed"] .pf-pub-job-status{background:color-mix(in srgb,var(--pf-cyan) 14%,transparent);color:var(--pf-cyan);}
.pf-pub-job-item[data-status="failed"] .pf-pub-job-status{background:color-mix(in srgb,var(--pf-pink) 13%,transparent);color:var(--pf-pink);}
.pf-pub-job-item[data-status="running"] .pf-pub-job-status{background:color-mix(in srgb,var(--pf-violet) 14%,transparent);color:var(--pf-violet);}
.pf-pub-job-copy{display:flex;flex-direction:column;gap:1px;flex:1;min-width:0;}
.pf-pub-job-copy strong{font-size:11.5px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.pf-pub-job-copy small{font-size:9.5px;line-height:1.5;color:var(--pf-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.pf-pub-job-action{flex:none;display:inline-flex;align-items:center;gap:2px;margin-top:3px;color:var(--pf-muted);font-size:9.5px;}
.pf-pub-plan{padding:21px 22px 22px;overflow:hidden;background:radial-gradient(90% 120% at 100% 0%,color-mix(in srgb,var(--pf-cyan) 7%,transparent),transparent 58%),var(--pf-panel);}
.pf-pub-plan-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:15px;}
.pf-pub-plan-head h4{font-size:21px;font-weight:730;letter-spacing:-.02em;color:var(--pf-ink);margin:5px 0 4px !important;}
.pf-pub-plan-head p:not(.pf-eyebrow){font-size:11.5px;color:var(--pf-muted);}
.pf-pub-plan-id{display:flex;flex-direction:column;align-items:flex-end;gap:4px;}
.pf-pub-plan-id span{font-size:9px;letter-spacing:.09em;text-transform:uppercase;color:var(--pf-muted);font-weight:650;}
.pf-pub-plan-id code{padding:5px 9px;border:1px solid color-mix(in srgb,var(--pf-violet) 29%,var(--pf-border-soft));border-radius:9px;background:color-mix(in srgb,var(--pf-violet) 9%,var(--pf-panel2));font:600 10.5px/1.3 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--pf-violet);letter-spacing:.03em;}
.pf-pub-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;}
.pf-pub-fact{display:flex;flex-direction:column;gap:4px;padding:11px 12px;border:1px solid var(--pf-border-soft);border-radius:12px;background:color-mix(in srgb,var(--pf-panel2) 68%,transparent);}
.pf-pub-fact>span:first-child{font-size:9.5px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--pf-muted);}
.pf-pub-fact>strong{font-size:12.5px;font-weight:650;color:var(--pf-ink);line-height:1.5;overflow-wrap:anywhere;}
.pf-pub-fact-accent{border-color:color-mix(in srgb,var(--pf-violet) 30%,var(--pf-border-soft));background:linear-gradient(135deg,color-mix(in srgb,var(--pf-violet) 10%,var(--pf-panel2)),color-mix(in srgb,var(--pf-cyan) 5%,var(--pf-panel2)));}
.pf-pub-versions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px;}
.pf-pub-versions code{padding:2px 6px;border:1px solid var(--pf-border-soft);border-radius:6px;background:color-mix(in srgb,var(--pf-ink) 4%,transparent);font:600 10.5px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--pf-muted);}
.pf-pub-versions code:last-child{border-color:color-mix(in srgb,var(--pf-cyan) 32%,var(--pf-border-soft));color:var(--pf-cyan);}
.pf-pub-versions svg{color:var(--pf-violet);}
.pf-pub-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:1px;}
.pf-pub-tags em{font-style:normal;padding:2px 6px;border-radius:5px;border:1px solid var(--pf-border-soft);font-size:9px;font-weight:620;color:var(--pf-muted);}
.pf-pub-tags em[data-tone="ok"]{border-color:color-mix(in srgb,var(--pf-cyan) 32%,var(--pf-border-soft));color:var(--pf-cyan);background:color-mix(in srgb,var(--pf-cyan) 7%,transparent);}
.pf-pub-tags em[data-tone="new"]{border-color:color-mix(in srgb,var(--pf-amber) 35%,var(--pf-border-soft));color:var(--pf-amber);background:color-mix(in srgb,var(--pf-amber) 7%,transparent);}
.pf-pub-url{font-size:10px;line-height:1.5;overflow-wrap:anywhere;}
.pf-pub-warnings{margin-top:10px !important;padding:10px 12px;border:1px solid color-mix(in srgb,var(--pf-amber) 31%,var(--pf-border-soft));border-radius:12px;background:color-mix(in srgb,var(--pf-amber) 6%,var(--pf-panel));}
.pf-pub-warnings>strong{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:var(--pf-ink);}
.pf-pub-warnings>strong svg{color:var(--pf-amber);}
.pf-pub-warnings ul{display:flex;flex-direction:column;gap:3px;margin:6px 0 0 !important;padding:0 0 0 16px !important;list-style:disc;font-size:10.5px;line-height:1.7;color:var(--pf-muted);}
.pf-pub-plan-cols{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:17px;margin-top:16px;}
.pf-pub-plan h5{font-size:10px;font-weight:680;letter-spacing:.08em;text-transform:uppercase;color:var(--pf-muted);margin-bottom:8px !important;}
.pf-pub-plan-steps{display:flex;flex-direction:column;gap:5px;list-style:none;}
.pf-pub-plan-steps li{display:flex;align-items:flex-start;gap:8px;font-size:11px;line-height:1.6;color:var(--pf-ink);}
.pf-pub-step-dot{flex:none;display:grid;place-items:center;width:21px;height:21px;margin-top:0;border:1px solid var(--pf-border-soft);border-radius:7px;background:color-mix(in srgb,var(--pf-ink) 3%,transparent);font:600 8px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--pf-muted);}
.pf-pub-step-text{flex:1;padding-top:1px;}
.pf-pub-risk{flex:none;display:inline-flex;align-items:center;gap:3px;margin-top:2px;padding:1px 5px;border-radius:5px;border:1px solid color-mix(in srgb,var(--pf-amber) 27%,var(--pf-border-soft));background:color-mix(in srgb,var(--pf-amber) 7%,transparent);font-size:8.5px;line-height:1.5;font-style:normal;font-weight:600;color:var(--pf-amber);white-space:nowrap;}
.pf-pub-risk[data-local="true"]{border-color:var(--pf-border-soft);background:transparent;color:var(--pf-muted);}
.pf-pub-artifacts{display:flex;flex-direction:column;gap:4px;padding:12px 12px 11px;border:1px solid var(--pf-border-soft);border-radius:12px;background:color-mix(in srgb,var(--pf-panel2) 64%,transparent);align-self:start;}
.pf-pub-artifacts span{font-size:9px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--pf-muted);margin-top:4px;}
.pf-pub-artifacts span:first-child{margin-top:0;}
.pf-pub-artifacts code{font:500 9.5px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:color-mix(in srgb,var(--pf-ink) 78%,var(--pf-muted));overflow-wrap:anywhere;}
.pf-pub-artifacts strong{font-size:10.5px;font-weight:600;color:var(--pf-ink);}
.pf-pub-confirm{margin-top:17px;padding:15px 16px 14px;border:1px solid color-mix(in srgb,var(--pf-border-soft) 90%,transparent);border-radius:15px;background:linear-gradient(135deg,color-mix(in srgb,var(--pf-panel2) 80%,var(--pf-violet) 10%),color-mix(in srgb,var(--pf-panel2) 90%,var(--pf-amber) 3%));transition:border-color .2s ease,box-shadow .2s ease,background .2s ease;}
.pf-pub-confirm[data-ready="true"]{border-color:color-mix(in srgb,var(--pf-cyan) 42%,var(--pf-border-soft));background:linear-gradient(135deg,color-mix(in srgb,var(--pf-panel2) 80%,var(--pf-cyan) 10%),color-mix(in srgb,var(--pf-panel2) 88%,var(--pf-violet) 8%));box-shadow:0 0 0 1px color-mix(in srgb,var(--pf-cyan) 9%,transparent),0 16px 35px -30px var(--pf-cyan);}
.pf-pub-confirm-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;}
.pf-pub-confirm-head h4{font-size:17px;font-weight:720;color:var(--pf-ink);margin-top:4px !important;}
.pf-pub-lock{flex:none;display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border:1px solid color-mix(in srgb,var(--pf-amber) 31%,var(--pf-border-soft));border-radius:999px;color:var(--pf-amber);font:650 8.5px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.08em;}
.pf-pub-confirm[data-ready="true"] .pf-pub-lock{border-color:color-mix(in srgb,var(--pf-cyan) 38%,var(--pf-border-soft));color:var(--pf-cyan);}
.pf-pub-confirm-lead{font-size:11px;line-height:1.75;color:var(--pf-muted);margin:7px 0 11px !important;max-width:650px;}
.pf-pub-phrase-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;}
.pf-pub-phrase-row>span:first-child{font-size:9px;letter-spacing:.07em;text-transform:uppercase;font-weight:650;color:var(--pf-muted);}
.pf-pub-phrase{display:inline-block;padding:5px 9px;border:1px solid color-mix(in srgb,var(--pf-amber) 34%,var(--pf-border-soft));border-radius:8px;background:color-mix(in srgb,var(--pf-panel) 74%,transparent);font:620 12px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--pf-ink);letter-spacing:.01em;overflow-wrap:anywhere;user-select:all;}
.pf-pub-confirm[data-ready="true"] .pf-pub-phrase{border-color:color-mix(in srgb,var(--pf-cyan) 44%,var(--pf-border-soft));}
.pf-pub-copy{min-height:27px !important;padding:3px 7px !important;font-size:10px !important;gap:4px !important;}
.pf-pub-confirm-state{display:inline-flex;align-items:center;gap:4px;font-size:10px;line-height:1.5;color:var(--pf-amber);margin-left:auto;text-align:right;}
.pf-pub-confirm-state[data-ready="true"]{color:var(--pf-cyan);}
.pf-pub-confirm-field{display:flex;flex-direction:column;gap:5px;}
.pf-pub-confirm-field>span{font-size:10px;font-weight:620;color:var(--pf-muted);}
.pf-pub-confirm-input{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace !important;font-size:12px !important;}
.pf-pub-confirm-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:11px;flex-wrap:wrap;}
.pf-pub-confirm-actions .pf-btn-quiet{font-size:11px;}
.pf-pub-go{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:37px;padding:8px 14px;border:1px solid rgba(255,255,255,.3);border-radius:11px;background:linear-gradient(118deg,#8be9ff 0%,#a99cff 54%,#ffacd8 100%);color:#0b1020;font-size:11.5px;font-weight:720;cursor:pointer;box-shadow:0 14px 28px -16px rgba(124,108,255,.85);transition:transform .16s ease,box-shadow .16s ease,opacity .16s ease;}
.pf-pub-go:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 17px 31px -15px var(--pf-violet);}
.pf-pub-go:active:not(:disabled){transform:scale(.985);}
.pf-pub-job{padding:20px 22px 19px;scroll-margin-top:16px;}
.pf-pub-job[data-status="running"]{border-color:color-mix(in srgb,var(--pf-violet) 33%,var(--pf-border-soft));background:radial-gradient(90% 130% at 100% 0%,color-mix(in srgb,var(--pf-violet) 9%,transparent),transparent 55%),var(--pf-panel);}
.pf-pub-job[data-status="failed"]{border-color:color-mix(in srgb,var(--pf-pink) 35%,var(--pf-border-soft));}
.pf-pub-job-head{display:flex;align-items:flex-start;justify-content:space-between;gap:15px;flex-wrap:wrap;margin-bottom:13px;}
.pf-pub-job-head h4{font-size:20px;font-weight:730;letter-spacing:-.015em;color:var(--pf-ink);margin:5px 0 4px !important;overflow-wrap:anywhere;}
.pf-pub-job-head h4 span{color:var(--pf-ink);}
.pf-pub-job-head h4 em{font-style:normal;font-weight:500;color:var(--pf-muted);font-size:.7em;}
.pf-pub-job-meta{font-size:10px;color:var(--pf-muted);}
.pf-pub-status{flex:none;display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border:1px solid var(--pf-border-soft);border-radius:999px;background:color-mix(in srgb,var(--pf-ink) 4%,transparent);font-size:11px;font-weight:680;color:var(--pf-muted);}
.pf-pub-status[data-status="running"]{border-color:color-mix(in srgb,var(--pf-violet) 38%,var(--pf-border-soft));color:var(--pf-violet);background:color-mix(in srgb,var(--pf-violet) 8%,transparent);}
.pf-pub-status[data-status="completed"]{border-color:color-mix(in srgb,var(--pf-cyan) 38%,var(--pf-border-soft));color:var(--pf-cyan);background:color-mix(in srgb,var(--pf-cyan) 8%,transparent);}
.pf-pub-status[data-status="failed"]{border-color:color-mix(in srgb,var(--pf-pink) 38%,var(--pf-border-soft));color:var(--pf-pink);background:color-mix(in srgb,var(--pf-pink) 8%,transparent);}
.pf-pub-progress-row{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;margin-bottom:14px;}
.pf-pub-progress-row>span{font-size:9px;font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:var(--pf-muted);white-space:nowrap;}
.pf-pub-progress-row>strong{font:650 10.5px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--pf-ink);white-space:nowrap;}
.pf-pub-progress{flex:1;height:5px;border-radius:999px;background:color-mix(in srgb,var(--pf-ink) 8%,transparent);overflow:hidden;}
.pf-pub-progress i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--pf-cyan),var(--pf-violet),var(--pf-pink));transition:width .35s ease;}
.pf-pub-run-steps{display:flex;flex-direction:column;gap:5px;list-style:none;}
.pf-pub-run-steps li{display:flex;align-items:flex-start;gap:9px;padding:8px 10px;border:1px solid transparent;border-radius:10px;background:color-mix(in srgb,var(--pf-ink) 2.5%,transparent);}
.pf-pub-run-steps li[data-state="running"]{border-color:color-mix(in srgb,var(--pf-violet) 28%,var(--pf-border-soft));background:color-mix(in srgb,var(--pf-violet) 7%,transparent);}
.pf-pub-run-steps li[data-state="done"]{background:color-mix(in srgb,var(--pf-cyan) 4%,transparent);}
.pf-pub-run-steps li[data-state="failed"]{border-color:color-mix(in srgb,var(--pf-pink) 34%,var(--pf-border-soft));background:color-mix(in srgb,var(--pf-pink) 6%,transparent);}
.pf-pub-run-icon{flex:none;display:grid;place-items:center;width:23px;height:23px;border:1px solid var(--pf-border-soft);border-radius:8px;color:var(--pf-muted);background:var(--pf-panel2);}
.pf-pub-run-steps li[data-state="done"] .pf-pub-run-icon{border-color:color-mix(in srgb,var(--pf-cyan) 35%,var(--pf-border-soft));color:var(--pf-cyan);background:color-mix(in srgb,var(--pf-cyan) 9%,var(--pf-panel2));}
.pf-pub-run-steps li[data-state="running"] .pf-pub-run-icon{border-color:var(--pf-violet);color:#fff;background:linear-gradient(135deg,var(--pf-violet),var(--pf-cyan));}
.pf-pub-run-steps li[data-state="failed"] .pf-pub-run-icon{border-color:var(--pf-pink);color:var(--pf-pink);background:color-mix(in srgb,var(--pf-pink) 9%,var(--pf-panel2));}
.pf-pub-run-copy{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0;}
.pf-pub-run-copy strong{font-size:11px;line-height:1.55;font-weight:620;color:var(--pf-ink);}
.pf-pub-run-copy small{font-size:10px;line-height:1.6;color:var(--pf-muted);overflow-wrap:anywhere;}
.pf-pub-run-steps li>em{flex:none;font-style:normal;font-size:9.5px;font-weight:600;color:var(--pf-muted);padding-top:2px;}
.pf-pub-run-steps li[data-state="done"]>em{color:var(--pf-cyan);}
.pf-pub-run-steps li[data-state="running"]>em{color:var(--pf-violet);}
.pf-pub-run-steps li[data-state="failed"]>em{color:var(--pf-pink);}
.pf-pub-result{margin-top:15px;padding:14px 15px;border:1px solid color-mix(in srgb,var(--pf-cyan) 34%,var(--pf-border-soft));border-radius:14px;background:radial-gradient(85% 130% at 95% 0%,color-mix(in srgb,var(--pf-cyan) 11%,transparent),transparent 55%),color-mix(in srgb,var(--pf-panel2) 72%,var(--pf-cyan) 5%);}
.pf-pub-result-title{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:11px;}
.pf-pub-result-title>span{display:grid;place-items:center;width:25px;height:25px;border-radius:8px;background:linear-gradient(140deg,var(--pf-cyan),var(--pf-violet));color:#fff;}
.pf-pub-result-title strong{font-size:13px;font-weight:720;color:var(--pf-ink);margin-right:4px;}
.pf-pub-result-title code{font-size:9.5px;color:var(--pf-muted);overflow-wrap:anywhere;}
.pf-pub-result-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px 15px;}
.pf-pub-result-grid>div{display:flex;flex-direction:column;gap:2px;min-width:0;}
.pf-pub-result-grid span{font-size:9px;letter-spacing:.05em;text-transform:uppercase;font-weight:650;color:var(--pf-muted);}
.pf-pub-result-grid a,.pf-pub-result-grid code{font-size:10.5px;line-height:1.6;overflow-wrap:anywhere;}
.pf-pub-result-grid code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--pf-ink);}
.pf-pub-result-wide{grid-column:1/-1;}
.pf-pub-hash{word-break:break-all;}
.pf-pub-failure{margin-top:15px;padding:13px 14px;border:1px solid color-mix(in srgb,var(--pf-pink) 34%,var(--pf-border-soft));border-radius:13px;background:color-mix(in srgb,var(--pf-pink) 6%,var(--pf-panel2));}
.pf-pub-failure>strong{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:700;color:var(--pf-pink);margin-bottom:8px;}
.pf-pub-failure dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 12px;margin:0 0 8px !important;font-size:10.5px;line-height:1.65;}
.pf-pub-failure dt{color:var(--pf-muted);font-weight:600;}
.pf-pub-failure dd{margin:0;color:var(--pf-ink);overflow-wrap:anywhere;}
.pf-pub-failure p{font-size:10.5px;line-height:1.7;color:var(--pf-muted);margin-top:4px !important;overflow-wrap:anywhere;}
.pf-pub-failure code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--pf-ink);}
.pf-pub-empty-hero{display:flex;align-items:center;justify-content:center;gap:8px;padding:13px 16px;border:1px dashed var(--pf-border);border-radius:14px;color:var(--pf-muted);font-size:11px;}
.pf-pub-empty-hero svg{color:var(--pf-violet);opacity:.8;}
.pf-tab-count[data-hot="true"]{border-color:color-mix(in srgb,var(--pf-cyan) 36%,var(--pf-border-soft));color:var(--pf-cyan);background:color-mix(in srgb,var(--pf-cyan) 7%,transparent);font-size:8px;letter-spacing:.05em;}
@media (max-width: 1060px){
  .pf-pub-grid{grid-template-columns:minmax(0,1fr);}
  .pf-pub-side{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start;}
  .pf-pub-rail{grid-template-columns:repeat(4,minmax(0,1fr));row-gap:4px;}
  .pf-pub-rail-link{display:none;}
}
@media (max-width: 780px){
  .pf-pub-head{padding:20px 18px;gap:13px;}
  .pf-pub-orb{width:88px;height:88px;margin-right:0;}
  .pf-pub-orb svg{width:34px;height:34px;}
  .pf-pub-orb::before{inset:7px;}
  .pf-pub-orb i,.pf-pub-orb b,.pf-pub-orb em{display:none;}
  .pf-pub-fields{grid-template-columns:minmax(0,1fr);}
  .pf-pub-plan-cols{grid-template-columns:minmax(0,1fr);}
  .pf-pub-side{grid-template-columns:minmax(0,1fr);}
  .pf-pub-facts{grid-template-columns:minmax(0,1fr);}
  .pf-pub-result-grid{grid-template-columns:minmax(0,1fr);}
}
@media (max-width: 560px){
  .pf-pub-head{align-items:flex-start;}
  .pf-pub-orb{display:none;}
  .pf-pub-form,.pf-pub-plan,.pf-pub-job{padding:16px 14px 15px;}
  .pf-pub-rail{grid-template-columns:repeat(2,minmax(0,1fr));padding:7px;}
  .pf-pub-rail-step{padding:5px 6px;}
  .pf-pub-confirm{padding:13px 12px;}
  .pf-pub-confirm-state{margin-left:0;flex-basis:100%;justify-content:flex-start;text-align:left;}
  .pf-pub-confirm-actions{justify-content:stretch;}
  .pf-pub-go{flex:1 1 100%;}
  .pf-pub-confirm-actions .pf-btn-quiet{flex:1 1 auto;}
  .pf-pub-dry{width:100%;}
  .pf-pub-form-foot{justify-content:stretch;}
}
@media (prefers-reduced-motion: reduce){
  .pf-pub *,.pf-pub *::before,.pf-pub *::after{animation:none !important;transition:none !important;}
}
`;

    // ────────────────────────────────────────────────────────────────────────
    // 11. Cordis registration
    // ────────────────────────────────────────────────────────────────────────

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'plugin-dev-forge: dictionaries');
      ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
        name: 'plugins.bundle.config',
        key: PACKAGE_NAME,
        locale: NS,
      }, ForgePanel));
    }

    return { name: MODULE_NAME, inject, apply };
  },
});
