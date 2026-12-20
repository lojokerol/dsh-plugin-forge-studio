# DSH 插件工坊 · DSH Plugin Forge Studio

> 把「我有个 DSH 插件想法」变成一份**说清楚、做出来、验得过**的交付。

[English README](README.en.md) · [完整功能说明](docs/DETAIL.zh.md) · [自动发布指南](docs/PUBLISHING.zh.md) · [更新日志](CHANGELOG.md)

**DSH 插件工坊**同时是一件可以直接安装的 DSH 插件、一个会话专家预设，以及一块嵌在「插件 → 配置」里的本地 Web 工作台。当前版本 **3.1.0**，面向 `DSH 0.3.0-rc.4` 验证；其他版本请以实际兼容性测试为准。3.1 新增面向任意插件的**自动发布面板与 `plugin_forge_publish` 工具**：Dry Run → 版本与打包 → 建仓/提交/推送 → GitHub Release → 市集索引。详见[自动发布指南](docs/PUBLISHING.zh.md)。

![DSH 插件工坊 · 工坊视图](docs/assets/forge-workshop.png)

## 为什么是它

DSH 插件开发横跨 **Agent 预设、宿主插件、浏览器半边、Slot、Locale、Profile 装配和 CUA 实机验收**。真正拖慢交付的往往不是写不出代码，而是目标含糊、边界没说清、只在源码目录里“看起来能用”，却没有在真实界面里取证。

插件工坊把这条路径收进一个循环：

```text
说清目标 → 生成任务单 → 从蓝图起步 → 实机取证 → 按 12 项清单交付 → 用 Dry Run 与二次确认发布到市集 → 把经验沉淀给下一次与自己的 AI
```

## 功能亮点

| 能力 | 你将得到 |
| --- | --- |
| **专家预设** | 会话预设「DSH 插件开发专家 · CUA」，熟悉插件架构、官方文档核对、前端效果与 CUA 实机验收，并带有适用的宿主工具 |
| **工坊 · 任务单** | 目标输入、四种插件形态、CUA 开关、边界标签、Markdown 实时预览、一键复制/下载 |
| **蓝图 · 实战路线** | 四条可复用路线，支持中英文全文检索、按形态筛选、仅看收藏、一键载入任务单 |
| **清单 · 交付证据** | 四组十二项验收，每组独立进度、单组全选/清空、全量清除二次确认、复制/下载验收报告 |
| **发布 · 全流程自动化** | 第五页签「自动发布」：面向任意新插件项目，串联校验、版本、打包、建仓、推送、Release、市集索引与核对；强制 Dry Run 和逐字二次确认，显示逐步进度、产物与失败步骤 |
| **手册 · 可沉淀经验** | 第四页签「经验手册」：内置 9 条实践，支持 Markdown 编辑与安全预览、并发冲突保护、历史快照恢复，以及结构化的快速追加表单 |
| **AI 经验工具** | 宿主注册只读优先的 `plugin_forge_lessons` 工具：Agent 可按关键词检索经验、读取完整手册或追加一条可复用经验 |
| **AI 发布工具** | 宿主注册 `plugin_forge_publish` 工具：`dry_run` / `confirm` / `status` / `cancel`；Agent 必须先展示计划并获得你的明确同意，才能逐字确认发布 |
| **界面完成度** | 中英双语、明暗主题自适应、窄屏布局、键盘焦点可见、`prefers-reduced-motion` 支持 |
| **本地优先** | 工坊浏览不加载第三方前端依赖、远程字体/图片或统计；草稿留在浏览器，经验手册由本机 Host 以纯 Markdown 保存。自动发布只通过本机 `git` / `gh` / `npm` 操作你指定的项目，Dry Run 仅只读查询 GitHub，正式发布须由你二次确认 |

更多截图与逐项说明见 [完整功能说明](docs/DETAIL.zh.md)。

## 安装

### 方式 A · 在 DSH 市集索引中发现（推荐）

本仓库根目录提供符合 **DSH plugin market index format 1** 的 [`index.json`](index.json)，它固定在可复现的 Git commit 上。

1. 打开 DSH 的「插件」页。
2. 在实验性插件区域启用「自定义插件索引」。
3. 选择「添加索引源」，粘贴：

   ```text
   https://raw.githubusercontent.com/lojokerol/dsh-plugin-forge-studio/main/index.json
   ```

4. 搜索 **插件工坊**、**DSH Plugin Forge**、`dsh-plugin-forge-studio` 或“插件开发 / 实机验收”等关键词。
5. 安装并启用 **DSH 插件工坊**（`dsh-plugin-forge-studio`）。

也可以直接输入仓库地址 `https://github.com/lojokerol/dsh-plugin-forge-studio`，让支持 Git 自定义索引的 DSH 版本读取同一份索引。

> 如果暂时搜不到，请确认自定义插件索引已启用、索引 URL 可访问；GitHub raw 可能有短暂缓存，可先打开上面的 URL 确认返回 JSON。

### 方式 B · 从源码目录开发安装

适用于修改界面或调试插件：

```powershell
git clone https://github.com/lojokerol/dsh-plugin-forge-studio.git
cd dsh-plugin-forge-studio
npm test
```

将源码目录加入你的 DSH profile 的 bundle 依赖并在「插件」页重载。安装后应看到：

- 预设选择器里的「DSH 插件开发专家 · CUA」；
- 插件列表里的「DSH 插件工坊」；
- 打开其配置后的工坊、蓝图、清单、经验手册、自动发布五段式工作台。

## 使用

### 1. 选择专家预设

新建会话，在预设中选「DSH 插件开发专家 · CUA」。它会按照“先核对事实 → 再动手 → CUA 实机验收 → 留证据”的顺序工作。

可以直接这样提问：

```text
帮我做一个 DSH 插件：在插件配置页里增加一个学习进度面板。
先核对当前 DSH 的扩展点和官方 manifest 约束，给我实现方案；
我确认后实现，并用 CUA 在真实界面里截图验证。
```

```text
我的插件升级 DSH 后配置页空白了。先读插件日志和浏览器半边入口，
定位是加载失败、slot key 变化还是客户端异常，再修复并回归测试。
```

### 2. 在工作台写任务单

打开「插件 → 插件工坊 → 配置」：

1. 在 **工坊** 写下目标，选择形态、是否要 CUA 实机验收和边界；
2. 点「生成任务单」，复制或下载 Markdown；
3. 不确定从哪里起步时，切到 **蓝图** 搜索并载入一条路线；
4. 实现完成后切到 **清单**，逐项勾选并导出验收报告；
5. 切到 **经验手册**，把这次真正解决过问题的经验补进去。下次在会话里直接问：“用 `plugin_forge_lessons` 查一下 EADDRINUSE 和 CUA 的经验”，或自己打开手册继续写。

### 3. 自动发布到 GitHub 与 DSH 市集

打开工坊底部的 **自动发布**，填写插件项目的绝对路径、版本策略和可选仓库设置，先点 **运行 Dry Run**。预检会列出目标版本、仓库、产物目录、索引 URL、未提交文件警告和远端写入步骤；核对后逐字输入确认短语才会解锁发布。也可以让 Agent 使用 `plugin_forge_publish` 先做 Dry Run，再由你明确同意确认。

发布器不限于工坊自身，可用于其他符合 npm + GitHub 结构的 DSH 插件项目。环境要求（Node.js、npm、Git、已登录的 GitHub CLI）、七步细节、产物位置、错误码与失败处理见[自动发布指南](docs/PUBLISHING.zh.md)。

### 4. 保存与隐私

- 草稿、收藏、勾选状态保存在浏览器 `localStorage`，键为 `dsh.pluginForge.draft.v1`。清理站点数据、更换端口/来源、隐私窗口关闭或卸载后清除数据，都可能丢失草稿；长期保存请导出任务单/报告。
- 经验手册由 Host 写到本机 `~/.dsh/plugin-forge/lessons.md`（可用环境变量 `DSH_PLUGIN_FORGE_DIR` 改目录），首次使用时从 `lessons.seed.md` 初始化；不写入浏览器本地存储，也不上传网络。文件旁边保留最近 8 份历史快照。
- 手册是纯 Markdown，可以直接用编辑器备份或迁移。不要把访问令牌、账号密码、客户隐私或内部凭据写进去；先脱敏再沉淀。
- 报告是人工勾选的交付记录，不是自动审计、安全认证或签名。
- 插件不会修改 DSH 安装目录、宿主源码或其他插件。
- 自动发布是你显式触发的动作：Dry Run 不写项目或远端；正式确认后会修改所选项目的版本/索引文件、生成打包产物、提交并推送代码、创建 Release 并上传资产。远端写入不会在后续步骤失败时自动回滚。

## 界面预览

| 蓝图：搜索、收藏、载入 | 清单：分组验收与报告 |
| --- | --- |
| ![蓝图视图](docs/assets/forge-blueprints.png) | ![清单视图](docs/assets/forge-checklist.png) |

![经验手册：Markdown 编辑、历史快照与 AI 经验检索](docs/assets/forge-field-notes.png)

## 架构速览

```text
dsh-plugin-forge-studio/
├─ package.json          # npm 发布元数据 + dsh.bundle / dsh.client 声明
├─ cordis.patch.yml      # 专家预设、人格与工坊插件装配；覆盖层按 id 生效
├─ index.js              # 宿主半边：经验存储、发布 API、两个 Agent 工具与发布器装配
├─ publisher.js          # 零依赖发布引擎：Dry Run 计划、git/npm/gh 流水线、任务状态机
├─ client.js             # 浏览器半边：数据、五段视图、Markdown 预览、样式、slot/locale 注册
├─ lessons.seed.md       # 9 条内置经验，首次使用时初始化本机手册
├─ icon.svg              # 插件图标（≤32 KiB，可被市场索引用 data URL 内联）
├─ locale/               # 插件详情页的中英元数据 → docs/DETAIL*.md
├─ persona-prefix.md     # 专家预设的人格与方法论补充
├─ docs/                 # 双语详情、自动发布指南、截图素材
├─ market.config.json    # 市场索引的分类、标签、关键词、时间戳
├─ index.json            # 生成产物：DSH market format 1
├─ scripts/              # 验证、经验与发布器测试、索引、打包、干净安装冒烟
└─ .github/workflows/    # CI
```

### 浏览器半边做了什么

`client.js` 通过 `window.__ModuleLoader__.load({ id: 'dsh-plugin-forge-studio', factory })` 注册浏览器模块，工厂返回 `{ name, inject, apply }`。`apply(ctx)` 只做两件事：

1. `ctx.locale.register(NS, { zh, en })` 注册双语字典；
2. `ctx.slots.inject('plugins.bundle.config', …)` 把 `ForgePanel` 注入包名对应的配置 slot。

`ForgePanel` 内部有五个视图；经验手册视图通过同源 `/api/plugin-forge` 读写 Host 文件。写请求附带 `X-Plugin-Forge: 1`，保存使用「读取时哈希」做乐观并发控制，旧页面的保存会得到 409 而不会静默覆盖新内容。

所有 CSS 都限定在 `.pf-shell` / `.pf-*` 作用域内，并映射 DSH 语义 token（如 `--dsw-alias-bg-layer-1`、`--dsw-alias-label-primary`、`--dsw-alias-link`）到内部 `--pf-*` 变量，以跟随宿主明暗主题。

### 宿主半边做了什么

`index.js` 导出 `name`、`inject: ['webServer', 'tools']` 与 `apply(ctx)`。它注册需要登录态的 `/api/plugin-forge` 路由、`plugin_forge_lessons` 与 `plugin_forge_publish` 两个 Agent 工具，并将所有注册收进 `ctx.effect` 以便卸载时释放。经验数据层用串行队列、写临时文件再原子重命名与历史快照，保证两个写入入口不互相丢更新；经验工具支持 `search / read / list / record`，不提供删除或整篇覆盖。发布引擎位于 `publisher.js`（独立导出、可用自定义 runner 测试），通过 `createPublisher()` 管理 15 分钟待确认计划与单任务发布作业；REST 路由位于 `/api/plugin-forge/publish/*`，写请求需要 `X-Plugin-Forge: 1`。预设与工坊插件由 `cordis.patch.yml` 装配；浏览器半边由 `package.json` 的 `dsh.client` 声明。二者不能混为同一个入口。

### 本地数据模型

| 存储键 | 内容 | 清洗/兼容 |
| --- | --- | --- |
| `dsh.pluginForge.draft.v1` | 浏览器：目标、形态、CUA、边界、勾选、收藏、页签 | `normalise*` 逐字段清洗；旧草稿缺少收藏字段时安全降级为空 |
| `~/.dsh/plugin-forge/lessons.md` | 本机 Host：经验手册纯 Markdown | 首启从 `lessons.seed.md` 写入；改前保留最多 8 份 `lessons.*.bak.md` 快照；`DSH_PLUGIN_FORGE_DIR` 可重定向 |
| `~/.dsh/plugin-forge/releases/` | 本机 Host：发布产物 tarball、SHA-256、`release-manifest.json` | 可用 `DSH_PLUGIN_FORGE_RELEASES` 重定向；失败时保留已生成产物 |

## 开发

环境：Node.js ≥ 22.11（已在 v24 验证）、npm、Git；无需安装第三方依赖即可执行自检。

```powershell
npm test                  # 元数据、语法、locale、client、安全边界自检
npm run test:publisher    # 发布器行为测试：预检、二次确认、任务状态机、REST 路由、工具
npm run test:lessons      # 经验手册行为测试：并发、冲突、快照、工具与路由装配
npm run build             # 发布模式自检（要求截图素材等）
npm run market:index      # 从 HEAD 与 market.config.json 生成 index.json
npm run market:check      # 核对索引与固定源码是否一致
npm run pack:dist         # npm pack + 内容检查 + dist/release-manifest.json
npm run smoke             # 把 tarball 装进干净临时项目并导入宿主入口
npm run release:check     # 以上发布链路（先完成 Git 提交）
```

### 修改界面

1. 优先改 `client.js` 内对应的数据表/组件/`CSS` 模板段；
2. 运行 `node --check client.js` 和 `npm test`；
3. 在 DSH「插件」页重载插件，重新打开工坊配置；
4. 按下方清单在真实 GUI 走一遍，不要只看控制台无报错。

### 改了元数据不生效？

- 确认 `locale/zh.json`、`locale/en.json` 的 `meta.detail` 与 `docs/` 文件名大小写完全一致；
- 确认 `package.json` 的 `files` 包含相关文件；
- 重载插件后重新打开详情；元数据可能被宿主缓存。
- 版本号变更时同步 `package.json`、`locale` 文案、`docs`、`CHANGELOG.md` 与 `client.js` 的 `FORGE_VERSION`。

### 本地开发提示

- `client.js` 中 `FORGE_VERSION` 当前为 `3.1`，展示为 `v3.1`。
- 四类蓝图位于 `BLUEPRINTS`，验收项位于 `AUDIT`，任务单生成位于 `PROMPT_COPY`。
- 新增蓝图时，`id` 必须唯一，且被收藏白名单 `normaliseFavorites` 识别；补齐中英字段。
- 蓝图数量（四条）、验收项数量（十二项）是静态产品文案，改数量时需同步多处与文档。

## 验收清单

- [ ] 插件列表出现「DSH 插件工坊」，配置页看到 v3.1 主视觉且无白屏/控制台异常。
- [ ] 工坊：输入目标、切换形态与 CUA、点选/取消边界标签、生成任务单；复制和下载可用。
- [ ] 草稿：切换页签/语言/刷新后，目标、形态、边界、勾选、收藏仍存在（未禁用 localStorage 时）。
- [ ] 蓝图：中英文关键词、形态筛选、仅看收藏、空结果说明与清除、收藏计数、载入回填正确。
- [ ] 清单：逐项勾选、单组全选/清除、进度与完成态更新；全量清除需二次点击，约 4.5 秒后解除。
- [ ] 报告：复制/下载 Markdown 成功；时间、进度、目标、形态、复选框与界面一致。
- [ ] 主题与窄屏：明暗主题可读；约 720/560px 不横向溢出，长文本正常换行。
- [ ] 键盘与动效：Tab/Enter/Space 可操作、焦点可见；减少动态效果时无持续动画。
- [ ] 权限边界：剪贴板或下载被拒绝时有提示，面板不因异常卡死。
- [ ] 经验手册：首次打开看到 9 条种子；编辑并保存后刷新仍在；预览里的 HTML 被当纯文本，不执行脚本；两个页面同时保存时，旧页面收到冲突提示而不是静默覆盖。
- [ ] 经验手册：快速追加成功、历史快照可以恢复且恢复前会再次确认；浏览器断网或 Host 路由不可用时显示可恢复错误。
- [ ] AI 工具：新会话里让 Agent 搜 `EADDRINUSE` 能返回匹配条目；追加一条后 `lessons.md` 与界面同时出现新条目；工具请求不能绕过登录态。
- [ ] 自动发布：Dry Run 只读返回计划与警告；确认短语不匹配时按钮锁定；在测试仓库完成一次全链路发布并核对 Release、市集索引与安装。

## 发布流程

发行版自身仍可走下面的手工发布检查，也可以直接把仓库路径交给工坊的「自动发布」：

1. 更新 `package.json` 版本、`client.js` 的 `FORGE_VERSION`、`locale`/文档、`CHANGELOG.md` 和 `market.config.json` 的 `publishTimestamp`。
2. 提交源码，确保除 `index.json` 外工作树干净。
3. 运行 `npm run market:index`：索引固定到当前 HEAD 的完整源码 commit。
4. 提交 `index.json` 并 push 到 `main`。
5. 运行 `npm run release:check`，保存 `dist/` 下的 tarball 与 `release-manifest.json`；推送 tag 并创建 GitHub Release。
6. 在另一台或干净 profile 中通过 raw 索引 URL 验证搜索、安装、启用和界面。

> 说明：索引无法包含自身所在 commit 的哈希，因此 `index.json` 固定在它前一个「源码提交」上；`market:check` 会验证从该 commit 到 HEAD 除 `index.json` 外没有任何差异。npm tarball 不带 `index.json`，市场索引与 npm 包各自独立。

## 故障排查

| 现象 | 优先检查 |
| --- | --- |
| 市集搜不到 | 自定义索引是否启用；raw URL 是否返回 JSON；关键词或分类过滤是否过窄；索引 commit 是否可访问 |
| 插件可见但配置页空白 | 浏览器控制台异常；`client.js` 语法；`apply(ctx)` 是否把 `ForgePanel` 注册到 `plugins.bundle.config`；是否重载 |
| 详情页打不开 | `meta.detail` 与 `docs/` 文件名；`files` 白名单；重载后重试 |
| 中英文缺字/显示 key | 两套字典是否漏键；检查 `npm test` 的 locale parity |
| 草稿/收藏刷新丢失 | localStorage 是否被禁用；是否换了端口/来源；隐私窗口关闭会清空 |
| 经验手册打不开 | 确认 v3 宿主半边已加载、`/api/plugin-forge/health` 可访问、profile 中已启用新 bundle；旧 Host 只注册了配置页，没有手册 API |
| 经验手册保存冲突 | 另一个页面或 AI 工具更新了同一文件；点刷新载入新版并合并后重试，不要用旧内容强制覆盖 |
| 工具搜不到经验 | 确认新会话已加载 `plugin_forge_lessons`；查询多个词按 AND 匹配，可减少关键词；手册文件位于 `~/.dsh/plugin-forge/lessons.md` |
| 复制/下载无反应 | 查看面板提示；剪贴板需要用户手势/权限，下载可能被嵌入容器拦截；可手动选中文本 |
| 清空没有立即生效 | 防误触：第一次进入确认态，约 4.5 秒内再点一次才清空 |
| 打包缺文件 | 检查 `package.json#files`；`npm run pack:dist` 会逐项列出 tarball 内容并拒绝缺项 |

## 参与贡献与许可

欢迎提交 issue 和聚焦的 pull request：先说明复现环境、DSH 版本、插件版本、实际行为与期望行为；界面改动请附 CUA 或截图证据。提交代码即表示同意以以下许可发布：

[MIT](LICENSE) © 2026 lojokerol
