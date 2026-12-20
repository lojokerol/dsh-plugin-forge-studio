# Changelog

All notable changes to DSH Plugin Forge Studio are documented here.
The project follows [Semantic Versioning](https://semver.org/).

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
