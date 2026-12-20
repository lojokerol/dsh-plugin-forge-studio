# DSH Plugin Forge Studio 3.1

> Turn “I have a plugin idea” into a brief that is clear, buildable and provable.

**DSH Plugin Forge** is a specialist preset for DSH plugin development and a local studio embedded in the plugin configuration page. It gathers the easiest parts of plugin work to lose into one flow: **frame the goal → shape the brief → prove it live → deliver by checklist → publish automatically → leave reusable field notes**. The first half helps you ask better questions; the second helps you hand over real evidence and ship the finished project to GitHub and the DSH market; the last lets hard-won lessons become something both you and your AI can find next time.

Version `3.1.0` · local-first · bilingual · light/dark theme aware · never patches the DSH host. This release adds a fifth Publish view: a seven-step release pipeline for any suitable plugin project, read-only Dry Run, an exact second-confirmation phrase, job progress and failure-localisation, plus the `plugin_forge_publish` agent tool.

---

## One studio, five focused views

| View | What you do here | Highlights |
| --- | --- | --- |
| **① Compose** | Turn a rough idea into an actionable brief | Goal editor, four plugin shapes, CUA toggle, boundary chips, Markdown preview, copy and download |
| **② Blueprints** | Start from one of four proven routes | Full-text keyword search, shape filters, saved-only view, one-click load, all content in English and Chinese |
| **③ Checklist** | Confirm the hand-off points and leave a shareable record | Four groups / twelve checks, per-group select & clear, progress, two-step clear confirmation, copy/download report |
| **④ Field notes** | Keep hard-won practices findable next time | Nine starter lessons, Markdown editing and safe preview, structured quick append, conflict protection, eight snapshots with restore and AI keyword retrieval |
| **⑤ Publish** | Ship any finished plugin project to GitHub and the DSH market | Read-only Dry Run preflight, version/sensitive-file/repository checks, `npm pack` + SHA-256, repo/commit/push, tag and Release, market index, live step state and a locked confirmation action |

The views are connected. Loading a blueprint fills the composer; drafts and favourites persist locally; the checklist saves evidence and exports a Markdown report; after confirmation the Publish view chains validation, versioning, packing, pushing, Release and market indexing into an auditable job; after delivery you append the verified lesson to the handbook so both people and agents can retrieve it before the next build. Prerequisites, steps, artifacts and failure handling are covered in the [publishing guide](PUBLISHING.en.md).

---

## The flow

### 01 · Frame the goal

Describe the problem your plugin solves. Choose the closest shape:

- **Tool** — add a callable capability for the agent.
- **UI** — add a view, panel or interaction surface.
- **Preset** — compose an agent with domain focus and a working method.
- **Bundle** — ship host extensions, browser UI, a preset and docs together.

Keep **CUA live verification** on when the job needs a real desktop to observe or accept the result. Click a boundary chip to append a starting constraint:

`Read-only first` · `Never touch host` · `Keep data local` · `Reversible`

Click again to remove it. Chips produce editable sentences, not enforced policy; add your own business, API or acceptance constraints freely.

### 02 · Shape the brief

Generate the brief and copy it into your next conversation, or download it as Markdown. It is meant to be a working agreement for the implementer: goal, scope, boundaries, artifacts and how completion will be judged.

Your draft autosaves in this browser. Switching language or tabs, or refreshing the page, does not clear the goal or ticks.

### 03 · Prove it live

Do not stop at “the code is written”. Drive the real desktop through the smallest useful loop: open the surface, exercise the main action, observe the result and test at least one edge. Screenshots, command output and file locations are evidence; “it should work” is not “verified”.

### 04 · Check and ship

Walk the checklist in four groups:

| Group | What it asks |
| --- | --- |
| **Direction & scope** | Is success stated in one sentence? Is the smallest extension point confirmed? Are write scope and off-limits areas explicit? |
| **Craft & lifecycle** | Do manifest, exports and entries fit the running version? Are subscriptions and resources disposed? Do empty, error and denied states give feedback? |
| **Experience & craft** | Are live theme tokens used? Does it work by keyboard and with assistive tech? Do narrow widths and long content hold up? |
| **Verification & delivery** | Is it actually loaded? Were the critical path and an edge exercised? Are disable, uninstall and restart effects stated and checked? |

Tick items one by one or use **Check group / Clear group**. Clearing everything requires a second click on **Confirm clear**. Export or copy the report to get a Markdown record with timestamp, progress, goal, plugin shape and all check results.

> A report records what you entered and ticked on this machine. It is not an automated audit verdict or a digital signature. Leave unverified items unticked and state the gap in your hand-off.

### 05 · Leave it for next time

Open **Field notes**. The first visit seeds nine practices covering the live contract, the loading chain, same-origin routes, durable writes, theme tokens, CUA acceptance, packaging, the market index and knowledge care. You can:

- edit the whole handbook as Markdown, switch to **Preview** to check the layout and save;
- use **Capture a lesson** to enter a conclusion-style title, context, reusable practice, evidence and tags; the host assigns an id;
- restore one of the latest eight snapshots from **Version history**. Restore takes a second click to confirm and snapshots the replaced version too;
- copy the local file path and maintain the same file in another editor.

Saves use optimistic concurrency: the editor sends the content hash it read. If another tab or the AI appended something first, the stale save gets a conflict notice. You explicitly choose between loading the disk version and overwriting with your draft. The preview builds controlled elements: raw HTML in the Markdown is shown as text and is not executed.

---

## Four field-tested blueprints

A blueprint is a curated starting point, not a code generator. Each includes complexity, steps, a crucial self-check question and expected files, and loads straight into Compose.

| Blueprint | Shape | Good starting point |
| --- | --- | --- |
| **Minimal Host Tool** | `tool` | Add a well-scoped, testable host capability for the agent |
| **Client Panel with Craft** | `ui` | Add a genuinely useful, well-designed surface to a workflow |
| **Expert Agent Preset** | `preset` | Combine domain knowledge, method and tools into a reusable specialist |
| **End-to-end Bundle** | `bundle` | Deliver host extensions, Web UI, preset and docs together |

### Find, filter, save

Search the whole blueprint in either language: title, lead, complexity, key question, brief, constraints, implementation steps, shape identifier and file list all match. Filter by any of the four shapes or show saved routes only. Favourites persist with the draft locally. Click ★ on a card to save or remove it; click the main action to load it into Compose.

---

## Interface and accessibility

The studio uses DSH semantic theme tokens for surfaces, borders, text, muted copy and focus rings, so it follows light or dark themes instead of hard-coding one palette. Cyan, violet, pink and amber are reserved for the emblem illustration, orbit glow and accents.

- **Hierarchy** — title, four-step flow, five tabs, task area; decoration stays behind the controls.
- **Keyboard & screen readers** — tabs support arrows, Home and End; checklist items use `role="checkbox"` and `aria-checked`; the ring exposes progressbar values; saved and filter toggles maintain `aria-pressed`; status messages use `aria-live`.
- **Responsive** — two-column blueprints and a side checklist on wide screens; two-column flow and compact summary on medium; single-column controls that wrap instead of overflow on narrow screens.
- **Calm motion** — halo, orbit and card lift serve hierarchy only. With reduced motion enabled, animation and transitions become effectively static.
- **Failure feedback** — if the browser refuses clipboard or download access, a clear notice appears; the brief remains selectable for manual copying.
- **Field-notes resilience** — Edit/Preview toggles expose `aria-pressed`; save, conflict, restore and error notices are readable; Refresh will not silently discard dirty edits; when the host is unreachable your draft remains in the editor with a retry action.

![Field notes: editor, quick capture and history snapshots](assets/forge-field-notes.png)

---

## Engineering notes

This is a **DSH bundle plugin**, not a standalone web page or a prompt-only preset:

- `cordis.patch.yml` registers the expert preset, persona, tools and client wiring.
- `client.js` is the browser half. It injects the studio through `ctx.slots.inject('plugins.bundle.config', …)` and registers the zh/en dictionaries with `ctx.locale.register`.
- `index.js` is a real host half. It declares the `webServer` and `tools` services, registers authenticated `/api/plugin-forge` routes and the `plugin_forge_lessons` tool, and owns every registration with `ctx.effect`. `lessons.seed.md` initialises the first-run handbook.
- `icon.svg` supplies the icon; `docs/` and `README.md` provide plugin details and developer notes.

There is no third-party runtime dependency: the view uses a compact handwritten `React.createElement` composition and scoped `.pf-*` styles. Drafts live in browser local storage; the field-notes handbook is plain Markdown written by the host.

### How field notes flow

| Layer | Behaviour |
| --- | --- |
| Browser | Reads `/api/plugin-forge/lessons`; saves send `baseHash + content`; writes carry `X-Plugin-Forge: 1`; same-origin credentials use the DSH session |
| Host API | Validates method, authentication, ownership and body size (≤ 220 KiB); returns JSON; a conflict is a 409 with the current state, leaving overwrite to the user |
| Store | A serial queue prevents interleaved writers; writes use an atomic rename; every real modification snapshots the previous version, keeping at most eight `lessons.*.bak.md` files |
| Agent tool | `search` matches whitespace-separated terms with AND and returns an index plus matched excerpts; `list` lists entries; `record` appends one lesson and returns its id. There is deliberately no delete or whole-document overwrite action |

#### The agent's field-notes tool

In a session that has loaded the new host, the agent can call `plugin_forge_lessons`:

```json
{ "action": "search", "query": "CUA screenshot", "limit": 5 }
```

```json
{
  "action": "record",
  "title": "Pin signatures before bumping a dependency",
  "context": "The plugin failed to load after an upgrade",
  "lesson": "Check the current DSH manifest version and plugin exports first, then regress one variable at a time; never upgrade everything together.",
  "evidence": "npm test + tool-list screenshot from a new session",
  "tags": ["upgrade", "regression"]
}
```

The tool and the studio view read the same file. Next time you can simply ask: “Search `plugin_forge_lessons` for earlier lessons on atomic writes before changing the store.”

### Local data

- Key: `dsh.pluginForge.draft.v1`. Version 2.0 keeps the same key so upgrading does not drop old drafts.
- Stored: goal text, plugin shape, CUA flag, constraints, checklist ticks, blueprint favourites and last tab.
- Field notes: `~/.dsh/plugin-forge/lessons.md` (override the directory with `DSH_PLUGIN_FORGE_DIR`), seeded from the packaged `lessons.seed.md` on first use. Up to eight `lessons.*.bak.md` snapshots sit beside it. It is plain Markdown you can back up or move.
- No upload by default: goals, ticks, reports and the handbook never go to an external server; the Field notes tab only calls its own DSH origin at `/api/plugin-forge`.
- Durability boundary: data belongs to the current browser origin’s `localStorage`. Clearing site data, changing origin/port, or deleting browser data after removal can lose it. Copy or export anything you need to keep.
- Field notes do not depend on browser `localStorage`. They stay in the local directory when the plugin is disabled or removed. Never store passwords, tokens or another person’s private data there.

### Disable and roll back

Disable the preset/plugin to stop loading the preset, studio, field-notes routes and agent tool. This release does not edit the DSH install directory or other plugins. To remove it completely, uninstall the bundle and clear `dsh.pluginForge.draft.v1` from site data; field notes live in the local directory and survive browser cleanup, so back them up or archive them separately. Export briefs and reports first.

### Developer checks

```powershell
node --check .\index.js
node --check .\client.js
npm test
npm run test:lessons
```

After changing the source, reload the plugin from DSH’s Plugins page. Then exercise all five views: brief editing, copy/download; blueprint search, shape filter, favourite and load; checklist ticks, group actions, two-step clear and report copy/download; field-notes editing, preview, save, quick append, history restore, conflict notice and agent retrieval; publishing Dry Run, confirmation lock, job progress/results/errors and `plugin_forge_publish`. See [README.md](../README.md) for development and troubleshooting.

---

**DSH Plugin Forge 3.1** — make the goal clear, gather the evidence, ship the release, keep the lesson.
