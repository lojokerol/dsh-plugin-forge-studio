# Changelog

All notable changes to DSH Plugin Forge Studio are documented here.
The project follows [Semantic Versioning](https://semver.org/).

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
