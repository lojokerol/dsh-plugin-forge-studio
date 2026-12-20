# Automated publishing: from studio to the DSH market

> Turn an installable DSH plugin project into a versioned, pushed, release-backed entry discoverable through a DSH market index.

Plugin Forge Studio 3.1 adds a **Publish** tab with one auditable pipeline:

```text
validate → version → pack → commit & push → GitHub Release → DSH market index → verify
```

The same capability is registered as the `plugin_forge_publish` agent tool. You can ask the AI in a session to run a read-only preflight first, then decide for yourself whether to publish.

## Before you start

- **Node.js ≥ 22.11** and **npm** are installed. The publisher has no third-party npm dependencies.
- **Git** is installed with `user.name` / `user.email` configured.
- **GitHub CLI** is installed and `gh auth login` has completed. Preflight checks `gh auth status` and can create a repository with `gh`.
- The target directory has a valid `package.json` and declares a DSH manifest. The target version may not be lower than the current one.
- Do not ship `.env`, private keys, cookies, credentials or cloud credential files. The publisher blocks known sensitive filenames, but it is not a full content audit. Review uncommitted changes in the plan too.

The pipeline works with **any suitably structured plugin project**, not only Forge Studio itself. Start with a small project or an internal repository for your first end-to-end run.

## Two entry points

### 1. Studio panel

Open **Plugins → DSH Plugin Forge Studio** and select **Publish** at the bottom of the studio:

1. Enter the **project directory** (an absolute path to the folder containing `package.json`).
2. Choose a **version strategy**: `patch`, `minor`, `major`, or an exact SemVer such as `1.2.0`.
3. Optionally enter a GitHub repository name or `owner/name`. When omitted, it is derived from the existing `origin`, or from the `gh` account and package name.
4. Choose visibility for a newly created repository: public or private.
5. Select **Run Dry Run**. The plan appears only after preflight succeeds, with the target repository, artifact directory, warnings, confirmation phrase and remote-write markers.
6. Review the plan and type the confirmation phrase exactly. The publish button remains locked until it matches.
7. After confirming, follow the seven steps and inspect status, errors, commits, the Release link, the market index URL and artifact paths.

The panel also lists jobs in the current DSH process.

### 2. Agent tool `plugin_forge_publish`

The host half registers `plugin_forge_publish` with `ctx.tools.register(...)`. It has four actions:

| action | Purpose |
| --- | --- |
| `dry_run` | Requires `dir`; optional `version`, `repo`, `visibility`. Read-only inspection returning a plan awaiting confirmation. |
| `confirm` | Requires `planId` and `confirmation`. Runs only a still-valid Dry Run plan whose project has not changed. |
| `status` | Optional `jobId`; returns a job or the most recent job. |
| `cancel` | Requires `planId`; cancels only an unconfirmed Dry Run. It does not stop a running publish. |

The tool contract requires the agent to run `dry_run` first, show you the target version, repository, visibility, proposed commit contents and warnings, and only call `confirm` after your explicit approval. The AI must never approve on your behalf or skip Dry Run.

Example prompt:

```text
Use plugin_forge_publish to run a Dry Run for D:\Projects\my-dsh-plugin.
Do not publish yet. Show me the target version, repository, what will be committed,
and any sensitive files or uncommitted changes. I will explicitly confirm afterwards.
```

## Dry Run is read-only

Dry Run reads the project and queries GitHub. It does **not** edit `package.json` or a lockfile, pack a tarball, run `git init`/commit/push/tag, call `gh repo create`, create a Release, or write and push `index.json`.

The plan carries a random `planId`, a content digest, a 15-minute expiry and a confirmation phrase of `<package name>@<target version>`. On `confirm` the backend re-runs preflight and checks:

- The project or parameters changed → `STALE_PLAN`; obtain and confirm a fresh plan.
- The phrase does not match → `CONFIRMATION_MISMATCH`; nothing runs.
- Another job is active → `PUBLISH_BUSY`; no parallel publish starts.
- A local tag or remote Release for that version already exists → preflight stops and asks for another version.

Plans live in host process memory and expire after 15 minutes. Restarting the host or switching instances requires a new Dry Run.

## What the seven steps do

| Step | Action | Risk |
| --- | --- | --- |
| **1. Validate** | Recheck directory, package name, version, GitHub login, repository, tag, Release, icon and sensitive names | Local read-only |
| **2. Version** | Write the target version to `package.json`; when present and compatible, also update `package-lock.json`, `market.config.json` and `FORGE_VERSION` in `client.js` | Local write |
| **3. Pack** | Run `npm pack` in the project, move the tarball into the release artifact directory and generate a SHA-256 file plus `release-manifest.json` | Local write |
| **4. Git** | Initialise a repository on `main` when needed, add a remote (creating it through `gh repo create` when necessary), commit this release and push the branch. Existing origins are reused and history is not force-pushed | **Remote write** |
| **5. Release** | Create and push annotated tag `v<target>`, then create a GitHub Release with `gh release create` and upload tarball, checksum and manifest | **Remote write** |
| **6. Market index** | Generate a DSH plugin market format 1 `index.json` at the project root pinned to the source commit, then commit and push the index | **Remote write** |
| **7. Verify** | Check the pushed branch/index commit, index contents and local worktree state | Local check |

Step ids are fixed as `validate`, `version`, `pack`, `git`, `release`, `index`, `verify`, with Chinese and English labels plus risk markers in the Dry Run plan.

## Artifacts and index

Default artifact root:

```text
~/.dsh/plugin-forge/releases/<package-name>-<target-version>-<short-job-id>/
```

Scoped names drop the leading `@` and replace `/` with `-`. Set `DSH_PLUGIN_FORGE_RELEASES` to relocate the root. The directory keeps the tarball, `.sha256` file, `release-manifest.json` and any packing scratch copy. Job results expose these paths; artifacts are retained when a later step fails.

`index.json` is written at the **published project's** root and pins the source commit. Because a commit cannot contain its own SHA, the index is committed separately afterwards. Its raw URL is:

```text
https://raw.githubusercontent.com/<owner>/<repo>/<branch>/index.json
```

Releases and raw indexes of private repositories are only visible to authorised accounts. Public market discovery needs a public repository.

## When something fails

- Inspect each step's `pending` / `running` / `done` / `failed` state and `error.step` / `error.message`.
- **Remote operations are not rolled back automatically.** If a push, Release or index came after a failure, verify `git status`, `git log`, the remote branch, tag/Release and the job output before deciding how to repair or retry.
- **Authentication failure:** run `gh auth login` again in a terminal and take a new Dry Run. Never paste a token into chat or the form.
- **Dirty worktree:** Dry Run lists the changed-file count and a preview. Make sure everything belongs in this release, or commit/remove unrelated files first.
- **`STALE_PLAN`:** run Dry Run again, review and confirm the new plan.
- **`PUBLISH_BUSY`:** wait and poll with `status`; do not start a parallel job.
- **`REMOTE_MISMATCH` / `REMOTE_NOT_FOUND` / `REMOTE_UNSUPPORTED`:** check that `origin` points at the expected GitHub repository and matches the form.

## Version conventions for plugin authors

The publisher is a general npm/GitHub release tool and does not assume every DSH plugin has `FORGE_VERSION`, `market.config.json` or `package-lock.json`:

- It always writes the version in `package.json`.
- It synchronises lockfile/market config/`FORGE_VERSION` only when those files exist and have the expected shape.
- The index is generated from `market.config.json` when present and from `package.json`; otherwise it uses minimal defaults of the DSH market generator.

Document your source of truth for version labels. If your UI displays a version separately, keep it in sync with `package.json` so the package and interface never disagree.

## Verification record (3.1.0)

- `npm test` includes 67 publisher behaviour checks: directory/version/input validation, sensitive-file blocks, read-only preflight, expired and changed plans, phrase mismatch, single-job mutex, seven-step order, failure handling, REST routes and tool assembly.
- A live Dry Run in the DSH desktop window against Forge Studio returned the target version, repository, index URL, uncommitted-change warnings and confirmation phrase. With the phrase empty the publish button stayed disabled and the repository was not modified.
- The publisher does not publish to the public npm registry; `npm pack` creates a local tarball that is uploaded to GitHub Releases.
