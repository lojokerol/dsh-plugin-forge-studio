# DSH Plugin Forge Studio

> Turn “I have a DSH plugin idea” into a delivery that is **clear, buildable and provable**.

[中文 README](README.md) · [Full feature guide](docs/DETAIL.md) · [Publishing guide](docs/PUBLISHING.en.md) · [Changelog](CHANGELOG.md)

**DSH Plugin Forge Studio** is an installable DSH plugin, a specialist agent preset and a local-first web studio embedded in the plugin configuration page. Version **3.1.0** is verified against `DSH 0.3.0-rc.4`; treat other DSH versions as untested until verified. Release 3.1 adds an **automated publish panel and `plugin_forge_publish` tool** for any suitable plugin project: Dry Run → version and pack → create/commit/push → GitHub Release → market index. See the [publishing guide](docs/PUBLISHING.en.md).

![DSH Plugin Forge Studio — Composer](docs/assets/forge-workshop.png)

## Why it exists

DSH plugin work crosses agent presets, host plugins, the browser half, slots, locale, profile assembly and real CUA acceptance. The slow part is rarely typing code: it is starting with a vague goal, missing the real boundary, or claiming “it works” without evidence from the running GUI.

The studio turns that path into one loop:

```text
frame the goal → generate a brief → start from a blueprint → prove it live → deliver by a 12-point checklist → publish with Dry Run and explicit confirmation → leave reusable field notes for yourself and your AI
```

## Highlights

| Capability | What you get |
| --- | --- |
| **Expert preset** | The “DSH 插件开发专家 · CUA” session preset: plugin architecture, official-doc verification, front-end finish and CUA acceptance |
| **Composer** | Goal, four plugin shapes, CUA toggle, boundary chips, live Markdown brief preview, copy/download |
| **Blueprints** | Four routes with bilingual full-text search, shape filters, saved-only view and one-click load into the composer |
| **Checklist** | Four groups × three checks with per-group progress, select/clear, two-step clear-all confirmation and Markdown report export |
| **Publish** | A fifth tab that chains validation, versioning, packing, repository creation, push, Release, market index and verification for any suitable plugin project. Requires Dry Run and an exact confirmation phrase; shows live step state, artifacts and the failed step |
| **Field notes** | A fourth tab with nine starter lessons, Markdown editing and safe preview, optimistic conflict protection, an eight-snapshot history ring and a structured quick-append form |
| **AI knowledge tool** | The host registers `plugin_forge_lessons`: an agent can search by keyword, read the handbook, list entries and append a verified reusable lesson |
| **AI release tool** | The host registers `plugin_forge_publish` with `dry_run` / `confirm` / `status` / `cancel`. The agent must present the plan and obtain your explicit approval before submitting the exact phrase |
| **Interface** | Bilingual Chinese/English, adaptive light/dark theme, narrow layout, visible keyboard focus and reduced-motion support |
| **Local-first** | Studio browsing loads no third-party UI dependencies, remote fonts/images or analytics; drafts stay in the browser and the handbook is plain Markdown on this machine. Publishing uses local `git` / `gh` / `npm` against the project you select: Dry Run only queries GitHub read-only, and real writes require your explicit confirmation |

Read the [full feature guide](docs/DETAIL.md) for details and more screenshots.

## Install

### Option A — Discover via the DSH market index

The repository root contains an [`index.json`](index.json) that follows **DSH plugin market index format 1** and pins an exact, installable Git commit.

1. Open **Plugins** in DSH.
2. Enable **Custom plugin index** in the experimental plugins area.
3. Choose **Add index source** and paste:

   ```text
   https://raw.githubusercontent.com/lojokerol/dsh-plugin-forge-studio/main/index.json
   ```

4. Search for **Plugin Forge**, `dsh-plugin-forge-studio`, or keywords such as “plugin development” / “CUA acceptance”.
5. Install and enable **DSH Plugin Forge Studio** (`dsh-plugin-forge-studio`).

You may also paste the repository URL `https://github.com/lojokerol/dsh-plugin-forge-studio` on DSH versions that read Git-hosted custom indexes.

If it does not appear yet, confirm the custom index is enabled and open the raw URL directly to check that it returns JSON. GitHub raw may briefly cache a previous response.

### Option B — From source (development)

```powershell
git clone https://github.com/lojokerol/dsh-plugin-forge-studio.git
cd dsh-plugin-forge-studio
npm test
```

Link the source directory into your DSH profile's bundle dependencies and reload it from **Plugins**. After installation you should see the specialist session preset, the **DSH Plugin Forge Studio** plugin entry, and its five-view studio under plugin configuration.

## Use it

### Ask the preset

Pick the plugin-development expert preset in a new session and describe the outcome, the constraints and how to prove success. For example:

```text
Build a DSH plugin that adds a learning-progress panel to plugin configuration.
First verify the current DSH extension points and official manifest constraints,
then propose the implementation. After I approve, implement it and verify it
in the real GUI with CUA screenshots.
```

```text
My plugin's configuration page is blank after a DSH upgrade. Read the plugin
logs and browser-half entry point, determine whether loading, the slot key or a
client exception caused it, then fix it and run regression checks.
```

### Use the studio

1. Open the plugin configuration for **DSH Plugin Forge Studio**.
2. In **Composer**, describe the goal, choose a shape, decide whether CUA is needed, and select boundaries; then generate/copy/download the brief.
3. In **Blueprints**, search or filter routes and load one into the composer.
4. In **Checklist**, tick the twelve checks as you produce evidence and copy/download the delivery report.
5. Open **Field notes** to capture what actually worked. Next session, ask the agent to call `plugin_forge_lessons` with terms such as `EADDRINUSE` or `CUA`; you can also edit the same Markdown file directly.

### 3. Publish to GitHub and the DSH market

Open **Publish** at the bottom of the studio, enter the absolute path of a plugin project, choose a version strategy and optional repository settings, then select **Run Dry Run**. Preflight lists the target version, repository, artifact directory, index URL, uncommitted-file warnings and remote-write steps. The publish button unlocks only after you type the confirmation phrase exactly. You can also ask an agent to use `plugin_forge_publish` for the Dry Run and confirm only after you explicitly approve.

The publisher is not limited to Forge Studio; it supports other DSH plugin projects with an npm + GitHub layout. See the [publishing guide](docs/PUBLISHING.en.md) for prerequisites (Node.js, npm, Git, authenticated GitHub CLI), the seven steps, artifacts, error codes and failure handling.

### 4. Data and privacy

- Drafts, favourites and checkmarks live in browser `localStorage` under `dsh.pluginForge.draft.v1`. Clearing site data, changing origin/port, closing a private window, or clearing data after uninstall may lose drafts. Export important briefs and reports.
- The host stores the field notes at `~/.dsh/plugin-forge/lessons.md` (override the directory with `DSH_PLUGIN_FORGE_DIR`). On first use it is initialised from the bundled `lessons.seed.md`. The file stays local, is not placed in browser storage and is never uploaded; up to eight history snapshots are kept beside it.
- Field notes are plain Markdown you can back up or move in any editor. Never write access tokens, passwords, private customer data or internal credentials into them.
- A report is a manually ticked delivery record — not an automated audit, security certification or signature.
- The plugin does not modify the DSH installation, host source or other plugins.
- Automated publishing is an explicit action. Dry Run writes neither the project nor a remote. After confirmation it updates the selected project's version/index files, creates packed artifacts, commits and pushes code, creates a Release and uploads assets. Remote writes are not rolled back automatically if a later step fails.

## Screenshots

| Blueprints | Checklist and report |
| --- | --- |
| ![Blueprints](docs/assets/forge-blueprints.png) | ![Checklist](docs/assets/forge-checklist.png) |

![Field notes: Markdown editor, history snapshots and AI-readable handbook](docs/assets/forge-field-notes.png)

## Architecture at a glance

```text
dsh-plugin-forge-studio/
├─ package.json          # public npm metadata + dsh.bundle / dsh.client declarations
├─ cordis.patch.yml      # preset, persona and studio rows; layer overrides by id
├─ index.js              # host half: field-notes store, publish API routes, both agent tools and publisher wiring
├─ publisher.js          # dependency-free release engine: dry-run plans, validated git/npm/gh pipeline, jobs
├─ client.js             # browser half: data, five views, Markdown preview, CSS, slot/locale registration
├─ lessons.seed.md       # nine starter lessons used to initialise the local handbook
├─ icon.svg              # plugin icon within the 32 KiB market limit
├─ locale/               # title/description/detail pointers used by the plugin detail page
├─ persona-prefix.md     # specialist preset persona and working method
├─ docs/                 # bilingual guides and screenshots
├─ market.config.json    # market categories, labels, keywords and timestamp
├─ index.json            # generated DSH market format 1 index
├─ scripts/              # self-check, field-notes and publisher tests, index builder, packer, install smoke test
└─ .github/workflows/    # CI
```

The prebuilt browser half registers through `window.__ModuleLoader__.load({ id, factory })` and returns `{ name, inject, apply }`. Its `apply(ctx)` registers the bilingual dictionaries with `ctx.locale.register(...)` and injects `ForgePanel` into the package-name slot via `ctx.slots.inject('plugins.bundle.config', ...)`.

`ForgePanel` contains five views. Its Field notes view talks to the host through the same-origin `/api/plugin-forge` API. Writes carry `X-Plugin-Forge: 1`; each save submits the hash it read and receives a 409 conflict if another tab or tool changed the file, so stale screens never silently overwrite newer content.

`index.js` exports `name`, `inject: ['webServer', 'tools']` and `apply(ctx)`. It registers authenticated `/api/plugin-forge` routes plus two agent tools, `plugin_forge_lessons` and `plugin_forge_publish`, and wraps registrations in `ctx.effect` for cleanup. The notes store serialises writes, uses atomic rename and snapshots the replaced version; its tool offers `search`, `read`, `list` and `record`, and deliberately cannot delete or rewrite the whole handbook. `publisher.js` is an independent exported release engine with an injectable command runner. `createPublisher()` owns 15-minute pending plans and one active job; its routes live under `/api/plugin-forge/publish/*` and writes require `X-Plugin-Forge: 1`. Preset and plugin rows are assembled from `cordis.patch.yml`; the browser half is declared by `dsh.client`. The two halves remain different entry points.

All CSS is scoped under `.pf-shell` / `.pf-*` and maps DSH semantic tokens such as `--dsw-alias-bg-layer-1`, `--dsw-alias-label-primary` and `--dsw-alias-link` to internal `--pf-*` variables.

## Development

Requires Node.js ≥ 22.11 (tested on v24), npm and Git. Self-checks need no installed third-party dependencies.

```powershell
npm test                  # metadata, syntax, locale parity, client and safety checks
npm run test:publisher    # publisher checks: preflight, second confirmation, job state machine, routes, tool
npm run test:lessons      # field-notes checks: concurrency, conflicts, snapshots, tool and route wiring
npm run build             # release-mode self-check (requires showcase assets)
npm run market:index      # build index.json from HEAD + market.config.json
npm run market:check      # verify index matches pinned source
npm run pack:dist         # npm pack + content audit + dist/release-manifest.json
npm run smoke             # install tarball into a clean temp project and import it
npm run release:check     # full release chain (commit source first)
```

After editing `client.js`, run `node --check client.js`, reload the plugin from DSH, reopen its configuration and walk the checklist in the real GUI. Metadata changes may require reloading before the plugin detail page refreshes. When bumping the version, update `package.json`, `FORGE_VERSION`, locale/detail text, docs and `CHANGELOG.md`.

## Acceptance checklist

- [ ] Plugin entry appears and its configuration shows the v3.1 hero without a blank page or console error.
- [ ] Composer: goal, shape, CUA, boundary chips, brief generation, copy and download work.
- [ ] Drafts survive tab/language switches and refresh when localStorage is available.
- [ ] Blueprint search, shape/saved filters, empty-state clear, favourite count and load-into-composer work in both languages.
- [ ] Checklist per-item, per-group select/clear, progress and two-step clear-all work; confirmation resets after about 4.5 s.
- [ ] Report copy/download produces accurate time, progress, goal, shape and checkboxes.
- [ ] Light/dark themes are readable; around 720/560 px there is no horizontal overflow and long text wraps.
- [ ] Tab/Enter/Space operate primary controls with visible focus; reduced motion disables continuous animation.
- [ ] Clipboard/download denial shows a hint and never freezes the panel.
- [ ] Field notes: the first open shows nine seeded lessons; edits survive a reload; HTML in preview is rendered as text, not executed; a stale second tab gets a conflict notice instead of overwriting silently.
- [ ] Field notes: quick append works, history restore asks for confirmation, errors are recoverable, and an unavailable host route shows a clear message.
- [ ] AI tool: in a new session `EADDRINUSE` returns the matching lesson; a verified append appears in both `lessons.md` and the UI; requests still require DSH authentication.
- [ ] Publish: Dry Run is read-only and returns a plan with warnings; an empty or wrong phrase keeps publish locked; a full test-repository run produces a verified Release, market index and installation.

## Releasing

The project's own release can still use the manual checks below, or be handed to the studio's Publish tab:

1. Bump the version and `FORGE_VERSION`; update locale/docs/changelog and `publishTimestamp`.
2. Commit the source, leaving a clean worktree except for a later `index.json`.
3. Run `npm run market:index`; it pins the current HEAD source commit.
4. Commit `index.json` and push `main`.
5. Run `npm run release:check`; publish the tarball and `dist/release-manifest.json` in a GitHub Release.
6. In a clean profile or another machine, verify discovery, install, enable and UI through the raw index URL.

> A Git commit cannot contain its own SHA. The index therefore pins the immediately preceding source commit; `market:check` proves there is no difference from that commit to HEAD except `index.json`. npm tarballs do not include the index — the market index and npm package are separate distribution channels.

## Troubleshooting

| Symptom | Check first |
| --- | --- |
| Not discoverable | Custom index enabled; raw URL returns JSON; filters too narrow; pinned commit reachable |
| Entry visible, config blank | Browser console; `client.js` syntax; `apply(ctx)` slot registration; reload performed |
| Detail page fails | `meta.detail` vs `docs/` filename casing; `files` allow-list; reload and reopen |
| Missing translation | Run `npm test`; both locale dictionaries must have the same keys |
| Draft/favourites lost | localStorage disabled, origin changed, or private session closed |
| Field notes will not open | Confirm the v3 host half is loaded, `/api/plugin-forge/health` responds, and the profile enables the new bundle; a 2.x host had no field-notes API |
| Saving ends in a conflict | Another tab or the AI tool changed the same file; load the latest version and merge, rather than reusing stale content |
| Tool finds nothing | Confirm a new session loaded `plugin_forge_lessons`; multiple search terms are AND-ed, so start broad; check `~/.dsh/plugin-forge/lessons.md` |
| Copy/download silent | Read the panel notice; clipboard needs a user gesture and downloads may be blocked in an embedded container; select text manually as fallback |
| Clear-all does not clear immediately | Intentional two-step confirmation; press again within about 4.5 s |
| Packed package missing files | `package.json#files`; `npm run pack:dist` audits every required entry |

## Contributing and license

Focused issues and pull requests are welcome. Include DSH version, plugin version, reproduction, actual vs expected behavior, and CUA/screenshot evidence for UI changes.

[MIT](LICENSE) © 2026 lojokerol
