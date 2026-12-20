# Changelog

All notable changes to DSH Plugin Forge Studio are documented here.
The project follows [Semantic Versioning](https://semver.org/).

## [3.1.0] — 2026-12-21

### Added

- A fifth **Publish / 自动发布** view for any suitable DSH plugin project. It chains validation, versioning, `npm pack` with SHA-256 and release manifest, repository creation or reuse, commit/push, annotated tag plus GitHub Release asset upload, DSH market index generation/commit/push, and verification.
- Read-only Dry Run preflight with a short-lived plan, content digest, exact second-confirmation phrase (`name@version`), sensitive-file blocking, existing tag/Release checks, dirty-worktree warnings and remote-write markers. Plans become `STALE_PLAN` when the project or parameters change, and only one publish job may run at a time.
- `publisher.js`, a dependency-free release engine with an injectable command runner and 15-minute pending plans. It is exported as `dsh-plugin-forge-studio/publisher`.
- Agent tool `plugin_forge_publish` (`dry_run` / `confirm` / `status` / `cancel`) and authenticated same-origin routes under `/api/plugin-forge/publish/*`, protected by `X-Plugin-Forge: 1`. The tool contract requires explicit user approval before exact confirmation and forbids bypassing Dry Run.
- Live panel with target project/version/repository/visibility fields, plan summary and warnings, a locked phrase-confirmation action, seven-step progress, job history, error step and artifact/commit/Release/index links.
- `docs/PUBLISHING.zh.md` and `docs/PUBLISHING.en.md`, plus `scripts/test-publisher.mjs` with 67 behaviour checks covering validation, read-only preflight, plan expiry/digest changes, confirmation, single-job mutex, step ordering, failure paths, routes and tool assembly.

### Changed

- Version surfaces report 3.1.0 / `v3.1`; metadata, READMEs, detail pages, market configuration and locale descriptions include the publishing workflow.
- `npm test` now runs verification, field-notes checks and publisher checks. `smoke-install.mjs` also verifies the published artifact can import the release engine and that the tool is registered.
- The browser half remains free of third-party UI dependencies and remote assets. Publishing uses local `git`, `gh` and `npm`; Dry Run only reads GitHub state, while real remote writes require explicit confirmation.
- Every external command runs without a shell. On Windows, npm is launched directly through its bundled `npm-cli.js` (also when the host is Electron), so project paths with spaces or shell metacharacters are passed as literal arguments and Node no longer emits the `DEP0190` shell warning.

### Preserved

- The expert preset, composer, searchable blueprints, twelve-point checklist, local Markdown field notes, AI knowledge tool and all v2.1 release engineering.
- Remote operations are never rolled back automatically after a later step fails; the job keeps generated artifacts, reports the failed step, and verifies final state rather than claiming success.

## [3.0.0] — 2026-12-20

### Added

- A fourth studio view, **Field notes / 经验手册**: editable Markdown, safe preview, an eight-snapshot history ring with two-step restore, quick structured append, dirty-state guarding, optimistic conflict handling and sync with external edits.
- A real host data plane in `index.js`: serialised, atomic Markdown storage under `~/.dsh/plugin-forge/lessons.md`, seeded by `lessons.seed.md`, with up to eight history snapshots and `DSH_PLUGIN_FORGE_DIR` override.
- Authenticated same-origin `/api/plugin-forge` routes for health, read, save, append, history and restore. Write routes require the plugin's request header and reject stale saves with 409.
- Agent tool `plugin_forge_lessons` with search/read/list/record actions. It can retrieve verified lessons and append a new one, but cannot delete or replace the whole handbook.
- Nine bilingual starter lessons covering contracts, loading, same-origin APIs, persistence, theming, CUA, packaging, the market and knowledge maintenance.
- 46 dependency-free behaviour checks in `scripts/test-lessons.mjs`, plus field-notes checks in source verification, tarball audit and clean-install smoke tests.

### Changed

- Version surfaces now report 3.0.0 / `v3.0`; the studio is a four-view workspace.
- `client.js` is larger (about 202 KiB) while remaining under the 250 KiB self-check budget.
- The host half is no longer a placeholder: it declares `webServer` and `tools` services and owns its registrations with Cordis effects.
- Documentation, screenshots, market metadata and seed content describe the field-notes workflow end to end.

### Preserved

- The three original local-first views, four agent-preset roles, twelve-point delivery checklist and all v2.1 release tooling.
- No third-party runtime dependencies, no remote fonts or images and no external network calls; field-notes requests stay on the current DSH origin.

## [2.1.0] — 2026-12-20

### Added

- Public npm package identity `dsh-plugin-forge-studio` with MIT license, repository metadata and explicit `files` allow-list in place of the old local-only preset package.
- DSH plugin-market format 1 index (`index.json`) generated from package metadata and a commit-pinned Git source. The index lives at the repository root and is served via GitHub raw on the `main` branch.
- Release engineering: dependency-free self-check, market index generator/checker, deterministic pack manifest (`dist/release-manifest.json`) and clean-project tarball installation smoke test.
- GitHub Actions CI on Windows and Linux: Node syntax, metadata, market index validation, pack and install smoke test.
- Chinese/English quick-start, market installation guide, architecture overview, troubleshooting and release checklist.

### Changed

- Version surfaces (`package.json`, preset metadata, detail pages and studio footer) consistently report 2.1.0.
- `README.md` is now the Chinese user/contributor guide; `README.en.md` is its English counterpart.
- More distinctive npm and GitHub naming avoids collision with unrelated projects named `dsh-plugin-forge`.

### Preserved

- The four agent-preset roles and twelve-point delivery checklist.
- The local-first three-view studio: composer, searchable/filterable/saved blueprints and grouped checklist with Markdown report export.
- Bilingual UI, light/dark theme adaptation, narrow-width layout, keyboard focus and reduced-motion support.
- No runtime network requests, analytics, remote fonts or third-party UI dependencies.

## [2.0.0] — 2026-12-20

- Searchable blueprint library, favourites, boundary chips, per-group checklist progress, two-step clear and Markdown report export.
- Visual finish pass for the local studio.

## [1.0.0]

- Initial expert preset, workbench composer, four blueprints and twelve-point checklist.
