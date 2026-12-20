# DSH Plugin Forge Studio 2.1

> Turn “I have a plugin idea” into a brief that is clear, buildable and provable.

**DSH Plugin Forge** is a specialist preset for DSH plugin development and a local studio embedded in the plugin configuration page. It gathers the four easiest parts of plugin work to lose into one flow: **frame the goal → shape the brief → prove it live → deliver by checklist**. The first half helps you ask better questions; the second helps you hand over real evidence.

Version `2.1.0` · local-only · bilingual · light/dark theme aware · never patches the DSH host. This release adds the public `dsh-plugin-forge-studio` identity, a DSH market format 1 index and a reproducible release pipeline.

---

## One studio, three focused views

| View | What you do here | Highlights |
| --- | --- | --- |
| **① Compose** | Turn a rough idea into an actionable brief | Goal editor, four plugin shapes, CUA toggle, boundary chips, Markdown preview, copy and download |
| **② Blueprints** | Start from one of four proven routes | Full-text keyword search, shape filters, saved-only view, one-click load, all content in English and Chinese |
| **③ Checklist** | Confirm the hand-off points and leave a shareable record | Four groups / twelve checks, per-group select & clear, progress, two-step clear confirmation, copy/download report |

These views are connected. Loading a blueprint fills the composer. Drafts and favourites persist locally. The checklist saves its ticks and can produce a Markdown delivery report.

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

- **Hierarchy** — title, four-step flow, tabs, task area; decoration stays behind the controls.
- **Keyboard & screen readers** — tabs support arrows, Home and End; checklist items use `role="checkbox"` and `aria-checked`; the ring exposes progressbar values; saved and filter toggles maintain `aria-pressed`; status messages use `aria-live`.
- **Responsive** — two-column blueprints and a side checklist on wide screens; two-column flow and compact summary on medium; single-column controls that wrap instead of overflow on narrow screens.
- **Calm motion** — halo, orbit and card lift serve hierarchy only. With reduced motion enabled, animation and transitions become effectively static.
- **Failure feedback** — if the browser refuses clipboard or download access, a clear notice appears; the brief remains selectable for manual copying.

---

## Engineering notes

This is a **DSH bundle plugin**, not a standalone web page or a prompt-only preset:

- `cordis.patch.yml` registers the expert preset, persona, tools and client wiring.
- `client.js` is the browser half. It injects the studio through `ctx.slots.inject('plugins.bundle.config', …)` and registers the zh/en dictionaries with `ctx.locale.register`.
- `index.js` is a side-effect-free host entry that accompanies the prebuilt browser declaration in `dsh.client`.
- `icon.svg` supplies the icon; `docs/` and `README.md` provide plugin details and developer notes.

There is no third-party frontend framework or runtime dependency: the view uses a compact handwritten `React.createElement` composition and scoped `.pf-*` styles. Data stays in browser local storage.

### Local data

- Key: `dsh.pluginForge.draft.v1`. Version 2.0 keeps the same key so upgrading does not drop old drafts.
- Stored: goal text, plugin shape, CUA flag, constraints, checklist ticks, blueprint favourites and last tab.
- No upload by default: no network calls, no sending goals, ticks or reports to a server.
- Durability boundary: data belongs to the current browser origin’s `localStorage`. Clearing site data, changing origin/port, or deleting browser data after removal can lose it. Copy or export anything you need to keep.

### Disable and roll back

Disable the preset/plugin to stop loading the preset and studio. This release does not edit the DSH install directory or other plugins. To remove it completely, uninstall the bundle and clear `dsh.pluginForge.draft.v1` from site data. Export briefs and reports first.

### Developer checks

```powershell
node --check .\index.js
node --check .\client.js
```

After changing the source, reload the plugin from DSH’s Plugins page. Then exercise the three tabs: brief editing, copy/download; blueprint search, shape filter, favourite and load; checklist ticks, group actions, two-step clear and report copy/download. See [README.md](../README.md) for development and troubleshooting.

---

**DSH Plugin Forge 2.0** — make the goal clear, gather the evidence, then ship.
