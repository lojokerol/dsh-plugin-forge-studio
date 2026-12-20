# 自动发布：从工作台到 DSH 市集

> 把一个已经能看到、能运行的 DSH 插件项目，变成有版本、有源码、有 Release 资产、可被市集索引检索的发布版本。

插件工坊 3.1 在「自动发布」页签中提供完整的七步流水线：

```text
校验 → 版本 → 打包 → 提交并推送 → GitHub Release → DSH 市集索引 → 核对
```

同一套能力也注册为 Agent 工具 `plugin_forge_publish`，你可以直接让会话中的 AI 先做只读预检，再由你决定是否发布。

## 开始之前

- 本机有 **Node.js ≥ 22.11** 与 **npm**；发布器不会依赖第三方 npm 包。
- 已安装 **Git**，并配置好提交身份（`user.name` / `user.email`）。
- 已安装 **GitHub CLI**，且当前账号已完成 `gh auth login`。预检会执行 `gh auth status`，仓库不存在时可通过 `gh` 创建。
- 准备发布的项目目录中有合法的 `package.json`，并已声明 DSH 清单。目标版本不能低于当前版本。
- 项目不要包含 `.env`、私钥、Cookie、凭据或云厂商配置文件；发布器发现敏感文件名会直接阻止，但不会替你做完整的内容审计。也请先看预检列出的未提交更改。

发布器面向**任意符合上述条件的插件项目**，不限于插件工坊自身。推荐先在一个干净的小项目或内部仓库上走一次 Dry Run 与正式发布。

## 两种入口

### 1. 图形面板

打开 DSH 的「插件」页 →「DSH 插件工坊」详情，在工作台底部切到 **自动发布**：

1. 填写**项目目录**（绝对路径，指向 `package.json` 所在目录）。
2. 选择**版本策略**：`patch` / `minor` / `major`，或填写精确 SemVer，例如 `1.2.0`。
3. 可选填写 GitHub 仓库名或 `owner/name`。留空时由现有 `origin` 或 `gh` 登录账号与包名推导。
4. 选择新建仓库的可见性：公开或私有。
5. 点击 **运行 Dry Run**。只有预检通过后，面板才会显示计划、目标仓库、产物目录、警告、确认短语和远端写入标记。
6. 核对计划，逐字输入确认短语。短语与计划不一致时「确认并开始发布」保持锁定。
7. 确认后查看七步进度、每步状态、错误提示、提交号、Release 链接、市集索引 URL 与 tarball 位置。

面板也列出本次 DSH 进程内的发布任务，可切换查看状态。

### 2. Agent 工具 `plugin_forge_publish`

宿主半边通过 `ctx.tools.register(...)` 注册 `plugin_forge_publish`。它的 `action` 有四种：

| action | 作用 |
| --- | --- |
| `dry_run` | 必填 `dir`；可填 `version`、`repo`、`visibility`。只读检查并生成待确认计划。 |
| `confirm` | 必填 `planId` 与 `confirmation`，只能执行尚未过期且内容未变的 Dry Run 计划。 |
| `status` | 可填 `jobId`；省略时返回最近任务。 |
| `cancel` | 必填 `planId`；只取消尚未确认的 Dry Run 计划，不能中止运行中的发布。 |

工具描述强制 Agent 先运行 `dry_run`，向你完整说明目标版本、仓库、可见性、将提交的内容和警告；只有在你**明确同意**后才可调用 `confirm`，并逐字传入返回的 `planId` 与 `confirmation`。AI 不能替你表示同意，也不能跳过 Dry Run。

你可以这样问：

```text
用 plugin_forge_publish 对 D:\Projects\my-dsh-plugin 做一次 Dry Run。
先不要发布，把目标版本、仓库、会提交什么、有没有敏感文件或未提交更改列给我。
我确认之后，你再按计划里的短语做二次确认。
```

## Dry Run 是只读的

Dry Run 会读取项目并查询 GitHub：

- 不修改 `package.json` / lockfile；
- 不生成 tarball 或写版本；
- 不执行 `git init`、commit、push、tag 或 `gh repo create`；
- 不创建 Release，不提交或推送 `index.json`。

计划包含随机 `planId`、内容指纹、15 分钟有效期与确认短语 `<包名>@<目标版本>`。执行 `confirm` 时后端会重新预检：

- 项目内容或参数发生变化 → `STALE_PLAN`，原计划作废，需要重新运行 Dry Run 并重新确认；
- 确认短语不一致 → `CONFIRMATION_MISMATCH`，不会启动任务；
- 已有发布任务运行中 → `PUBLISH_BUSY`，不会并行启动第二个发布；
- 本地已存在同名 tag 或远端已有同名 Release → 预检阻止，请换版本号。

计划只保存在当前 DSH Host 进程内存中，最多 15 分钟有效。重启 Host 或切换实例后需要重新预检。

## 七步做了什么

| 步骤 | 行为 | 风险 |
| --- | --- | --- |
| **1. 校验** | 复核目录、包名、版本、GitHub 登录、远端仓库、标签、Release、图标和敏感文件名 | 本地只读 |
| **2. 版本** | 写入 `package.json` 的目标版本；若存在 `package-lock.json` 与 `market.config.json` 也同步版本/发布时间等发布字段；若 `client.js` 中有 `FORGE_VERSION` 则同步版本标记 | 本地写入 |
| **3. 打包** | 在项目目录执行 `npm pack`，将 tarball 移入发布产物目录，生成 `SHA-256` 校验文件和 `release-manifest.json` | 本地写入 |
| **4. Git** | 无仓库时 `git init -b main`；添加远端（必要时通过 `gh repo create` 创建公开/私有仓库）；提交本次版本与工作区改动并推送分支。已有仓库复用 `origin`，不会强制覆盖历史 | **远端写入** |
| **5. Release** | 创建 annotated tag `v<目标版本>`、推送 tag，用 `gh release create` 创建 GitHub Release 并上传 tarball、checksum、manifest | **远端写入** |
| **6. 市集索引** | 在项目根生成符合 DSH plugin market index format 1 的 `index.json`，固定到刚才的源码提交，提交并推送索引 | **远端写入** |
| **7. 核对** | 检查远端分支已到索引提交、索引内容与目标版本一致、本地工作树状态 | 本地核对 |

实际执行步骤的中文说明、英文说明与风险标记会出现在 Dry Run 返回的计划中。步骤 id 固定为 `validate`、`version`、`pack`、`git`、`release`、`index`、`verify`。

## 产物与索引

默认产物目录：

```text
~/.dsh/plugin-forge/releases/<包名>-<目标版本>-<任务短 ID>/
```

作用域包名会去掉开头的 `@` 并把 `/` 换成 `-`。可用环境变量 `DSH_PLUGIN_FORGE_RELEASES` 重定向根目录。目录保留 tarball、`.sha256` 校验文件、`release-manifest.json` 与打包用的临时副本。发布成功后任务结果会给出这些文件的位置；失败时已生成的产物也会保留。

`index.json` 写在**被发布项目的根目录**，其中源码地址固定为本次源码提交。由于一个提交无法包含自己的 SHA，索引提交在源码提交之后单独产生；这与仓库原有发布流程相同。市集原始索引 URL 是：

```text
https://raw.githubusercontent.com/<owner>/<repo>/<branch>/index.json
```

私有仓库的 Release 与 raw 索引只对有权访问的账号可见；公开市集发现需要公开仓库。

## 失败时怎么办

- **先看当前步骤和错误消息**：任务里每步都有 `pending` / `running` / `done` / `failed`，`error.step` 标明失败步骤，`error.message` 是原始原因摘要。
- **不会自动回滚远端**：如果提交已推送、Release 已创建或索引已推送后失败，远端状态会保留。核对 `git status`、`git log`、远端分支、tag/Release 与任务输出后，再决定修复并重试或人工收尾。
- **认证失败**：在终端重新完成 `gh auth login`，再运行新的 Dry Run；不要在对话或发布表单里粘贴令牌。
- **工作区有未提交更改**：Dry Run 会列出数量与前若干文件。确认它们都属于要发布的改动，或先自行提交/清理掉无关文件。
- **`STALE_PLAN`**：重新 Dry Run，核对新计划并再次确认。
- **`PUBLISH_BUSY`**：等待当前任务完成，用 `status` 查询进度，不要重试启动第二个任务。
- **`REMOTE_MISMATCH` / `REMOTE_NOT_FOUND` / `REMOTE_UNSUPPORTED`**：检查 `origin` 是否指向预期的 GitHub 仓库，且与表单里填写的仓库一致。

## 对项目作者的版本约定

发布器是一个通用的 npm/GitHub 发布工具，不假设每个 DSH 插件都有 `FORGE_VERSION`、`market.config.json` 或 `package-lock.json`：

- 总会写 `package.json` 的版本；
- 文件存在且结构符合时才同步 lockfile、`market.config.json` 与 `client.js` 中的 `FORGE_VERSION`；
- 索引由项目根目录的 `market.config.json`（若存在）与 `package.json` 生成；若没有市场配置，则使用 DSH 市集生成器的最小默认值。

建议插件作者在自己的 README 中写清版本来源；如果 UI 单独显示版本，确保它和 `package.json` 同步，避免“包版本已更新、界面还显示旧版”。

## 验收记录（3.1.0）

- `npm test`：包含发布器的 67 项行为测试，覆盖引擎目录/版本/参数校验、敏感文件阻止、只读预检、计划过期与摘要变化、确认短语、单任务互斥、七步顺序、失败处理、REST 路由与工具装配。
- 在真实 DSH 桌面窗口中对插件工坊仓库运行 Dry Run：返回了目标版本、仓库、索引 URL、未提交文件警告与二次确认短语；未输入确认短语时发布按钮保持禁用，未修改仓库。
- 发布器不会自动发布到 npm 公共 registry；`npm pack` 只生成本地 tarball 并上传到 GitHub Release。
