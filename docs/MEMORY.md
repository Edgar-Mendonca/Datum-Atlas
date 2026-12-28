# Datum Atlas: project memory

> **Paste this file at the start of each new session**, or just open the repo: `CLAUDE.md` tells Claude to read it.
> It records what exists, why, and what comes next. Update it at the end of every session.

| | |
| --- | --- |
| **Product** | Datum Atlas: a Windows desktop app for materials selection and property charts (the property-chart method): find the right material, understand why (performance indices, trade-offs), compare candidates, document the decision |
| **Family** | Third Datum app after Datum Plan (`Edgar-Mendonca/Datum-Plan`) and Datum Plot (`Edgar-Mendonca/Datum-Plot`). Design and workflow: [FAMILY.md in the family hub](https://github.com/Edgar-Mendonca/Datum/blob/HEAD/FAMILY.md) (Datum-Plan/docs/FAMILY.md now points there). Brief: [Datum-Plan/docs/briefs/DATUM-ATLAS.md](https://github.com/Edgar-Mendonca/Datum-Plan/blob/HEAD/docs/briefs/DATUM-ATLAS.md). Plan's code is the reference implementation: copy, don't reinvent. |
| **Current version** | **0.3.30** (released 2026-12-26: https://github.com/Edgar-Mendonca/Datum-Atlas/releases/tag/v0.3.30). Plans: [PLAN-0.8.md](PLAN-0.8.md) (a clearer window: the family's new look and workflow, answered; 0.3.26–0.3.30), [PLAN-0.6.md](PLAN-0.6.md) (research brainstorm), [PLAN-0.1.md](PLAN-0.1.md), [PLAN-0.1.1.md](PLAN-0.1.1.md), [PLAN-0.2.0.md](PLAN-0.2.0.md), [PLAN-0.3.0.md](PLAN-0.3.0.md), [PLAN-0.4.0.md](PLAN-0.4.0.md) (0.3.1–0.3.10) |
| **Installer** | NSIS `.exe`, per-user: **2.9 MB** (0.3.0 and 0.2.0; 2.2 MB in 0.1.0); UI bundle 182 kB JS |
| **Repo** | `Edgar-Mendonca/Datum-Atlas` · working branch `claude/bold-volta-90lu2c` |
| **Identity** | Accent **Violet** (`--blue #6C4AB6`, `--blue2 #5A3C9C`, `--sky #C9B8EE`, `--pale #F0EBFA`, `--sel #E5DCF6`, `--sel2 #CDBDEE`; dark `--blue #A58BEA`, File sidebar dark `#3A2766`) · files `.datlas` (projects), `.datdb` (user databases) · identifier `com.edgarmendonca.datumatlas` · installer `DatumAtlas-x.y.z-setup.exe` · logo `docs/brand/datum-atlas-icon.svg` (since 0.3.5: a violet globe whose surface is a grain map, meridian and equator, one amber `#F2B233` grain; icons made with `npx tauri icon` from a 1024 px render) |
| **Stack** | Rust engine (`crates/core`) + Rust shell (`src-tauri`), Tauri 2, WebView2, SolidJS + Vite UI in strict TypeScript, plain CSS tokens, IBM Plex. Own SVG chart engine (geometry in Rust). Chart.js later for bar/radar, GridCraft later for expressions. **No Python.** |
| **Code size** | About 9,100 lines: core 3,970 (42 tests, incl. hardening), shell 810, UI 3,860 TSX/TS + CSS, UI tests 470 (86 checks); data: 252 materials, 44 sources, 73 values checked, 55 processes, eco factors |

---

## 1. Architecture

```mermaid
flowchart LR
  subgraph UI["Window (WebView2) · ui/src/*.tsx → Vite → ui/dist"]
    Store[store.ts: out · db · view · cur · chart · act]
    Chart[chart.tsx: ChartSvg · ChartView · ChartBar · Legend · export]
    Browse[browse.tsx: tree · table · Datasheet]
    Stages[stages.tsx: StagesPage · StagePanel · ResultsPage]
    Mat[material.tsx: Add Material]
    Help[help.tsx: HELP · ? button · helpCard]
    BS[ribbon · backstage · print · pages (Setup · Sources · goalCard) · dialogs · roadmap]
  end
  subgraph Shell["src-tauri (Rust)"]
    Cmd[main.rs: state · apply · history · new_project · templates · database<br/>save_material · delete_material · goal_list · open · save · save_file · copy_text · copy_png<br/>options · recovery · recent · open_url · updates]
    Upd[update.rs: REPO = Edgar-Mendonca/Datum-Atlas]
  end
  subgraph Core["crates/core (pure Rust, 16 tests)"]
    Model[model.rs: Material · Val · Source · PROPS · Project · Chart · ChartSel · Stages]
    Db[db.rs: embedded data · Db · derive · tree · search · check · check_user · props_out]
    Goals[goals.rs: GOALS · apply]
    Geo[geometry.rs: ellipses · convex hull · rounded hull · clusters]
    Ch[chart.rs: bubbles · hulls per family group · extents · missing]
    Sel[select.rs: limits · chart · tree stages · reasons · ranking · line values]
    Doc[doc.rs: Op · undo · .datlas]
    Data[(data/*.json)]
  end
  UI -- "invoke(cmd, args)" --> Cmd --> Doc & Ch & Sel & Db & Goals
  Ch --> Geo
  Db --> Data
```

**Rules:**
- The engine computes every value: ranges, bubbles and envelopes (in axis space: log10 on log axes), pass/fail with reasons, rankings and the index value at each selection line. The window maps engine geometry to pixels (zoom/pan window), draws ticks and labels, and sorts/filters tables for display.
- After every change the shell returns `Out` = project + every chart laid out + results + `dbRev`; the window reloads the database (`database`) when `dbRev` changes.
- Every edit is an `Op` (AddChart, SetChart, DelChart, Select, SetStages, Name, Notes, Ui, Batch, Goal) with undo; `Goal` is turned into a `Batch` by `goals::apply` in the shell and the bridge (it needs the database); the selection line is moved in the window while dragging and sent as one `Select` on release.
- Built-in data: `data/*.json` (one per family; values `[low, high, source]`, flags `[bool, source]`), `data/sources.json`; embedded with `include_str!`; `db::check` runs in the tests. User materials: `My materials.datdb` in the app data folder (ids `u-…`, sources `u-s-…`), checked by `db::check_user` (name, family, density, one more property, a source for each value).
- Envelopes: per family (or class), split into groups of nearby bubbles (`geometry::clusters`, gap 5 % of the axes), each the convex hull of its ellipses grown by a rounded margin; only the biggest group is labelled, at its top edge.
- Limits on ranges pass on the mean (geometric for log properties) or, with rule "all", on the whole range; missing values fail ("no data for …") or are kept and marked.
- Index of a line of slope n on log–log axes Y vs X: Y^(1/n)/X (n > 0), Y^(1/|n|)·X (n < 0); ranked descending when "above passes".
- Design goals (`goals.rs`, 22): a goal sets the chart's axes, name and `goal`, places the line of its slope at the 80th percentile of `cy − n·cx` through the median x (the top fifth pass), replaces the limits marked `goal: true` with its own, and sets `rank_chart`. Empty id = Explore (no line, goal limits removed).
- Derived properties (`db::derive`, source `derived`): cv = price·ρ, co2v, eev, es = E/ρ, ss = σy/ρ, diff = λ/(ρcp), shock = σts/(Eα); products low·low/high·high, quotients low/high, high/low.
- Units: stored SI; `db::props_out` gives each property `imperial: [unit, k, c]`; the window converts with `conv`/`toShown`/`toStored`/`vtext` (store.ts) and computes ticks in shown units.
- Checked values: `Material.checked` lists the properties checked against a published source; `db::check` refuses a checked value that is missing or cites a `textbook-typical` or `estimate` source.
- Clipboard text goes through Rust (`copy_text`); Copy Picture sends a PNG as base64 (`copy_png`); chart export is SVG text or a PNG drawn from it, saved by `save_file`.

### Files
| Path | What it does |
| --- | --- |
| `crates/core/src/model.rs` | `Val` (untagged arrays), `Material` (with `checked`), `Source`, `Database`, `PROPS` (34 properties + 7 derived: key, name, symbol, group, unit, log default), `FAMILIES`, `RATINGS`; `.datlas` `Project` format 1 (charts, stages, notes, ui), `Chart` (with `goal`, `kind` bubble/bar), `ChartSel` (Line/Box), `Stages`, `Limit` (with `goal`), `chart_name`. |
| `crates/core/src/units.rs` | Imperial factors per stored unit, `to`/`from` (exact inverses), `fmt` (3 significant figures), `range`. |
| `crates/core/src/db.rs` | `builtin()` from the embedded files, `Db` (built-in + user + derived), `derive`, `tree`, `search`, `check` (incl. checked values), `check_user`, `props_out`. |
| `crates/core/src/goals.rs` | `Goal` (group, name, index, axes, slope, above, function, constraint, objective, free variable, why, limits, `also` for a second chart), `GOALS` (25), `get`, `place`, `apply`. |
| `crates/core/src/geometry.rs` | `t`/`span`/`mean` in axis space, `ellipse`, `convex`, rounded `hull`, `inside`, `clusters`. |
| `crates/core/src/chart.rs` | `build(db, chart)` → `ChartOut` (axes with limits, bubbles, hulls with members and labels, missing with reasons; for bar charts `bands` per family, sorted). |
| `crates/core/src/select.rs` | `run(db, project)` → `Results` (stage counts, rows with reasons, index, rank, × best, `lines` with index name and value; `index_name` writes E½/ρ, σy⅔/ρ). |
| `crates/core/src/doc.rs` | `Op`, `Doc` (undo 200, open/save). |
| `crates/core/src/templates.rs` | Design problems built from goals: blank, beam, tie, panel, spring, hot, tough. |
| `crates/core/src/hardening.rs` | FAMILY §11 tests: failed edits change nothing (incl. a failing `Batch` and goal), random projects and random edits never panic and keep their invariants (finite geometry, counts add up, every failure has a reason), random user databases, damaged `.datlas`/`.datdb` files (cut, garbled, deep nesting), a damaged `.datdb` is an error never empty, atomic save, speed gate (1,000 materials × 20 charts: ~200 ms release, ~1.2 s debug). |
| `crates/core/src/tests.rs` | Data checks, bad-data detection, unit round trips, bubbles in log space, hulls contain their bubbles (6 axis pairs × family/class), missing values, index lines for slopes 1/2/3 above/below, limits (missing, flag, whole range, flags), combined stages, edits/undo/round trip/templates, user materials, tree and search; derived ranges; every goal (line, ranking by its hand-computed index, limits, Explore); index names; bar charts; checked values cite linked datasheets. |
| `crates/core/examples/bridge.rs` | The engine over stdin/stdout JSON lines for the UI tests. |
| `data/*.json`, `data/sources.json` | The built-in database (252 materials, 36 sources), `status: draft`; 20 materials have `checked` lists (73 values); durability ratings on every material. |
| `src-tauri/src/main.rs` | Commands in the diagram; options (theme, autosave, beta, openLast, labels, guides, dpi, units, paper, landscape, company, logo); user database file; recovery; recent files; `open_url` only for this repo. |
| `src-tauri/src/update.rs` | Datum Plan's updater with `REPO = Edgar-Mendonca/Datum-Atlas`. |
| `ui/index.html` | Icon sprite (Plan/Plot icons recoloured violet + atlas, bar, box, compare, datasheet, db, eco, eye, hull, index, material, pan, poly, process, radar, swap, tree, units). |
| `ui/src/api.ts` | Types, `fmt`/`range`/`valText`/`mid`, `FAMILY_COLORS` (Okabe-Ito). |
| `ui/src/store.ts` | Signals and actions (see diagram); `goals`, `setGoal`; units (`imperial`, `conv`, `toShown`, `toStored`, `unitOf`, `vtext`, `setUnits`); `show(view)` also switches the ribbon tab; `failed()` for greying. |
| `ui/src/chart.tsx` | `ticks`, `ChartSvg` (screen, print and export), `Legend`, `ChartView` (zoom/pan window per chart, hover, click, drag line/box, Line and Box tools), `ChartBar` (goal list, Why, bubbles/bars, envelopes, zoom), `ChartTools` (axes, Pan/Line/Box, slope), bar rendering, label `nudge`, `chartSvgText`, `exportChart`, `copyChart`. |
| `ui/src/browse.tsx` | `Tree`, `Browse` (grid engine `selection.ts`, sort, columns menu, Ctrl+C via Rust), `Datasheet` (groups, numbered references). |
| `ui/src/stages.tsx` | `StagesPage` (limits, chart selections, family tree), `StagePanel`, `ResultsPage`, `addLimit`. |
| `ui/src/material.tsx` | Add/Edit Material window with the "What you need" panel; `deleteMaterial`. |
| `crates/core/src/formula.rs` | Formulas of properties on ranges: `parse` (with names resolved), `key_of`, `refs`, `eval` (interval arithmetic), `show`. |
| `ui/src/formula.tsx` | The formula-properties window (`editFormulas(axis?)`). |
| `crates/core/src/export.rs` | Results as a table: `results`, `csv`, `xlsx`. |
| `crates/core/src/compare.rs` | Compare and radar: `build`, `RADAR`, `MAX`. |
| `ui/src/compare.tsx`, `ui/src/report.tsx` | The Compare page with the radar, and the selection report (screen and print). |
| `crates/core/src/sheet.rs` | Spreadsheets in and out of a database: `read`, `from_text`, `guess`, `range`, `to_database`, `of_database`, `bytes`. |
| `ui/src/importer.tsx` | The import window (`importMaterials`) and the Databases section. |
| `crates/core/src/eco.rs` | Eco audit: `data()` (from `data/eco.json`), `Eco`/`Opt`/`Part`/`Leg`/`Use` in the project, `audit` (five phases as ranges, notes for gaps, dominant phase and advice, break-even), `substitutes`, `check`. |
| `docs/guide/en.md`, `img/`, `pdf/` | The Datum Atlas Guide: Markdown source (English), screenshots, the built PDF (attached to every release as `DatumAtlas-Guide-en.pdf`). `npm run guide` remakes the screenshots (`tests_ui/guide_shots.cjs`, the bridge with a bracket project) and the PDF (`scripts/guide.cjs`, Chromium, from Datum Plan's). |
| `crates/core/src/dic.rs`, `ui/src/dic.tsx` | DIC displacement fields and strains (the field lives in the shell); the DIC module. |
| `crates/core/src/ebsd.rs`, `ui/src/ebsd.tsx` | EBSD maps: reading exports, drawing maps (the open map lives in the shell); the EBSD module. |
| `crates/core/src/orient.rs` | Orientations: Euler angles, symmetry, misorientation, textures, IPF colours (used by the generator and EBSD). |
| `crates/core/src/synth.rs`, `ui/src/synth.tsx` | Synthetic grain maps; the Microstructure › Generator page. |
| `crates/core/src/phaseid.rs`, `src-tauri/src/codpack.rs`, `tools/cod_inorganic.py`, `.github/workflows/cod-pack.yml`, `ui/src/phaseid.tsx` | Phase identification: the COD reference pack (build, download, import) and search–match with fractions. |
| `crates/core/src/cif.rs`, `data/xray.json`, `tools/xray_data.py`, `ui/src/phases.tsx` | Crystal structures from CIF and calculated patterns; scattering data from the Livermore photon library. |
| `crates/core/src/xrd.rs`, `ui/src/xrd.tsx` | Diffraction: pattern readers, processing, peak fits, Scherrer and Williamson–Hall; patterns kept in the project. |
| `crates/core/src/corrosion.rs`, `data/corrosion.json`, `ui/src/corrosion.tsx` | Corrosion: E–pH diagrams from NBS ΔfG°, galvanic couples from typed potentials, kinetics, rate and allowance. |
| `crates/core/src/research.rs`, `ui/src/kept.ts` | Research work kept in the project: packed, compressed data with info, fingerprint and page settings; the `Open` cache; page settings saved and put back. |
| `py/`, `src-tauri/src/runtime.rs`, `src-tauri/src/py.rs`, `ui/src/graph.tsx` | The Python engine (copied from Datum Plot): runtime pack unpacked on first start, a JSON-line worker, matplotlib graphs from a spec (`py/atlas/graph.py`), the `Graph` component with hover, export and a fallback. |
| `crates/core/src/image.rs`, `ui/src/imaging.tsx` | Image analysis (threshold, phase fraction, particles); the Microstructure › Images page. |
| `crates/core/src/lab.rs`, `ui/src/lab.tsx` | Hardness, fatigue and creep (`Project.lab`, `Op::Lab`) and a material from the test results; the Testing › Hardness, Fatigue and Creep pages. |
| `crates/core/src/tensile.rs`, `ui/src/testing.tsx` | Tensile tests (`Project.tensile`, `Op::Tensile`): analysis, statistics, reading exports; the Testing › Tensile page. |
| `crates/core/src/elements.rs`, `crates/core/src/crystal.rs`, `ui/src/crystal.tsx` | The elements (`data/elements.json`) and compositions; crystal structures and calculators; the Crystal › Elements page (periodic table, element card, composition box) and Crystal › Lattice (`CalcPage`). |
| `ui/src/modules.ts`, `ui/src/structures.tsx` | The modules (pages, ribbon tabs, `moduleOf(view)`, planned modules) and the Microstructure › Structures page (`MicroFig`, `microFocus`). Also `AREAS` (Home and sidebar), `EXAMPLES` and `ACTS` (each page's ribbon commands, pressing the page's own buttons). Tests open pages with `goTo` (sidebar `.smod[data-m]`, `.sstep[data-p]`) and tabs with `tabTo`. |
| `ui/src/side.tsx` | The sidebar (0.3.27): every module by area, the open module's pages as numbered steps, `step(view)` (done / can do now / waits, and what is missing), Next, folding to icons. |
| `crates/core/src/micro.rs` | Schematic microstructures: `recipe(material)` → kind, caption, scale bar by class (with id overrides); `draw` → `Micro { kind, caption, scale, svg }` (Voronoi grains with Lloyd steps, clip paths per grain for lamellae, seeded xorshift so a material always looks the same). Shell/bridge `microstructure`, CLI `microstructure`, `MicroFig` in the datasheet and report. |
| `crates/core/src/ops.rs` | The named operations (`catalog`: name, what it does, a working example of each `Op`) and `apply` (turns a `Goal` into its edits). Used by `datum-atlas-cli`. |
| `crates/cli/` | `datum-atlas-cli` and `mcp` (Model Context Protocol over stdio, 23 tools since 0.3.9; a test drives a whole assistant session): search, material, element, composition, crystal, tensile, lab, props, goals, processes, templates, new, info, results, chart, ops, apply, eco, process, substitutes, export; `--db` adds `.datdb` files. Writes only .datlas/.xlsx/.csv. Ships as `datum-atlas-cli-X.Y.Z.exe`. |
| `crates/core/src/process.rs` | Processes (`data/processes.json`), `suits`, `ProcSel` in the project, `select` (stages with reasons, `cost` and curves, cheapest by batch, shortlist matrix, joins, finishes), `check`. |
| `ui/src/eco.tsx`, `ui/src/process.tsx` | The Eco page (options, parts, transport, use, bars, break-even chart, `greener` dialog, `exportEco`), the Process selection and Processes pages (`procCard`, cost chart). |
| `data/eco.json`, `data/processes.json` | Eco factors (processes, machining, transport, vehicles, grids, end of life) and the 55 process records, each with its source. |
| `ui/src/help.tsx` | `HELP` (37 topics), the `?` button, `helpCard`. Help › What Is This Tool? lists every topic. |
| `ui/src/pages.tsx` | Setup (requirements, goal list, design problems), `goalCard` (Why), Sources page (kinds, licences, cites), Data (your materials, families, sources), `Later` pages for Compare, Index builder, Report; `MiniChart`. |
| `ui/src/print.tsx` | Print page: chart pages (vector, legend, caption), datasheet and results as flowing pages; header/footer codes. |
| `ui/src/features.ts`, `roadmap.tsx` | The feature catalogue (A data, B charts, C selection, D compare/report, E eco, F process, G help) and `soon(id)` cards, Roadmap page; past releases plus `RELEASES`/`PLANS` read from `docs/site.json`. |
| `ui/src/ribbon.tsx`, `backstage.tsx`, `dialogs.tsx`, `cmds.ts`, `ui.tsx`, `selection.ts`, `cells.ts`, `fmt.ts`, `main.tsx`, `styles.css` | Family patterns from Plan and Plot, adapted. |
| `docs/site.json` | The public summary (FAMILY §10): tagline, audience, about (Overview paragraphs), three steps, highlights, screenshots, roadmap (Next/Soon/Later/Goal). Read by the family site, the Datum network and Help › Roadmap. `site_json_is_current` checks its fields, about and steps, files and that its roadmap starts after the current version. |
| `tests_ui/run.cjs` | Playwright against `ui/dist` with the real engine (bridge): 72 checks (goals, units, bars, Tell Me materials, sources, ? help, Home tiles, checked ✓, chart, hulls, hover, click on the line, datasheet, drag changes the pass count, limits and results, browse and TSV, Add Material, ribbon fit at 1280/1600, planned cards, print of every view, glossary, Options, no script errors). `SHOTS=dir` saves screenshots. |

### Update flow (same as Plan)
On start and on "Check again": GET `/repos/Edgar-Mendonca/Datum-Atlas/releases/latest` (or `/releases` with beta) → badge + Home card with the CHANGELOG section → Update now downloads `DatumAtlas-x.y.z-setup.exe`, checks `SHA256SUMS.txt`, runs it with `/S`, restarts. Install only from this repo's release URLs.

### Release flow (same as Plan)
Bump `src-tauri/Cargo.toml` + `crates/core/Cargo.toml` → CHANGELOG `## x.y.z — date` → update this file **and `docs/site.json`** (the roadmap in both) → commit + push → `release.yml` (tag push, or workflow_dispatch when tags are blocked) → GitHub Release with setup.exe + SHA256SUMS.txt → users click Update now.

### How we work (from Datum Plan, FAMILY §11)
1. **The user reviews the last release** in the app and sends screenshots with bugs and wishes.
2. **Diagnose first.** Reproduce the problem in the test harness or the real app before changing code. Small fixes go straight to a release.
3. **Bigger asks get a plan file** (`docs/PLAN-x.y.md`): feedback, diagnosis, proposal, size, questions. Logged here and pushed. Build only after the user answers.
4. **Build in small steps**, engine first (`crates/core`, with a unit test), then the UI. Compact code in the surrounding style.
5. **Check in the real app** under Xvfb, with screenshots of each change. Fix what looks wrong.
6. **Add a UI test** for every reported bug and new feature (`tests_ui/run.cjs`). Make it fail on the old code where possible.
5b. Real app: `scratchpad/app.sh` (Xvfb :99 at 1600×1000, `target/debug/datum-atlas`, kill with `pkill -x`), drive with `xdotool`, screenshot with `import -window root`.
7. **Run the checks:** clippy `-D warnings`, `cargo test --workspace` (with the data checks), `npm run check:ui`, `npm run test:ui`.
8. **Release:** bump, CHANGELOG (becomes the in-app "What's new"), update this file, commit, push, run `release.yml`, watch CI + Release, confirm the installer and its size.
9. **Report to the user** in plain language: what changed, what was checked, what is not done, what to check on Windows.

---

## 2. Decisions

| Date | Decision | Why |
| --- | --- | --- |
| 2026-10-24 | Violet accent, `.datlas` + `.datdb`, `com.edgarmendonca.datumatlas`, releases and updater from `Edgar-Mendonca/Datum-Atlas` | The user's instruction, per FAMILY §1 and §3. (Name "Datum Atlas" to confirm, PLAN Q1.) |
| 2026-10-24 | No Python inside the app | The user's instruction and FAMILY §2: install size, start time, a second runtime. |
| 2026-10-24 | Built-in data compiled by us from public sources, a reference for every value; never proprietary databases | The user's instruction and brief §3.5. |
| 2026-10-24 | Plan, memory and questions before any feature code; build 0.1.0 after the answers | The user's instruction and FAMILY §12. |
| 2026-10-24 | Own SVG chart engine; Datum Plot's matplotlib renderer is not reused, but its graph-view patterns are (log/linear mapping, hover, crosshair, double-click zones, docked Format panel, export dialog, Copy Picture through Rust) | Plot draws with Python, which Atlas does not have (PLAN §3). |
| 2026-10-24 | Rust computes chart geometry (bubbles, hulls); the window owns the view transform, ticks and labels | Pan and zoom need no engine call per frame; values still come only from the engine. |
| 2026-10-24 | Dependencies arrive with the release that needs them: Chart.js (radar/bars), GridCraft (expressions), calamine/rust_xlsxwriter (import/export) | Keep 0.1.0 small and quick to build. |
| 2026-10-24 | Database as reviewed JSON in `data/`, embedded with `include_str!` and validated by `cargo test`; each material has a `status` (draft/checked) | Readable diffs for every value and its source; honest drafts that tighten over releases. |
| 0.1.0 | Answers (PLAN-0.1 §10): name Datum Atlas; engineers and students; 100 materials; users add their own with a window explaining what is needed; eco audit and process selection before 1.0; earlier "material atlas" repo not used; references and sources as proposed; print in 0.1.0; whole UI laid out; brief's tabs incl. Home; Okabe-Ito families; classic look; °C and USD/kg; new violet logo; each app's memory in its own repo | The user's answers, 2026-10-24. |
| 0.1.0 | Basic selection (limits, line, box, families, results) moved into 0.1.0; index builder and expressions become 0.2 | The user: "start with the basics: how the property charts are done, selection and so on". |
| 0.1.0 | Follow the established selection tool's workflow, never its data, names, wording or artwork | The user suggested copying it; the brief forbids proprietary data and naming other products. Functional workflow is fine. |
| 0.1.0 | Elastomers and foams are top-level families (own colour and envelope) | They sit apart on every chart. |
| 0.1.0 | Family envelopes are split into groups of nearby bubbles | One convex hull around a spread-out family (natural materials, foams) covered half the chart. |
| 0.1.0 | Click on a bubble shows a short datasheet beside the chart; double-click opens the full one | Keeps the chart in view while exploring; the brief's "click opens the datasheet". |
| 0.1.0 | UI tests run the real engine through `examples/bridge.rs` instead of a static fixture | Dragging the line, limits and Add Material need real answers. |
| 0.1.0 | Ceramic, glass and stone strengths: tensile column holds the flexural strength (noted on the datasheet); compressive strength added as its own property | Ceramics have no yield strength; the tensile test is rarely done. |
| 0.1.1 | Answers to PLAN-0.1.1 §7: build §3; 22 goals (the screenshot showed 14, so 8 extras); goals set the line **and** suggest limits; a goal changes the open chart; check data now, metals first; no teaching mode | The user's answers, 2026-10-25. |
| 0.1.1 | Goal limits are marked (`Limit.goal`) and replaced by the next goal; the user's own limits are never touched | A goal must be easy to change without losing the user's work. |
| 0.1.1 | **? help beside the tools in every Datum app**: a click opens a card saying what the tool is for and how to use it, from one `HELP` table | The user, instead of a teaching mode: “we should do it in all of our applications”. |
| 0.1.1 | Data check cites only primary publishers (producers, suppliers' own datasheets, universities, government), never proprietary databases or aggregator sites; a value is marked checked only if the datasheet's figure falls in our range, else the range is widened to include it | Open sources only, and honest ✓ marks. |
| 0.1.1 | The check used the figures quoted by web search from each datasheet (the build machine cannot open web pages); a second pass that opens each document is planned | Recorded so nobody mistakes it for a table-level check. |
| 0.1.1 | `docs/site.json` (about, steps, highlights, roadmap) is updated in every release, together with the roadmap here; public text never names or compares with a commercial product (hub FAMILY §13) | The user, 2026-10-28: the family site and the Datum network build from it. |
| 0.2.0 | **Data for the 250 materials: open, public and free sources only** (government, open datasets, producers' free datasheets cited value by value, our labelled compilation). Never a proprietary or licensed database or aggregator, not even to check a value. Enforced by the source kinds in `db::check`. | The user, 2026-10-28, before the big update. |
| 0.2.0 | **One big update instead of small splits**: 0.1.2 and the old 0.2/0.3/0.3.1 become one release, 0.2.0 ([PLAN-0.2.0.md](PLAN-0.2.0.md)); eco audit and process selection become 0.3.0. Hardening is still built first. Fixes between big updates still go out as small releases. | The user, 2026-10-28: Atlas is far behind the other Datum apps; "we are capable of doing a big build". |
| 0.1.2 | Hardening (FAMILY §11) ships with the new features, built first | The user's answer to PLAN-0.1.2 Q8. |
| 0.1.1 | Derived properties are computed by the engine at load, not stored | One source of truth; they follow corrections automatically. |
| 0.1.0 | Logo: violet log–log axes, a dotted selection line between two family envelopes (the upper one with a violet bubble), the amber diamond at the line's end | The user asked for a better violet logo; it keeps FAMILY §5. |
| 2026-10-29 | Windows publisher "Datum" for every Datum app (hub FAMILY §9); copyright stays "© 2026 Edgar Mendonca" | One family name in Windows Apps and the installer. |
| 2026-11-01 | Eco and process values are compiled by class from open sources and labelled drafts; a value no open source supports stays a gap (beryllium, zirconium, leather and bone energy; water use) | The open-sources rule; gaps, never zero. |
| 2026-11-01 | The eco audit and process selection live in the engine (`eco.rs`, `process.rs`) and in the project file (`eco`, `process`), so they undo, save and go into the report | Engine logic in `crates/core`; older files open with empty ones. |
| 2026-11-11 | Atlas becomes a materials workbench of modules ([PLAN-0.5.md](PLAN-0.5.md) §10): Library, Select, Eco, Make, Crystal, Testing, Microstructure, Synthetic, EBSD, DIC, Corrosion, Heat treatment and phase diagrams, Fracture; 0.3.x steps from 0.3.5; 2D first; samples in the installer; mesh export parked | The user, after the brainstorm. |
| 2026-11-11 | Python is allowed inside the app where a solver is clearly better with it (bundled as in Datum Plot, +50–100 MB accepted); Rust stays first, and each use of Python is decided per module with its reason | The user changed the earlier rule. |
| 2026-11-11 | Code of permissively licensed tools (Apache, MIT, BSD) may be read as reference and credited in NOTICE; copyleft tools (GPL, AGPL) only through papers; Atlas stays MIT | Keeps Atlas MIT. |
| 2026-11-11 | Pictures of structure are schematics drawn by Atlas (labelled “Schematic, not a micrograph”), never AI-made images presented as micrographs; real micrographs only from public-domain or CC BY sources, cited like values (not non-commercial licences: Atlas is MIT) | A picture must not pretend to be evidence. |
| 2026-11-11 | The guide is English only for now (the open question on languages took the default); a PDF downloaded on demand (not in the installer), checked against the release's checksums, as in Datum Plan | Smaller installer; the guide matches its version. |
| 2026-11-11 | Small releases: 0.3.1 to 0.3.10 before 0.4.0, one item each (the user: "let's not jump version"); the code version stays at the last release until the next one ships | Every release in the updater, no jumps. |
| 2026-11-11 | Every Datum app's README ends with the Datum family section and table of apps (the user's) | Show the whole family from every app. |
| 2026-11-02 | The whole repository is public text: docs, plans, MEMORY and code comments never name commercial products or say Atlas copies, combines, replaces or targets one; file-format names only where they name a file Atlas reads or writes. Kept on purpose: the blocklist in `db.rs` (`BARRED`) and its test, which make the build refuse those sites as sources | Hub FAMILY §13; the blocklist enforces the open-sources rule. |
| 2026-12-13 | A clearer window before more features (PLAN-0.8): 0.3.26 Home, 0.3.27 find your way, 0.3.28 icons, 0.3.29 guidance, 0.3.30 access; Heat treatment moves to 0.3.31 (the user: "UI first, go with your recommendations") | The other family apps moved ahead on the home page, workflow steps, icons and access; new modules should be built in the new shape. |
| 2026-12-27 | Heat treatment as one module in four releases (PLAN-0.9 §8): 0.3.31 steels and tempering, 0.3.32 welding, 0.3.33–0.3.34 phase diagrams with the bundled Python and an open thermodynamics library (parameters typed by us from published assessments); typical compositions for the 39 ferrous materials; CCT/TTT later | The user's answers: "Python bundles are much quicker at doing all this rather than us building everything from scratch". |
| 2026-12-28 | Trust first (PLAN-0.10): four releases of fixes from the deep audit before new modules; heat treatment ships only verified parts (0.3.35); quality levels on every value; keep the current modules and add a project explorer with the 0.4.0 foundation; signed updates later, family-wide | The audit found results that can mislead; the user agreed to 1–5 and wants update signing done once for every app through the hub. |
| 2026-12-13 | "Grading" means a graded look: the main action strong (filled), the others lighter (outlined, then a link); steps green when done, faded when waiting. Not colour gradients. | The user, after a picture of both. |

---

## 3. Roadmap

✅ done · 🔜 next · ⬜ planned. Small releases; every one goes through the in-app updater. Details in [PLAN-0.1.md](PLAN-0.1.md) §7.

| Version | Theme | Contents | Status |
| --- | --- | --- | --- |
| — | Plan | CLAUDE.md, this file, PLAN-0.1 with questions | ✅ |
| **0.1.0** | Data, charts, selection | Shell, updater, File page, Violet design and logo; 100 referenced materials; Browse; Datasheet; property charts (bubbles, family envelopes, hover, click, zoom, pan, guides, legend); limits, line, box and family stages; Results with reasons and ranking; Add Material + user database; `.datlas`; print; SVG/PNG export; whole UI laid out | ✅ |
| **0.1.1** | Goals, units, search ([PLAN-0.1.1.md](PLAN-0.1.1.md)) | 22 design goals (axes, line, suggested limits, Why card); derived properties; Home tiles and Sources page; SI/imperial; Tell Me finds goals and materials; bar charts; Copy Picture; label nudging; ? help; 51 metal values checked against datasheets | ✅ |
| **0.2.0** | The big update ([PLAN-0.2.0.md](PLAN-0.2.0.md)) | Hardening (safe writes, damaged files set aside, fuzz tests, cargo deny, Windows/macOS CI); several lines, bands, polygons, two-chart goals, keyboard, weighted ranking; 25 goals + 47-index library and builder; expression axes and formula properties; charts side by side, best labels, label placement, styles; compare, radar, selection report, results to xlsx/CSV; 252 materials from open sources, durability ratings, 73 values checked; several databases, spreadsheet/CSV import and export; roadmap read from site.json | ✅ |
| **0.2.1** | Publisher | Windows publisher "Datum" for the whole family (hub FAMILY §9); copyright unchanged | ✅ |
| **0.3.0** | Eco and process ([PLAN-0.3.0.md](PLAN-0.3.0.md)) | End-of-life data for every material (recycling energy and CO₂, recycled fraction, heat of combustion, combustion CO₂, downcycle/burn/biodegrade flags), 60 primary-energy gaps filled; `data/eco.json` factors; eco audit (parts, transport, use, years; five phases as ranges; up to four options; break-even; to a spreadsheet); greener substitutes; 5 more eco indices (52); 55 processes, cast/mach/weld ratings; process selection with reasons, cost against batch, shortlist matrix, joins and finishes; report sections | ✅ |
| **0.3.1** | Command line ([PLAN-0.4.0.md](PLAN-0.4.0.md) §2a) | `datum-atlas-cli` (search, material, element, composition, crystal, tensile, lab, props, goals, processes, templates, new, info, results, chart, ops, apply, eco, process, substitutes, export; `--db`), `ops.rs` catalogue with tested examples; ships in the release; wording cleanup | ✅ |
| **0.3.2** | Assistant connection | `datum-atlas-cli mcp` (18 tools: search_materials, get_material, list_properties/goals/processes/templates, new/open_project, project_info, list_operations, apply_operation, undo, get_results, get_chart, eco_audit, process_selection, greener_substitutes, save_project); Help › Use with an AI Assistant; ? card | ✅ |
| **0.3.3** | User guide | `docs/guide/en.md` (16 chapters), 25 screenshots with numbered markers (`tests_ui/guide_shots.cjs`, real engine), `scripts/guide.cjs` → `docs/guide/pdf/DatumAtlas-Guide-en.pdf` (~29 pages), attached to the release with its checksum; Help › Guide, Home tile, Tell Me, ? card; `update::guide` downloads, checks and opens it | ✅ |
| **0.3.4** | Schematic microstructures | `micro.rs`: a recipe per class (25 kinds: grains with twins, ferrite–pearlite, martensite, duplex, lamellar α+β, precipitates, graphite flakes/worms/nodules, dendrites, ceramics with pores, cermet, glass, fibres, plies, short fibres, particles, foams, wood, cork, bamboo, fibre networks, bone, spherulites, amorphous, stone, layers), seeded by the id; SVG with scale bar and SCHEMATIC mark; datasheet, report, `datum-atlas-cli microstructure`; ? card | ✅ |
| **0.3.5** | Modules and a new logo ([PLAN-0.5.md](PLAN-0.5.md)) | `modules.ts` (Library, Select, Eco, Make, Microstructure; pages, ribbon tabs; planned modules H1–H8 dimmed with their release), module switcher on the sidebar, Home tiles per module; schematics moved to Microstructure › Structures (`structures.tsx`); datasheet Micrograph box and Typical structure link; grain-globe logo everywhere | ✅ |
| **0.3.6** | Crystal: elements | `data/elements.json` (118 elements, `atlas-elements` and `ciaaw` sources, gaps for unknowns), `elements.rs` (find, composition of formulas and wt/at % alloys, check); Crystal module (`crystal.tsx`: periodic table coloured by category or property, element card with materials in the library, composition box); CLI `element`, `composition`; MCP `get_element`, `composition` (20 tools); Home tile fix | ✅ |
| **0.3.7** | Crystal: calculators | `crystal.rs` (Cell with metric from the basis, d, angles, Miller–Bravais, 9 structure types + any cell, density, |F|² with f = Z, powder peaks with multiplicity and LP, stereographic poles, `Ask`/`answer`); Crystal › Lattice page (`CalcPage`: cell drawing, facts, planes and directions, stereo, X-ray chart and table); element card → Lattice; CLI `crystal`; MCP `crystal` (21 tools) | ✅ |
| **0.3.8** | Testing: tensile | `tensile.rs` (Specimen with x/y kinds, section and gauge length; E by window fit with toe, Rp0.2 by offset line, Rm, Ag, A at the last point ≥ 0.1 Rm, work, n and K on true plastic strain; stats; `columns` reads exports with heading lines and decimal commas; made-up `example`); `Project.tensile`, `Op::Tensile`; Testing module, `testing.tsx` (import, curves, specimens, results, export); CLI `tensile`, MCP `tensile_results` (22 tools); CSV separator by share of lines | ✅ |
| **0.3.9** | Testing: hardness, fatigue, creep | `lab.rs` (HardSet stats with t-interval and Tabor; Basquin fit on broken points; Larson–Miller with C given or found 5–60, stress at [°C, h]; `to_material` from tensile + lab; made-up `example`); `Project.lab`, `Op::Lab`; Hardness, Fatigue and Creep pages (`lab.tsx`) with log plots; Make a material of the results (Add Material prefilled, source = the project's tests); CLI `lab`, MCP `lab_results` (23 tools) | ✅ |
| **0.3.10** | Image analysis 1 | `image.rs` (grey image in base64 from the window, ROI, box smoothing, Otsu or given threshold, area fraction, 8-connected particles with area, ECD, perimeter ×π/4, circularity, aspect from moments, edge rule, stats with D10/50/90 and bins, mask; made-up example); Microstructure › Images (`imaging.tsx`: decode in a canvas to ≤ 2.5 MP, scale from the bar, overlay, histogram, CSV) | ✅ |
| **0.3.11** | Image analysis 2 | `image.rs` modes: grains (intercepts on test lines each way, Jeffries planimetric count, G by the standard relations), nodularity (circularity limit, by area and count), coating (thickness per column, profile); made-up examples per kind; the page runs one analysis per burst of changes and drops stale answers | ✅ |
| **0.3.12** | Synthetic structures 1 | `synth.rs` (Laguerre tessellation with log-normal weights and bucketed search, elongation by stretching distance, second phase to whole grains, pores on boundaries, measured back by moments, grey picture, CSV); Microstructure › Generator (`synth.tsx`), send to Images calibrated | ✅ |
| **0.3.13** | Synthetic structures 2 | `orient.rs` (Bunge Euler ↔ matrix, axis–angle, cubic/hex symmetry, misorientation, Shoemake random, components and fibres, IPF colours and key); generator textures with share and scatter, IPF colouring, texture and boundary misorientation measured back, orientation map as text | ✅ |
| **0.3.14** | EBSD 1 | `ebsd.rs` (read .ang with phases/symmetry/steps, .ctf with phase table and Laue groups, Datum Atlas maps; square grid, hex grid shown square; unindexed = phase 0; draw ipf/phase/quality/confidence as RGB; made-up example from the generator); the map lives in the shell (`App.ebsd`), not the project; EBSD module › Maps (`ebsd.tsx`) | ✅ |
| **0.3.15** | EBSD 2 | `ebsd.rs` grains (flood fill under a tolerance, smallest size), boundaries (low ≥ 2°, high ≥ 15°, Σ3 by `orient::is_sigma3` with Brandon), KAM (< 5°), Schmid (`orient::slip_systems` fcc/bcc/basal/prismatic), stats and pictures; EBSD › Grains page | ✅ |
| **0.3.16** | EBSD 3 | `ebsd.rs` pole figures (families per crystal, up to 4,000 orientations, 5° Gaussian axial density in mrd on a 41 × 41 grid) and inverse pole figures (sample direction reduced to the standard triangle); EBSD › Pole figures page | ✅ |
| **0.3.17** | DIC 1 | `dic.rs` (parse x, y, u, v tables onto a grid with gaps; central differences; εxx, εyy, εxy, ε1, ε2, γmax, ω, von Mises with εzz = −(εxx + εyy); stats with 5/95 %; diverging or sequential pictures with 1–99 % range; bilinear profiles; made-up field); the field lives in the shell (`App.dic`); DIC module › Strain maps (`dic.tsx`) | ✅ |
| **0.3.18** | DIC 2 | `dic::by_grain` (field sampled at each EBSD point, fit or offset/scale; per-grain mean and sd, Schmid factor, IPF colour, centroid, slip traces as surface angles of each plane with its best Schmid factor; Pearson r against Schmid); `example_on` (each grain strained with its Schmid factor, softened); DIC › By grain page (strain with boundaries, traces overlay, scatter, table) | ✅ |
| **0.3.19** | Python engine and better graphs | Embeddable CPython 3.13 + numpy, matplotlib as a runtime pack in the installer (release workflow step, `tauri.release.conf.json`), `src-tauri/src/runtime.rs` and `py.rs` copied from Datum Plot, `py/worker.py` + `py/atlas/graph.py` (spec → SVG with hover map; export PNG/SVG/PDF), `ui/src/graph.tsx` (`Graph` with fallback), analysis charts moved; Help › Engine, Restart Engine; CI installs Python | ✅ |
| **0.3.20** | Keep research work in the project | `crates/core/src/research.rs` (Item: info, fingerprint id, packed data as `Arc<str>`, settings; pack = JSON head + little-endian arrays, deflated with miniz_oxide, base64; `Open` cache unpacks once per data), `Project.research`, ops `Research` and `ResearchSet`, `Project::lite` for the window; shell and bridge read the map and field from the project; `ui/src/kept.ts` (`kept`, `keptId`, `keepSettings`, `forget`); Images, EBSD and DIC pages moved; bridge save/open for tests | ✅ |
| **0.3.21** | Corrosion | `crates/core/src/corrosion.rs` (E–pH by lowest Gibbs energy per metal atom on a grid, water lines, galvanic couple from typed potentials, kinetics fits, Arrhenius, rate mm/y, allowance), `data/corrosion.json` (35 species of Fe, Cu, Zn, Al, Ni, Mg from the NBS tables 1982, source `nbs-1982`), `ui/src/corrosion.tsx` (E–pH, Galvanic, Kinetics; inputs kept in `ui.corrosion`), module Corrosion | ✅ |
| **0.3.22** | Data clean-up | The licensed carbon-and-energy database removed (its owner licenses use inside software): metals from Nuss & Eckelman 2014 Table S38 by nominal composition, plastics/glass/wood/paper/concrete/bricks CO₂ from DESNZ 2024 material use; atlas-typ eco values and atlas-eco-est removed (based on it); recycling values rescaled; 15 datasheet sources (marketplaces, distributors, an ASTM summary, extruder sheets that say they copy an aggregator) removed and values restored to their earlier sources; check marks pruned; blocklist extended; eco audit counts CO₂ or energy alone | ✅ |
| **0.3.23** | Diffraction 1: measured patterns | `crates/core/src/xrd.rs` (readers for text, .xrdml, .fxye; Savitzky–Golay, SNIP with mirrored ends, Rachinger Kα2, peak search by prominence, pseudo-Voigt Levenberg–Marquardt fit, Scherrer, Williamson–Hall; NIST Kα1/Kα2 of six anodes; a made-up FCC example), patterns kept in the project (`research.xrd`, one item holding all), `ui/src/xrd.tsx` (Patterns, Peaks), module Diffraction; crystal tube wavelengths from NIST | ✅ |
| **0.3.24** | Diffraction 2: crystal structures | `crates/core/src/cif.rs` (CIF tokenizer and reader: cell, symmetry operations, sites, occupancy, B/U/aniso, credit fields; unit cell expansion; patterns with form factors + f′/f″, Debye–Waller, multiplicity, LP with monochromator; profile with Kα2; structures kept in `research.cif`; overlay on a measured pattern), `data/xray.json` (f0 every 0.02 Å⁻¹ to 2, f′ f″ at six anodes, 98 elements) from ENDF/B-VIII.0 photo-atomic by `tools/xray_data.py`, `ui/src/phases.tsx` (Diffraction › Phases) | ✅ |
| **0.3.25** | Diffraction 3: phase identification | `crates/core/src/phaseid.rs` (pack format: magic, version, zlib body with its checksum; entries with 30 strongest lines as d and |F|²m; `build_dir` on all cores; search–match score from strong lines found × √(share explained) × closeness; accepted phases explain peaks; RIR fractions from |F|²mLP/(V²ρ); `run`), `tools/cod_inorganic.py` + `.github/workflows/cod-pack.yml` (fetch: stream the COD archive, keep inorganic; build: eight parts with `cod-pack … i/8`; publish: `cod-merge`, release `cod-pack-DATE`, not latest), `src-tauri/src/codpack.rs` (download with SHA-256, import, load once), updater counts only vX.Y.Z tags, `ui/src/phaseid.tsx` (Diffraction › Phase ID), `xrd::example_mix`, 12 COD test files in tests_ui/cod; powder lines merge every reflection at the same d | ✅ |
| **0.3.26** | Home (PLAN-0.8 1/5) | `ui/src/backstage.tsx` `Home` (sections with `Section`: Start `.starts`, Modules by area `.areas`/`.mtile` from `AREAS` in `modules.ts`, Templates, Examples from `EXAMPLES` with area chips, opened by pressing the page's own example button; Recent `.rcards`); new selections land on Charts; Guide in the File bar; the bar scales with the window height (clamp) | ✅ |
| **0.3.27** | Find your way (PLAN-0.8 2/5) | `ui/src/side.tsx` `Side`: modules by area from `AREAS`, the open module's pages as numbered steps; `step(view)` gives done / can do / waits and what is missing; Next; « folds to icons (localStorage). Each module's own Home tab (`ribbon.tsx` `ModHome`, Library = the old Data tab, Eco, Make); page commands in `ACTS` (`modules.ts`) press the page's own button; `show()` opens Home for every page outside Select | ✅ |
| **0.3.28** | Icons (PLAN-0.8 3/5) | `ui/index.html` sprite: Plan's two-tone symbols for the 84 shared names (blue accents turned Violet), Atlas's own with `--ic-*` fills, 26 new (module and page icons); `--ic-*` in `styles.css` (light, dark, white on the File bar); every module and page icon distinct (`modules.ts`) | ✅ |
| **0.3.29** | Guidance (PLAN-0.8 4/5) | `ui/src/guide.tsx`: `GuideCard` above the page (a waiting page's card with Go to, from `step()` and `needs()` in `side.tsx`; else the module's hint with the page's first two `ACTS`, closed with × or for good in localStorage), `status()` words in the status bar, `gettingStarted(module)` with `DOES` (one line per page, `modules.ts`); Help › Show Hints Again; `.content` is a column | ✅ |
| **0.3.30** | Access (PLAN-0.8 5/5) | `ribbon.tsx`: `ribbonMin` (localStorage "ribbon-min"), peek over the page, ⌃ `.ribmin`, double-click a tab; `KEYS`/`tipOf` put shortcuts in tooltips; `aria-label` on every `B`, `role="group"` per `G`, `low` groups fold first in `fitRibbon`. `main.tsx`: Ctrl+F1, F6/Shift+F6 `region()` over tabs, ribbon, sidebar, page. `side.tsx`: aria names, `aria-current` on the open page. `:focus-visible` outlines. UI test: every page at 1366×768 and 1280×720 | ✅ |
| 0.3.31 | Trust 1: selection and eco | Ranks only where there is an index, one stated policy for ranges, a known subtotal instead of a missing value counted as zero, substitutes that respect the index's direction; data counts generated from the data; a quality level on every value. | 🔜 |
| 0.3.32 | Trust 2: EBSD and DIC | Rectangular grids and origins kept, an unknown crystal symmetry blocks crystal results, robust DIC grids and masks, strain measures labelled, grain orientation from the whole grain. | ⬜ |
| 0.3.33 | Trust 3: testing and diffraction | Fracture and other test events you confirm, fatigue run-outs, checked creep fits; CIF symmetry resolved or flagged, honest phase fractions. | ⬜ |
| 0.3.34 | Trust 4: project safety | Stable database ids and the data a project used kept with it, a report of any repair, size limits on files, settings kept per project. | ⬜ |
| 0.3.35 | Heat treatment 1: steels | The verified parts: transformation temperatures, the tempering parameter, compositions; hardenability, Jominy and tempered hardness once their papers are read. | ⬜ |
| 0.4.0 | Foundation | Materials with conditions, batches and specimens; several images, maps and fields per project; project file v2 with migration; a curated pack of about 50 checked conditions. | ⬜ |
| 0.4.1 | Research 1: DIC and EBSD together | Point-pair alignment of DIC onto EBSD with residuals, DIC masks and finite strain, a tensor toolkit. | ⬜ |
| 0.4.2 | Research 2: active slip systems | A grain inspector, slip bands matched to traces, the relative displacement ratio. | ⬜ |
| 0.4.3 | Research 3: slip bands and strain steps | Slip bands found automatically; several DIC strain steps in one experiment. | ⬜ |
| 0.4.4 | Research 4: dislocations and boundaries | GND density, misorientation to the grain mean, distance to boundaries, Σ boundary labels, more slip systems. | ⬜ |
| 0.4.5 | Elastic constants | Single-crystal elastic constants: moduli by direction, also per EBSD grain. | ⬜ |
| 0.4.6 | Fit and statistics | Fit any table with uncertainties, statistics and t-tests. | ⬜ |
| 0.4.7 | Simulation export | Grain maps written as crystal-plasticity simulation input. | ⬜ |
| 0.5.x | Lab campaigns | Test campaigns and specimens, confirmed test events, censored fatigue, Charpy and fracture toughness, split-Hopkinson bar signals. | ⬜ |
| 0.6.x | Material models and integrity | Material model cards fitted from tests and sent to Datum Mesh with their valid range; a failure-investigation workspace with evidence and hypotheses. | ⬜ |
| 0.7.x | Metallurgy | Welding, phase diagrams with the open thermodynamics library, CCT and TTT diagrams, data at temperature. | ⬜ |
| 0.8.x | Diffraction 4 and structures in 3D | Whole-pattern refinement; 3D representative volumes. | ⬜ |
| later | Pending | Display and export, processes by alloy type, grades and equivalent designations, hybrids, restricted and critical substances; signed updates for the whole Datum family (decided in the hub). | ⬜ |
| 1.0.0 | Stable | Checked data packs, every method with its benchmark, about 1,000 materials. | ⬜ |

---

## 4. Session log

### 2026-10-24: Session 1 (plan)
- The user started Datum Atlas as the third Datum app: Violet accent, `.datlas`/`.datdb`, `com.edgarmendonca.datumatlas`, this repo for releases, no Python, data from public sources with a reference for every value. Asked for CLAUDE.md, this file, `docs/PLAN-0.1.md` and the brief's questions before building.
- Read Datum Plan (read-only): the brief, FAMILY.md, CLAUDE.md, MEMORY.md, CHANGELOG.md, the reference code (styles, icon sprite, ribbon, backstage, print, selection/cells/fmt, update.rs, release and CI workflows, UI tests) and the draft logo.
- Read Datum Plot (read-only): CLAUDE.md, MEMORY.md, PLAN-0.1, `graph.tsx`, `format.tsx`, `print.tsx`, `py/datum/graph.py`. Finding: Plot's graphs are drawn by matplotlib in Python, so only its window-side patterns carry over (PLAN §3).
- Wrote CLAUDE.md, this file and [PLAN-0.1.md](PLAN-0.1.md) (16 questions). Copied the draft logo. No code yet. **Waiting for the answers.**
- Noticed in passing: Datum Plan's CHANGELOG.md has lost the `## x.y.z —` headings of 0.3.7 to 0.3.3 (only " 2026-10-24" remains), so their notes cannot be found by version.

---

### 2026-10-24/25: Session 2 (answers, 0.1.0)
- Answers recorded in [PLAN-0.1.md](PLAN-0.1.md) §10 (see decisions). Built 0.1.0:
  - Engine: model, units, db (embedded data + checks), geometry (ellipses, rounded hulls, clusters), chart, select (stages, reasons, ranking, line values), doc, templates; 12 tests.
  - Data: 100 materials (31 metals, 23 polymers, 8 elastomers, 15 ceramics and glasses, 7 composites, 6 foams, 10 natural), 13 properties each where known, 9 sources; all drafts.
  - Shell: commands, user database `My materials.datdb`, options, recovery, updater for this repo.
  - Window: chart view, Browse, Datasheet, Stages, Results, Add Material, Setup, Data, laid-out pages (Compare, Index, Report), ribbon with every planned command, File page, Print, Options, Help.
  - New violet logo and Windows icons; README with screenshots; CHANGELOG.
- Released 0.1.0 with `release.yml` (workflow_dispatch): CI and Release green; installer 2.2 MB.
- Checked: Playwright with the real engine (30 checks); the real app under Xvfb (Home, "Hot, stiff and light", hover with the failure reason, dragging the line: chart stage 24 → 57).
- Fixed while testing: a click on a bubble under the selection line was swallowed by the line; one convex envelope per family covered half the chart (now groups); ρ shown as "P" in uppercase mono headings; symbols with underscores (K_Ic).

### 2026-10-25: Session 3 (review of 0.1.0, plan for 0.1.1)
- The user reviewed 0.1.0 (3 screenshots).
  - Wants the **design goal drop-down** from their earlier attempt (16 goals in groups: minimum mass, cost, carbon; elastic design; damage tolerance; thermal).
  - Wants Home tiles **Material Library → Add a material → Sources → Roadmap**.
  - Print is fine.
  - Asked for an updated memory and a list of what can come in 0.1.1 and after, so they can choose.
- Diagnosis: 6 goals exist only as templates making new selections; the cost and carbon goals need per-volume axes (Cₘ·ρ, CO₂·ρ), which 0.1.0 lacks.
- Wrote [PLAN-0.1.1.md](PLAN-0.1.1.md): the proposal, a menu of ~40 items (A–G with IDs), size, 6 questions. No code changed. **Waiting for the answers.**

### 2026-10-25: Session 4 (answers, 0.1.1)
- Answers recorded in [PLAN-0.1.1.md](PLAN-0.1.1.md) §7 (see decisions). Built 0.1.1:
  - Engine: `goals.rs` (22 goals, `apply`), `Op::Goal`, derived properties, imperial units for the new units, bar charts (`bands`), index names with ½ ⅓ ⅔ ², templates from goals, checked-value rule; 16 tests.
  - Window: goal list (with groups) and Why card, two-row chart toolbar, Setup goal list, Home tiles, Sources page, units everywhere (axes, ticks, tables, datasheet, limits, Add Material), bar charts, Copy Picture, label nudging, Tell Me finds goals and materials, `?` help on the tools (`help.tsx`) and Help › What Is This Tool?.
  - Data: 16 datasheet sources; 51 values in 15 metals checked (✓); ranges widened where a datasheet fell outside (4340 elongation, A356 sy/ts/elongation, C26000 ρ and λ, C70600 σy, 5083 λ, 17-4PH ts).
- Checked: clippy, 16 engine tests, `check:ui`, 41 UI checks (all pass); the real app under Xvfb (Home tiles, “Light, stiff beam”: line E½/ρ, 12 of 100 pass, ranking by the index).
- Fixed while testing: the bar chart used the bubble chart's zoom window (now one window per kind and axes); the goal list crashed the UI tests until the bridge learnt `goal_list`; the toolbar wrapped at 1440 px (now two rows).
- Not done: metals still draft: 1020, 1080, 304, 316, 430, grey iron, 1100, AZ91, Inconel 625, CoCr F75, zinc AG40A, lead, tin, tungsten (no primary datasheet found, or the datasheet disagreed with our range in a way that needs a closer look). Help `?` for Datum Plan and Datum Plot is suggested as a task in their own repos.

### 2026-10-28: Session 5 (site.json)
- Added `docs/site.json` (hub FAMILY §10) from the user's draft, checked against the roadmap and CHANGELOG. Corrected: not every value cites a public source (our compilation and price estimates are our own), so it now says every value names its source; datasheets and results are printed, not exported; bar charts, cost per volume and Copy Picture added; versions written with three numbers (also in the roadmap here).
- New test `site_json_is_current`; CLAUDE.md and the release flow now include site.json. 17 engine tests pass.
- README, CHANGELOG 0.1.0 and the app named a spreadsheet product; reworded to "spreadsheet" at the user's request (FAMILY §13).

### 2026-10-28: Session 6 (wording, plan for 0.1.2)
- Reworded a spreadsheet product's name to "spreadsheet" in the README, CHANGELOG 0.1.0 and the app (Material Library tile, Browse copy toast, ? help, shortcuts, ribbon Import, Data page, roadmap features), and removed other product names from app text (Copy Picture and SVG tiles, the copy toast, the ribbon tooltip), per hub FAMILY §13.
- Wrote [PLAN-0.1.2.md](PLAN-0.1.2.md):
  - where we are;
  - proposal: 0.1.2 lines and results, 0.1.3 charts side by side, 0.2.0/0.2.1/0.2.2 indices;
  - size;
  - 7 questions.
- Diagnosis: several lines on one chart share its axes, so "stiff and strong" needs a second chart. Proposed goals that add it.
- No feature code changed. **Waiting for the answers.**

### 2026-10-28: Session 7 (site Overview)
- Added `about` and `steps` to `docs/site.json` (hub FAMILY §10: the Overview of /apps/atlas) from the user's draft, checked against the app. Corrected:
  - not every value cites a public source, so it now says every value "names its source";
  - leaving whole families out added to the ways of narrowing the field;
  - Compare is not built yet (0.3.0), so step 3 says "see the materials that pass, ranked";
  - results print but do not export, so it says print the chart, datasheets and results, or export the chart.
- README links to the family page. The test checks about (1–2 paragraphs) and steps (3).
- Noticed: hub FAMILY §11 now asks every app for a hardening standard (`hardening` tests, `deny.toml` with `cargo deny`, Windows/macOS CI, SECURITY.md, CONTRIBUTING.md). Atlas has none of it yet; to plan with 0.1.2.

### 2026-10-28: Session 8 (hardening in the plan)
- Added hardening (hub FAMILY §11) to [PLAN-0.1.2.md](PLAN-0.1.2.md):
  - what Atlas has and lacks;
  - the work (§3 item 8, done first);
  - its size (~1,200 lines in all);
  - Q8: in 0.1.2 or alone first.
- Found: a damaged `My materials.datdb` is read as empty with `.ok()`, and the next Add Material writes over it, so the user's materials are lost. The fix is the first hardening item.
- Found: every shell command uses `lock().unwrap()`, so one panic makes every later command fail.
- `site.json` roadmap: 0.1.2 lists the hardening.

### 2026-10-28: Session 9 (answer Q8)
- The user: hardening goes into 0.1.2 together with the new features (PLAN-0.1.2 §7). Questions 1–7 are still open.

### 2026-10-28: Session 10 (the big update)
- The user asked for one big update instead of small splits, because Atlas is behind the other apps (Plan 0.4.1, Plot 0.2.20).
- Wrote [PLAN-0.2.0.md](PLAN-0.2.0.md):
  - 28 items in 7 groups (sturdy, selection, indices and formulas, charts, compare and report, data, the app);
  - the order of work;
  - size: ~6–7k lines plus 150 materials, over several sessions;
  - 4 questions.
- Checked what can be copied from Datum Plan: `formula.rs`, `hardening.rs`, calamine and rust_xlsxwriter, `deny.toml`, SECURITY.md and CONTRIBUTING.md.
- PLAN-0.1.2 is marked as replaced. The roadmap is now 0.2.0 (big), 0.3.0 (eco and process), 1.0.0. `site.json` waits for the go.

### 2026-10-28: Session 11 (0.2.0 stage A: hardening)
- **Engine:**
  - `db::read_user`: a damaged file is an error, never empty; unusable values are dropped and listed.
  - `doc::write_atomic`: saves go through a temporary file and a rename.
  - `hardening.rs`: 8 tests.
  - `db::check` refuses any built-in source whose kind is not open, public or free (`OPEN_KINDS`), or that names a proprietary database or aggregator (`BARRED`).
  - Unknown goal ids are now an error (before: silently treated as Explore).
- **Shell:**
  - poisoned-lock recovery (`St::lock`);
  - a damaged `My materials.datdb` is renamed `My materials (damaged <date>).datdb` and the window shows a dialog;
  - a file that cannot be read locks your own materials against writing;
  - every file write is atomic.
  - Checked in the real app under Xvfb with a damaged file.
- **Repo:**
  - `deny.toml` (BSL-1.0 allowed for the clipboard crates), checked locally: advisories, bans, licences and sources ok;
  - CI jobs `deny` and `platforms` (Windows, macOS);
  - `SECURITY.md`, `CONTRIBUTING.md` (with the open-sources-only data rule).
- All checks pass (25 engine tests, UI tests).

### 2026-10-28: Session 11, continued (0.2.0 stage B: selection)
- **Engine:**
  - `Chart.sels` is a list of selections (`Line`, `Box`, new `Poly`); a material passes a chart when it passes all of them, so facing lines make a band. Old files' `select` moves into `sels` and is never written.
  - `Stages.rank_line`, `ranking` ("line" or "weighted") and `weights` (property, weight, higher better). Weighted scores scale each property so the best passing material scores 1 (a ratio for log properties, min–max for linear ones), then average by weight.
  - `Op::Select { sels }`, `Op::PassThrough` (line through a typed index value, via `select::y_for`), `geometry::in_polygon`.
  - Three two-constraint goals (25 in all): stiff and strong beam, stiff and strong panel, stiff and damage-tolerant tie. Each adds its second chart, marked `<id>/2`; a new goal removes the old second chart.
- **Window:**
  - every selection drawn, with its own handle and index label;
  - Shape tool (click corners; Enter or double-click closes; Esc cancels);
  - + Line, Pass through…, and selection chips (edit, remove, "rank by it", "ranks");
  - arrow keys and Delete on the focused chart;
  - a Ranking section in Stages (line or weighted);
  - ? help topics `sels` and `ranking`;
  - the second chart in the goal's Why card; printed captions for every line.
- 28 engine tests; 9 new UI checks, all passing.

### 2026-10-28: Session 11, continued (0.2.0 stage C: indices and formulas)
- **Engine:**
  - `formula.rs`: a parser on Datum Plan's pattern (+ − * / ^, brackets, sqrt ln log10 exp abs min max, properties in brackets by key, name or symbol), interval evaluation (a missing input, a division by a range holding zero or a root of a negative gives a gap), `show`.
  - `Project.formulas` (`Formula { name, expr, unit, log }`, key `f:<name>`); `Op::SetFormulas` checks names and syntax in order; `normalize` drops formulas that do not parse.
  - `Db::with_formulas` works them into every material (the shell and bridge do it before laying out charts and results); `Db::info` and `pname` give names and units of built-in and formula keys.
  - Limits, weights and index names work on formulas.
  - Index library: 22 more entries in the goal table (`library: true`, 47 in all), some with the formula properties they need (`formulas`), added on apply.
  - Waiting for data: `fatigue-light` (fatigue strength) and `conductor-light` (resistivity); the goal test lists them.
- **Window:**
  - `formula.tsx` (the formula window; also Chart › Expression Axis and Data › Formula Property);
  - the Index page (builder: function → constraint → objective; library with search; Plot on a new chart / Use the open chart);
  - formula properties in every property list (`chartProps`, `formulaProps`, `propOf`);
  - `selected` on options so a list shows a value whose option arrives late;
  - help topics `formula` and `index`.
- 30 engine tests and the new UI checks pass.

### 2026-10-28: Session 11, continued (0.2.0 stage D+E: charts, compare, report)
- **Engine:**
  - `export.rs` turns the results into a table (rank, index, × best, passes, the typical value of each property the selection uses, the reasons) and writes CSV (with a byte-order mark, quoted) or .xlsx (`rust_xlsxwriter` 0.101, as in Datum Plan).
  - `compare.rs`: up to 6 materials (`Project.compare`, `Op::Compare`); per property the highest and lowest, and the spread; radar positions 0–1 between the database's lowest and highest (log scale for log properties). `Out.compare`.
  - `Chart.best`, `style` (classic, publication, mono) and `moved` (label offsets).
  - Shell command `export_results(fmt)`.
- **Window:**
  - `compare.tsx` (table and `Radar`);
  - `report.tsx` (the selection report on screen and as a printed flowing document; parts in `ui.report`);
  - Best 5 labels with ranks, label placement around bubbles with leader lines and dragging (double-click resets);
  - styles;
  - charts side by side (1, 2 or 4, a stable page holding the open chart; hover highlights on all; fit and zoom act on the open chart);
  - "+ compare" in Results, Compare on the card beside the chart;
  - To a spreadsheet and CSV buttons; ribbon Compare, Radar and Report are live.
- 32 engine tests; UI checks for each of these pass.

### 2026-10-28: Session 11, continued (0.2.0 stage F, data)
- **252 materials** (+152): 105 metals, 53 polymers, 16 elastomers, 30 ceramics and glasses, 15 composites, 12 foams, 21 natural materials.
  - New metal classes: tool steels, precious and refractory metals.
  - New polymer classes: filled and bio-based.
  - Also thermoplastic elastomers, carbon, wood products, and other composites.
- **Sources (open rule):**
  - MIL-HDBK-5 for aerospace alloys, MIL-HDBK-17 for laminates, the Wood Handbook for woods, NIST for some ceramics, NPL tables for pure metals, USGS for pure-metal prices, a carbon-and-energy database for CO₂ and energy (removed in 0.3.22);
  - otherwise our labelled compilation of typical ranges. All draft.
- Fatigue strength and electrical resistivity added to the metals: the "Light part under cyclic load" and "Light electrical conductor" indices now have data (waiting list empty).
- Durability ratings for every material: fresh water, weak acids, weak alkalis, UV, and fire resistance (renamed from flammability, so Excellent means it does not burn). Our compilation; class defaults with per-material overrides.
- Expansion left out (a gap, value in the notes) where it is near zero or negative and cannot sit on a log axis: glass-ceramic, high-modulus CFRP, carbon-carbon, CF/PEEK.
- The data was appended by a one-off script (scratchpad), so the 0.1.1 datasheet checks stay.
- Fixed: after saving your own material the datasheet opened only if the database reloaded within 150 ms; it now waits for the reload.
- The speed test builds exactly 1,000 materials (~200 ms release).

### 2026-10-28: Session 11, continued (0.2.0 stage F, databases and import)
- **Engine:**
  - `sheet.rs`:
    - reads CSV (the separator is guessed; quotes) and the first sheet of a workbook (calamine 0.37, as in Plan);
    - guesses each column from its heading (key, name or symbol; an imperial unit in brackets is converted);
    - reads one value or a range per cell, with blanks as gaps;
    - `to_database` (needs a name column and a source; cleaned like a `.datdb`);
    - `of_database` writes a database out so it reads back.
  - `Db::with_others`: other databases with prefixed ids and sources, and `Material.origin`.
  - Tests: import, round trip, other databases; damaged CSV and .xlsx never panic.
- **Shell:**
  - `databases`, `open_database`, `close_database` (the list is kept in Options `databases`, preserved when the window saves Options; an unreadable one is closed and reported at start);
  - `export_database` (.datdb, .xlsx, .csv);
  - `import_preview`, `import_materials` (fresh `u-` ids and sources).
- **Window:**
  - `importer.tsx`: the import window with a property per column and imperial choices, and the Databases section on the Data page;
  - the datasheet says which database a material comes from;
  - help topics `import` and `databases`.
- The bridge serves the same commands with fixtures `tests_ui/import.csv` and `team.datdb`.
- 35 engine tests and all UI checks pass; cargo deny ok.

### 2026-10-28: Session 11, continued (0.2.0 stage F: more values checked)
- 22 more values checked (73 in all) against producers' and suppliers' own datasheets and NIST:
  - 316 (Rolled Alloys); 430 (Combined Metals, ATI);
  - aluminium 1100 (NIST "Properties of Wrought Aluminum Alloys", Alloys International);
  - zinc die-casting alloy 3 (Xometry);
  - alloy 625 (ATI, voestalpine);
  - PC and PA66 density (Ensinger); PEEK density (Sterling Plastics).
  - The script asserts each datasheet figure lies in our range before marking it.
- Widened: 1100 λ to 231 (NIST), 1100 tensile to 89, 625 tensile to 827.
- Still draft (no primary source found by search): 1020, 1080, 304, grey iron, AZ91, CoCr F75 (only additive-manufacturing data found), lead, tin, tungsten; most polymers.
- Source titles made generic where they carried brand names ("Nickel alloy 718", "Steel 1.6582", "Zinc die-casting alloy 3"); the links stay as published.
- The checked-value test accepts datasheet, government and handbook sources with a link (≥ 70 values).

### 2026-10-28: Session 11, continued (0.2.0 stage G and release)
- Help › Roadmap and the in-app release list read `docs/site.json` (`features.ts` imports it), so the site and the app say the same.
- Ribbon and File stubs wired: Best 5 Labels, Style, Import, Save My Materials, Open Database.
- Getting Started and the Glossary cover bands, shapes, weighted ranking, the index library, formula properties, radar, databases and durability ratings.
- site.json: about, steps and highlights rewritten for 0.2.0 and checked against the app; roadmap now starts at 0.3.0 (Next).
- README features 0.2.0 and Coming next; CHANGELOG 0.2.0; versions 0.2.0.
- Checks: clippy, cargo test, check:ui, test:ui (72 checks), cargo deny, the real app under Xvfb.
- Released 0.2.0 through `release.yml`.

### 2026-10-29: Session 12 (0.2.1: publisher)
- `bundle.publisher` is now "Datum" (hub FAMILY §9, the whole family); `copyright` stays "© 2026 Edgar Mendonca". No other place in the repo writes the publisher name; this repo has no FAMILY.md copy.
- Version 0.2.1, CHANGELOG, `VERSION_NOW`; released through `release.yml`.

### 2026-10-30: Session 13 (plan for 0.3.0)
- `docs/PLAN-0.3.0.md`: eco and process as one big update (28 items in 7 groups), with six questions. Found while planning: CO₂ and energy exist for 188 of 252 materials; castability, machinability and weldability are defined but hold no values yet.

### 2026-11-01: Session 14 (0.3.0: eco and process)
- Answers to PLAN-0.3.0: "all good, go ahead"; defaults used (§7). Water use not added (no open per-material source).
- Stage A: 8 new eco properties; generator `gen3/eco.py` (scratchpad, not committed) fills them by class with overrides; primary energy and CO₂ for 60 of 64 gaps (Nuss & Eckelman 2014 for metals, that database, or our labelled estimate; all replaced in 0.3.22); beryllium, zirconium, leather and bone stay gaps. Sources: atlas-eco, atlas-eco-est, nuss-2014, ember-2024, desnz-2024, doe-bandwidth, mit-gutowski (link checked by search).
- Stages B and C: `eco.rs` audit and substitutes with tests (hand-worked phases, break-even, gaps, edits refused, damaged files mended) and hardening; Eco page; greener dialog; 5 eco indices.
- Stages D and E: `gen3/procs.py` and `gen3/ratings.py` (scratchpad) write the 55 processes and the cast/mach/weld ratings; `process.rs` with tests; Process selection and Processes pages. Drilling removed (a feature, not a way to make a part).
- Stage F: report sections 6 Eco audit and 7 Manufacture; eco audit to a spreadsheet (`export_results` with `what: "eco"`); Home tiles; Getting Started step 5; Glossary terms; ? cards (eco, ecoParts, ecoTransport, ecoUse, ecoOptions, greener, processes, process, cost, joinfinish).
- Checks: clippy, cargo test (42), check:ui, test:ui (86 checks), cargo deny, the real app under Xvfb. Released 0.3.0.

### 2026-11-02: Session 15 (comparison, public-repo cleanup, 0.3.1)
- Compared Atlas with commercial tools in chat only (not written to the repo). Gaps found, in order: data depth and trust; specific grades and equivalents; hybrid materials; restricted substances; process depth; curves and data at temperature; links to simulation and CAD; polish. Proposed 0.4.0 trust the data, 0.5.0 hybrids and compliance, 0.6.0 deeper processes and data, then 1.0.0.
- Cleanup: reworded CLAUDE.md (the rule now covers the whole repo), MEMORY, PLAN-0.1 and PLAN-0.1.1, and code comments (ribbon, styles, selection, fmt, cells, browse, shell clipboard). Trademark line in README and NOTICE. New UI check reads 65 views (pages, ribbon tabs, dialogs, every ? card, tooltips) for product names.
- No functional change. Version set to 0.3.1 and its CHANGELOG written; not published on its own: it ships with the next release, as asked.

### 2026-11-11: Session 16 (plan for 0.4.0)
- The user asked what is left and for an MCP server "as a default in all our apps". Read Datum Plan's `crates/cli` (`datum-cli` + `mcp`, 11 tools, tests drive an assistant session, release ships the exe) to copy.
- Wrote [PLAN-0.4.0.md](PLAN-0.4.0.md): CLI and MCP first, then family polish, trusted data, hybrids and compliance; six questions. 0.3.1 wording ships inside 0.4.0.
- The user asked for small steps without jumping the version: ten releases 0.3.1 to 0.3.10 (§2a), then 0.4.0. Code version set back to 0.3.0 until 0.3.1 is released (the site roadmap must start above the code version). The README family section was the user's own push: keep it in every app.

### 2026-11-11: Session 16, continued (0.3.1: command line)
- "Okay start": building the ten-step plan; defaults for the open questions (Datum Plan's rules; read-only database for the assistant in 0.3.2).
- `ops.rs` (14 operations with examples, each tested on a project) and `ops::apply` (goals need the database). `crates/cli` copied from Datum Plan's pattern; 3 tests (database, a whole project run with eco and process, a `.datdb` beside the data). Release builds, tests and ships `datum-atlas-cli-X.Y.Z.exe` with its checksum; the updater still picks only `-setup.exe`.
- cargo deny found RUSTSEC-2026-0436 (calamine 0.37: a malformed .xls/.xlsb could panic or exhaust memory): calamine 0.38, tests and import checks pass.
- README Command line section, SECURITY, CHANGELOG 0.3.1 (with the wording), site roadmap from 0.3.2. Released 0.3.1.

### 2026-11-11: Session 16, continued (0.3.2: assistant connection)
- `datum-atlas-cli mcp` on Datum Plan's pattern: 18 tools, Datum Plan's rules (only named operations; saves only on save_project, only .datlas/.xlsx/.csv; panics caught), read-only database (the default for the open question), `--db` for your own. Session test (19 messages: tools/list, errors, a goal, a bad edit, results, eco, process, substitutes, undo, save, a refused .exe, unknown tool and method, bad JSON) and a stdio smoke test.
- Window: Help › Use with an AI Assistant (settings and command to copy), `assistant` ? card; UI checks for both, and the product-name scan reads the new dialog (67 views).
- CHANGELOG, README, SECURITY, site.json, MEMORY; versions 0.3.2 (app, engine, cli). Released 0.3.2.

### 2026-11-11: Session 16, continued (0.3.3: the guide)
- Copied Datum Plan's guide pattern: Markdown source, screenshots from the built window with numbered markers (here with the real engine through the bridge, a bracket project with an eco audit and a cast part set up by named operations), Chromium PDF with cover, contents and page numbers, attached to the release; `update::guide` downloads this version's PDF (else the latest), checks SHA256SUMS.txt, saves to Downloads and opens it.
- Window: Help › Guide (first in Learn), Guide tile on Home, Tell Me "Guide (PDF)", `guide` ? card; UI checks for the dialog and the download; the product-name scan reads 69 views.
- Engine test `the_guide_and_public_text_hold_together`: every picture the guide names exists; the guide, README, CHANGELOG, site.json, MEMORY, SECURITY and CONTRIBUTING name no commercial product.
- Released 0.3.3.

### 2026-11-11: Session 16, continued (0.3.4: schematic microstructures)
- The user (after the comparison): pictures and microstructures matter; option B (bring them forward), start now. Advised against AI-made micrographs (a made-up picture of a real alloy looks like evidence); showed a demo of procedural schematics; built them.
- `micro.rs` with 25 kinds, seeded by id; each SVG under 250 kB (hatching limited to each grain); contact sheet checked by eye and the weak kinds redrawn (cermet, metal-matrix particles, sandstone, slate layers, plywood veneers).
- Datasheet figure (with ? card), report datasheets, CLI `microstructure`; engine test (every material, deterministic, labelled, at least 22 kinds, the right kind for key classes); UI check; guide section and screenshot.
- Data fix: 16 aluminium designations read "EN EN AW-…"; now "AW-…" under EN.
- Roadmap: 0.3.5 elements; display/export to 0.3.6 … substances to 0.3.12. Released 0.3.4.

### 2026-11-11: Session 16, continued (brainstorm: Atlas as a materials workbench)
- The user asked whether Python tools exist for microstructures (DefDAP, DAMASK). Found: DefDAP (Manchester, Apache 2.0) analyses EBSD and HR-DIC; DAMASK (MPIE, GPL/AGPL) simulates crystal plasticity and builds Voronoi grids; generators MicroStructPy (MIT), Neper, DREAM.3D (6.5 for synthetics).
- Answers in [PLAN-0.5.md](PLAN-0.5.md) §10 (modules plus corrosion, heat treatment, phase diagrams, fracture; Python allowed where it helps; schematics move to the Microstructure module, the datasheet shows real micrographs; 2D first; samples in the installer; mesh export parked) and the agreed roadmap 0.3.5–0.3.20. Waiting for the go.
- The user's new idea: Atlas becomes a materials workbench with modules; selection is one module; build analysis tools from scratch with open tools as references. Wrote [PLAN-0.5.md](PLAN-0.5.md): today's app as modules (Library, Select, Eco, Make), new modules (Microstructure image analysis, EBSD, DIC, Testing, Synthetic, Crystal), open data from Zenodo, licence approach (permissive code as reference with credit; copyleft only through papers), new crates, an order, nine questions. Nothing built yet.

### 2026-11-11: Session 16, continued (0.3.5: modules and the new logo)
- Logo: five ideas drawn and shown at every size; the user chose 1, the grain globe. Brand SVG, window logo (`ui/public/logo.svg`), all app icons.
- Modules: `modules.ts`; sidebar switcher (short label "Micro"), each module's pages and ribbon tabs; planned modules dimmed in the switcher (`Item.dim`) with soon cards; Home with module tiles; Microstructure › Structures with the schematics by class and the material in focus; datasheet Micrograph box and Typical structure link; the report drops the schematic.
- Tests: `goTo`/`tabTo` helpers; checks for the switcher, module pages and tabs, the micrograph box and the structures page; the product-name scan visits every module's pages. Guide: Modules and Microstructure chapters, screenshots retaken.
- Site and README describe the workbench; roadmap 0.3.6–0.3.20 from PLAN-0.5 §10; PLAN-0.4.0 marked superseded for the order.
- The family brief (in Datum Plan, read-only here) still says "material selection"; a draft for the user to paste is in the session reply.
- Released 0.3.5.

### 2026-11-11: Session 17 (0.3.6: Crystal, the elements)
- The user went to bed and asked for 0.3.6 to 0.3.9 in a row.
- PubChem's download is blocked by the network here, so `data/elements.json` is our own compilation of well-known values (generator kept outside the repo), cited to our compilation of the public-domain PubChem table and to IUPAC/CIAAW for masses, labelled draft. Superheavy elements carry only mass and category; everything else is a gap.
- `elements.rs`: `elements()`, `find` (symbol, name, number, aluminum/cesium/sulphur), `composition(text, by)` for formulas with brackets and hydrates, and wt/at % with one balance element; `check` (order, places, sources, positive values, melt < boil). Tests and a random-input test.
- UI: Crystal module (`modules.ts`, H1 out of PLANNED), `crystal.tsx`, help topics `elements` and `composition`, the crystal icon. UI tests: 118 cells, Cu card, Og gaps, colour by density, formula, wt → at %, a bad sum. Guide chapter and screenshot.
- Released 0.3.6.

### 2026-11-11: Session 17, continued (0.3.7: crystal calculators)
- `crystal.rs` from the textbook formulas: Cartesian basis from a, b, c, α, β, γ; reciprocal vectors; d = 1/|g|; angles; (hkil) and [UVTW]; structures sc, bcc, fcc, hcp, diamond, rock salt, CsCl, zinc blende, fluorite, any cell (one atom); density; |F|² with the scattering factor taken as Z; peaks grouped by d and |F|², intensity × multiplicity × LP; stereographic poles of the upper hemisphere. `Ask` has defaults so the assistant and the command line can give only what they need.
- Tests against textbook values (Fe lines 44.7/65.0/82.3° for Cu Kα1, Al and Si extinctions, Mg (0002), 54.74°, densities) and a random-input test (it found an overflow in the reflection search; fixed with i64 bounds and a NaN guard).
- UI: Crystal › Lattice (`CalcPage` in `crystal.tsx`; the sidebar label is short so it fits); help topics crystal, structure, miller, xrd, stereo; UI tests; guide chapter with two screenshots. The class names `form` and `row` are taken globally, so the page uses `cform` and `crow`.
- Released 0.3.7.

### 2026-11-11: Session 17, continued (0.3.8: tensile tests)
- `tensile.rs`: definitions as in the usual tensile standards, written from the formulas; the fixture `tests_ui/tensile.csv` and `example()` are made-up curves (elastic, a short plateau to 0.2 % plastic strain, Hollomon, then necking) and say so. A first test curve that was plastic from zero stress gave a wrong E; real materials have an elastic part, so the generator now does too.
- Project gains `tensile` (old files open with none); `Op::Tensile` validates sizes, kinds and the window; the ops catalogue has an example (the ops test applies it).
- `sheet.rs`: the CSV separator is tab or semicolon when at least half of the first 30 lines have one, else comma (a title line used to pick the wrong one).
- UI: Testing module (H2 out of PLANNED), Tensile page; help topics tensile, tfit, tresults; UI tests (import with heading lines, results equal the curve's values, the example, leaving one out, true curves); guide chapter.
- Released 0.3.8.

### 2026-11-11: Session 17, continued (0.3.9: hardness, fatigue, creep)
- `lab.rs` from the formulas: sample statistics with a Student t table to 30 degrees of freedom; Tabor σy ≈ H/3 for HV only; Basquin on log σa against log 2N; Larson–Miller P = T(C + log t)/1000 with log σ linear in P, C scanned from 5 to 60 for the best R² when 0. Scales are never converted (conversions depend on the material).
- `to_material`: E, sy (Rp0.2), ts, elong (A) from tensile specimens that are on, hv from HV sets, fat at 10⁷ only; values carry the dialog's own-source id so the Add Material dialog asks for nothing more than the density. `editMaterial` takes a prefilled source.
- UI: Testing › Hardness, Fatigue, Creep; help topics hardness, fatigue, creep, mkmat; superscript powers of ten; UI tests (statistics, Basquin from exact points, the example's creep fit, C found, a saved material). Guide chapter with three screenshots.
- Released 0.3.9 on 2026-11-12. The first two release runs (11 Nov) failed to start and CI sat queued overnight on GitHub's side; billing showed $0 billable and no limit reached (public repositories are free), and nothing was running in other repositories. A fresh run the next morning started normally.

### 2026-11-13: Session 18 (0.3.10: image analysis 1)
- The user asked to carry on through the roadmap to EBSD and DIC, one release at a time. Their university repositories were reviewed for ideas only: Atlas writes its own code from textbook methods, copying nothing (decision in §4).
- `image.rs`: the window decodes the picture (canvas) and sends grey bytes as base64; the engine thresholds, labels and measures. Random-input test found an absurd scale overflowing; the scale is now 0–100,000 µm/px. TIFF is not read (save as PNG); no CLI command for images yet (no image decoder in the engine).
- UI: Microstructure › Images; help topic images; UI tests (the example's particles, a hand threshold, pixels without a scale); guide chapter.
- Released 0.3.10.

### 2026-11-13: Session 18, continued (0.3.11: image analysis 2)
- Grain size: G = −6.6439 log₁₀ ℓ(mm) − 3.288 and G = 3.3219 log₁₀ N(per mm²) − 2.954; a 20 µm grid gives G = 8.0 exactly as it should. Grains touching the edge count half (Jeffries).
- The UI tests failed at first because every setting the example changes started its own analysis and the debug engine queued them; the page now waits 40 ms, runs only the latest and drops stale answers; tests wait for "working…" to go.
- The Arrhenius fit planned to ride along here was left for later to keep moving towards EBSD and DIC.
- Released 0.3.11.

### 2026-11-13: Session 18, continued (0.3.12: structure generator)
- Random seeds give the usual Poisson–Voronoi structure: equiaxed grains measure about 1.6–1.8 in aspect by moments and about 0.3 coefficient of variation in diameter even with no spread; tests use those limits. Grain counts come from the mean area π/4·d².
- The generator's grey picture measures back through image analysis (grain size within range), which also tests image analysis on a known map.
- Panel headings are upper-case by style, which turned µm into MM; the size note in a heading keeps its case.
- Released 0.3.12.

### 2026-11-13: Session 18, continued (0.3.13: orientations and texture)
- `orient.rs` keeps orientations as matrices g (sample → crystal) for colouring and as misorientation angles min over the symmetry rotations of one side (enough for the angle). Tests: random cubic mean 40.7°, max 62.8°, Σ3 = 60°.
- The orientation map text (`# Datum Atlas orientation map`, columns x y phi1 Phi phi2 phase grain) is our own simple format for the EBSD pages.
- Released 0.3.13.

### 2026-11-13: Session 18, continued (0.3.14: EBSD maps)
- File-format names .ang and .ctf appear only as files Atlas reads (FAMILY §13). Their layouts were written from the formats' public descriptions as they appear in the files themselves (headers and columns), not from any program's code.
- The open map is kept in the shell state, not in the project, because maps can be millions of points; the page asks the engine for pictures.
- Random-input test found a huge coordinate overflowing the grid size; the size is checked in floating point first.
- Released 0.3.14.

### 2026-11-13: Session 18, continued (0.3.15: EBSD grains)
- Misorientation axis from the antisymmetric part of the minimising matrix; Σ3 within Brandon's 15°/√3 on both angle and axis.
- Schmid: c = g·load (crystal axes); max |(c·n)(c·d)|. Hexagonal prismatic planes {10-10} with <11-20> directions written in Cartesian crystal axes (a1 along x).
- The example map's grain count is lower than its seeds because half the grains share the Goss texture and neighbours within 10° join; tests check sizes rather than counts.
- Released 0.3.15.

### 2026-11-13: Session 18, continued (0.3.16: pole figures)
- Density: for each grid direction v, Σ exp(−θ²/2σ²) over poles with θ the axial angle, divided by N σ² so a uniform distribution gives 1 (σ = 5°).
- Poles in sample axes are gᵀ·n; inverse pole figures reduce g·s to the standard triangle and scale it like the IPF key.
- Released 0.3.16.

### 2026-11-13: Session 18, continued (0.3.17: DIC strain maps)
- Strains are small-strain gradients by central differences (one-sided at edges and next to gaps). The equivalent strain uses εzz = −(εxx + εyy) (no volume change), which suits plastic strain.
- Fixture `tests_ui/field.csv` is made up (εxx 1 %, εyy −0.5 %).
- Released 0.3.17.

### 2026-11-13: Session 18, continued (0.3.18: strain by grain)
- Trace of a plane on the surface (normal Z): direction n_s × Z with n_s = gᵀ n; angle from X. A Cube grain's {111} traces are at 45° and 135°.
- The made-up field over the EBSD example integrates a per-grain strain (proportional to the Schmid factor, softened by three 3 × 3 averages) along x for u and along y for v; it keeps some row banding from the integration, which is fine for an example labelled made-up.
- The user asked to carry on to EBSD and high-resolution DIC overnight: 0.3.10 to 0.3.18 released in this session.
- Released 0.3.18.

### 2026-11-14: Session 18, continued (research brainstorm, PLAN-0.6)
- The user asked for a thorough brainstorm from the projects and course material they used at university. Three parallel reviews (feature inventories only; copyleft project read from its documentation and examples only, no code): EBSD/HR-DIC analysis, a materials-structure library, a crystal-plasticity kit, and the course notebooks.
- Result: [PLAN-0.6.md](PLAN-0.6.md), 29 ideas in five groups (EBSD/DIC to research grade, Crystal, Corrosion and heat treatment, data tools, a simulation bridge) with methods and papers, a suggested order (0.3.19, 0.3.20, then a 0.4.x research series) and questions. Waiting for the user's answers; the user is meanwhile trying 0.3.18 on Windows with their own data.

### 2026-11-15: Session 18, continued (Python decision and roadmap)
- Checked Datum Plot and Datum Sim (read-only clones): both bundle an embeddable CPython 3.13 runtime pack in the installer (Plot about 115 MB, Sim about 55 MB), unpack it on first start, and talk to Python workers in JSON lines (`src-tauri/src/runtime.rs`, `py.rs`, `py/worker.py`, release workflow step). The user chose the same for Atlas.
- Roadmap set in PLAN-0.6 §7: 0.3.19 Python engine and graphs, 0.3.20 research work saved in the project, 0.3.21 corrosion, 0.3.22 heat treatment and phase diagrams, then 0.4.0–0.4.7 research depth. Corrosion and heat treatment moved back two in features.ts and site.json.

### 2026-11-15: Session 18, continued (0.3.19: Python engine)
- Copied from Datum Plot: the release step that builds the runtime pack, `runtime.rs` (unpack on first start into local app data, `runtime/N`), `py.rs` (worker with timeouts and restart; one worker here, Plot runs two). `py/worker.py` follows Plot's protocol; `py/atlas/graph.py` is our own: a small spec (series, marks, lines, axes) drawn in the family style, SVG for the window with the plot box and limits so the window can show hover values, and export on a white page.
- The window keeps its own charts as the fallback when Python is missing. Live, interactive charts (selection charts, maps, sliders) stay in the window.
- Only numpy and matplotlib for now (smaller installer); scipy and a thermodynamics library come with phase diagrams (bump `py/runtime.txt`).
- matplotlib writes a fixed size into its SVG; the size is removed so the picture scales to its panel. UI tests wait for graphs by their text (the test bridge talks to Python one request at a time). CI installs Python 3.13 and runs the Python tests; the release runs them on the embedded runtime.
- Released 0.3.19.

### 2026-11-15: Session 18, continued (0.3.20: research work in the project)
- The project is now the truth for the micrograph, the EBSD map and the DIC field: the shell no longer holds them; it unpacks them from the project once (`research::Open`, keyed by the `Arc` of the packed data) so Undo, Redo, New and Open just work.
- Packed data is an `Arc<str>`: undo copies of the project share it, and comparing two projects compares a pointer first. The window gets `Project::lite` (no packed data), so a 20 MB map never goes to the window.
- Page settings are saved under one key per page (`maps`, `grains`, `pf`, `link`, `s`) a moment after the last change, only when they differ from what is kept (opening a project never makes it dirty). They are put back when other work is opened; an Undo of a setting alone does not move the page's controls (accepted).
- The user had no review items yet; the "fixes from the review" part of 0.3.20 waits for them.
- Released 0.3.20.

### 2026-11-16: Session 18, continued (0.3.21: Corrosion)
- Data rule kept: the session's network could not reach NIST, so a personal environment "Datum-Atlas (public data sources)" was created (the user approved) with srd.nist.gov, nvlpubs.nist.gov, www.wbdg.org, ntrs.nasa.gov and apps.dtic.mil.
- The NBS tables PDF is a scan without text: the ΔfG° values were read from page images (Tables 2, 29, 33, 36, 39, 41, 93), each cited with its page. Gaps: no ΔfG° for Cr²⁺/Cr³⁺ (no chromium diagram); no alkaline dissolved nickel species.
- Galvanic series: no public primary source could be read (the government building-criteria site blocks downloads, DTIC answers 403, the NASA memorandum's figure is attributed to a licensed standard). So the couple page takes the user's potentials; the series stays a gap.
- E–pH method: each species n M + o H₂O → species + (2o − h) H⁺ + (z + 2o − h) e⁻, ΔG per metal atom at each (E, pH), the lowest wins (the method of Persson et al. 2012, our own code).
- Corrosion page inputs are kept in the project's window settings; saves sent at once merge (a race the UI test caught).
- Released 0.3.21.

### 2026-11-16: Session 18, continued (0.3.22: data clean-up after the user's question)
- The user asked whether all data are legit and open. Audit of the 47 sources: clean ones (US government handbooks and data, NIST/NBS, UK OGL, CC BY papers, CIAAW); problems: a carbon-and-energy database (334 values; its owner now licenses use inside software), our own unreferenced drafts (atlas-typ 3,837 values, atlas-eco, atlas-proc), 15 datasheets from marketplaces, distributors, an ASTM summary, and an extruder whose own blog says its figures come from an aggregator.
- Done here: that database replaced as above; our eco estimates removed too (made by analogy with its values). The environment got journals.plos.org, www.gov.uk and assets.publishing.service.gov.uk (user approved).
- The 0.1.1 datasheet pass had only confirmed existing values, so removing those sources restored the earlier attribution (6 values went back to their earlier numbers).
- Energy gaps now: 148 of 254 materials (most non-metals). Next for them: compute cradle-to-gate figures from the US LCI database (public domain, reachable by git) with our own inventory solver.
- Not done: the big job of re-referencing atlas-typ drafts, and the values cited to MIL-HDBK-5J and others that were never read page by page in this project.
- Released 0.3.22.

### 2026-11-18: Session 18, continued (PLAN-0.7: X-ray diffraction brainstorm)
- A materials researcher asked whether an open XRD analysis tool (measured patterns, phase identification against the COD, later Rietveld) is feasible in Datum. The COD is public domain (CC0, credit the authors), so it meets the data rule.
- Wrote [PLAN-0.7.md](PLAN-0.7.md): ideas in six groups (measured patterns, calculated patterns from CIF, phase ID, quantitative, Rietveld, later extras), data and licences, where it lives (a Diffraction module in Atlas first), two roadmap orders, risks and eight questions. Waiting for the user's answers; nothing built.

### 2026-11-18: Session 18, continued (0.3.23: Diffraction 1)
- The user chose Order 1 of PLAN-0.7 (diffraction first); the other answers take the recommendations for now (module inside Atlas, text/.xrdml/.fxye first, Rietveld as 0.5.x); the COD pack question waits for 0.3.25.
- Environment: physics.nist.gov added (user approved) for the X-ray transition energies (source `nist-xraytrans`).
- Peak search first listed bumps on the tails of broad high-angle peaks; a prominence rule (standing out of the dips on both sides) fixed it. SNIP climbed under a peak at the end of the range; the pattern is now mirrored beyond its ends.
- A screenshot showed the Peaks graph drawing one pattern's curves with another's peak marks (curves computed once inside a Show); fixed and covered by a UI check.
- Released 0.3.23.

### 2026-11-19: Session 18, continued (0.3.24: Diffraction 2)
- The user confirmed the COD pack decisions (download on first use, inorganic first); no test patterns from the researcher yet.
- Scattering factors: the 1979 relativistic tables copy the licensed International Tables at low angles, so they were not used; the 1975 NBS tables (Hubbell et al.) are a scan with a poor text layer. The same values are in the Livermore photon data library (EPDL97), machine-readable in ENDF/B-VIII.0 photo-atomic from the NNDC (U.S. DOE); the IAEA copy sits behind a browser challenge. Hosts www-nds.iaea.org and www.nndc.bnl.gov added (user approved).
- `tools/xray_data.py` samples the form factor (log–log, as the library says) and f′, f″ (linear) into data/xray.json; iron's values equal the 1975 table.
- Slip: the new page was first written over ui/src/structures.tsx (the Microstructure page); restored from git at once, the new page is ui/src/phases.tsx, labelled Phases. The structure list was hidden: the page is a flex column and a scrolling box shrank to nothing; the Diffraction pages' sections no longer shrink.
- Released 0.3.24.

### 2026-11-19: Session 18, continued (0.3.25: Diffraction 3)
- COD access: host www.crystallography.net added (user approved). The full archive is 17–25 GB; the pack is built on GitHub by streaming the .tgz through a filter that keeps inorganic .cif files (no C–H compounds), so the archive is never stored. The first build ran past an hour on large cells; calculated patterns are now 5× faster (one scattering-factor lookup per element, Friedel pairs once) and the workflow has three stages, each with its own time limit: fetch and filter once (kept as an artifact), eight parts built side by side (`cod-pack … i/8`), joined by `cod-merge` and published. It runs when tools/cod-pack.txt changes (a manual start needs the workflow on the default branch).
- Test files: twelve common phases fetched by formula and space group; three first picks were wrong (an old anatase with a = 3.73 Å, a compressed zincite, a silicon with a = 5.381 Å) and were replaced by standard entries.
- Found while testing: calculated patterns merged only reflections of equal d *and* equal |F|², so quartz's (101) and (011) showed as two lines; every reflection at one d now forms one powder line. Fluorite's (111) and (220) are nearly equal in theory (checked by hand).
- The pack is its own release (tag cod-pack-DATE, not latest); the updater now ignores tags that are not vX.Y.Z.
- The pack (2025.02): 76,661 inorganic structures, 19.5 MB; about 1.4 % of the inorganic files are skipped as unreadable by the CIF reader and 0.4 % as cells over 20,000 Å³ (gaps to look at later). The release can be created only by a run started by hand (a push-started run's token is refused), so the pack workflow is started from the Actions tab or the API.
- Released 0.3.25.

---

- 2026-11-19: COD reference pack downloaded on first use (own release asset, checksum, cached; import from a file offline), inorganic entries only to start. No test patterns from the researcher yet: public reference data for validation.
- 2026-11-18: X-ray diffraction becomes a Datum Atlas module (PLAN-0.7), diffraction first (0.3.23–0.3.25), refinement as 0.5.x. Reference structures only from the COD (public domain); the licensed powder-diffraction database is never used.
- 2026-11-16: No licensed database in any form: the carbon-and-energy database removed with every value derived from it. Embodied figures only from open sources (CC BY papers, government data); gaps elsewhere. Marketplaces, distributors, pages restating standards and producers' sheets that say they copy an aggregator are not sources; the blocklist enforces it.
- 2026-11-16: Corrosion data only from primary public sources read directly (NBS tables via page images). Where none could be read (the galvanic series), the tool takes the user's own values instead of shipping unsourced numbers.
- 2026-11-15: Research data (micrograph, EBSD map, DIC field) lives in the project file, compressed, not beside it as linked files: one file to send or archive, and it opens the same on another computer. The window never receives the packed data.
- 2026-11-15: Python engine bundled in the installer exactly as Datum Plot and Datum Sim do it (embeddable CPython 3.13 + pinned wheels as a runtime pack, unpacked on first start into local app data, JSON-line workers driven by the Rust engine). Live charts stay in the window; matplotlib draws the analysis graphs and publication figures. See PLAN-0.6 §7.
- 2026-11-13: Outside projects (the user's university repositories and others) are used for ideas and to check results only. Atlas writes its own code from textbook methods and published papers, cited like values; no code or data files are copied, so no code credit is owed.

### 2026-12-13: Session 19 (plan for a clearer window)
- The user: Atlas has not been touched for a while; the other apps (Plan, Plot, Mesh, Flow) have had a lot of UI work (home page, icon colours, workflow of each part, ease of access); study them and plan how Atlas's window can be made clearer first.
- Read the family hub (FAMILY.md moved to Edgar-Mendonca/Datum; Plan's copy is now a link) and the four apps' code, MEMORY and CHANGELOG; ran the UI tests with screenshots of the current window.
- Found: Home leads with 11 module cards and puts starting below the fold; the module switch is hidden; eight modules show the Select module's ribbon commands (Design Goal on the Tensile page); pages have no order or state; 13 icons stand for several things, all in one hard-coded tint; no hints, status in words, ribbon collapse or aria labels.
- Wrote [PLAN-0.8.md](PLAN-0.8.md): five small UI releases (0.3.26 Home, 0.3.27 find your way, 0.3.28 icons, 0.3.29 guidance, 0.3.30 access), Heat treatment after them; seven questions. Nothing built yet.
- Built 0.3.26 (Home): sections as in Plan and Mesh; nine examples open their own page and press its example button (one place for each example); a start of the page that fits 1280×720; the File bar clamps to the window height as Plan 0.11.29. Found while testing: starting a selection from Home stayed on the page that was open before (now always Charts).
- Released 0.3.26 (second run: the Windows runner no longer has `unzip`; release.yml now unpacks the embedded Python with 7-Zip, PowerShell as fallback). New advisories fixed on the way: calamine 0.38 → 0.40 (damaged .xls/.xlsb/.ods), serde_json, url, cookie. The newer clippy wanted an allow on `xrd::solve6`. A fresh container needs the GTK/WebKit dev packages and `cargo install cargo-deny`.

### 2026-12-13: Session 20 (0.3.27 Find your way)

- Built 0.3.27: the sidebar keeps every module in sight by area (`side.tsx`); the open module's pages are numbered steps with a state from the project (`step()`: kept research work, tests, stages, the eco parts, the process material) and a tooltip saying what is missing; Next opens the next step that can be done; « folds to icons. Each module has its own Home tab; a page's ribbon commands press the page's own buttons (`ACTS`), so each command still lives in one place, and say what is missing when the page cannot run them yet. The old Data tab is Library's Home; Eco and Make lost Select's Report tab.
- Page buttons stay on their pages too (they are the empty page's first step); 0.3.29 Guidance decides which leave the page.
- The sidebar at 184 px fits Select's seven steps at 1280×720; rows are 23 px (modules) and 22 px (steps).
- Test fix: the galvanic test read a result still on its way when the engine was busy; it now waits for the final one.
- Released 0.3.27.

### 2026-12-13: Session 21 (0.3.28 Icons)

- The user asked what "graded" meant; a picture (Atlas's icons now, Plan's two-tone icons light and dark, buttons and steps without and with a graded look) settled it: a graded look, not gradients. Decision recorded.
- Built 0.3.28: Plan's two-tone symbols for every shared name (Plan's blue accents mapped to Violet; Plan keeps accents as `var(--ia,colour)` fallbacks, so `--ia` is only set on the File bar); Atlas's own symbols got `--ic-*` fills and `var(--ia,…)` accents; 26 new symbols so each of the 11 modules and 35 pages has its own icon. Two `style` attributes on one shape made the browser drop the second (lost outlines on box, poly, peak): merged.
- Released 0.3.28.

### 2026-12-13: Session 22 (0.3.29 Guidance)

- Built 0.3.29: hint cards per module (Mesh's pattern: × for now, Don't show again in localStorage, Help › Show Hints Again), a waiting page's amber card with Go to (the step that supplies it, `needs()`), the status line in words per module (`status()`), Getting Started per module with an Open button for each step (`DOES`, one line per page). The old method page of Getting Started is now a few lines under Select.
- Decided: page buttons stay on their pages as well as on the ribbon (an empty page's first step).
- UI tests and the guide pictures start with the hints closed (an init script) so the pages keep their layout; the 0.3.29 checks bring them back.
- Released 0.3.29.

### 2026-12-26: Session 23 (0.3.30 Access)

- Built 0.3.30, the last of PLAN-0.8: the ribbon collapses to its tabs (Ctrl+F1, a double-click on a tab, ⌃; a tab clicked shows it over the page; remembered), copied from Plan's ribbon; shortcuts in ribbon and tab tooltips; least-used groups (`G low`) fold first; aria names on every ribbon, tab and sidebar button, `aria-current` on the open page; F6/Shift+F6 between tabs, ribbon, sidebar and page; `:focus-visible` outlines.
- Measured every page at 1366×768 and 1280×720 first: nothing scrolled sideways and no name was cut (the Browse table and the structure drawings spill only inside their own scrolling or clipped boxes). The UI test now keeps it that way.
- Guide: A laptop screen and the keyboard, with `img/ribbonmin.png`.
- Released 0.3.30. PLAN-0.8 is done.
- CI went red after the release: Rust 1.101 (2026-12-22) added clippy lints (`unnecessary_lazy_evaluations` on `bool::then`, a char OR pattern as a range) in cif.rs, corrosion.rs, image.rs, xrd.rs. Fixed with `cargo clippy --fix`; the values are float maths, so computing them eagerly is safe. Keep the local toolchain current (`rustup update stable`) before the pre-push checks.

### 2026-12-27: Session 24 (plan for heat treatment)

- Fixed CI after Rust 1.101 (see Session 23).
- Wrote [PLAN-0.9.md](PLAN-0.9.md): heat treatment and phase diagrams as one module of four steps (Steel, Tempering, Welding, Phase diagrams), from published formulas and assessments, never a standard's text; proposed four releases 0.3.31–0.3.34 (steels, welding, phase diagrams 1 and 2) and a Rust solver for binary diagrams; six questions. Nothing built yet.
- Answers recorded (PLAN-0.9 §8). Started 0.3.31 (work in progress, not released): `heat.rs` (Andrews Ac1, Ac3 and Ms; Steven–Haynes Ms and Bs; Hollomon–Jaffe; DI, Jominy and tempered hardness drafted), `heat.tsx` (Steel and Tempering pages), the module in the sidebar, help cards, two icons; `Material.comp` with checks, compositions for 28 of the 39 ferrous materials from NBS Monograph 88, NIST and NASA reports (shown on the datasheet); source kind "paper".
- Not confirmed from a primary source (so not to be released as is): Grossmann's base DI and multiplying factors, Just's Jominy equation, the martensite-hardness formulas, Grange–Hribal–Porter's tables, the bar diameter from DI and H. The papers are paywalled or on hosts this network refuses. The 11 missing compositions need makers' or foundries' datasheets on hosts not allowed here. Waiting for the user's decision.
- The user sent a deep audit of 0.3.30 (score 51/100, 28 findings A01–A28, a long-term strategy). Spot-checked A01, A03, A07 and A09 against the code: all confirmed. Wrote [PLAN-0.10.md](PLAN-0.10.md): trust first (four releases of fixes: selection and eco, EBSD and DIC, testing and diffraction, project safety), then heat treatment's verified parts, then the 0.4.0 foundation (material, condition, specimen, many assets, project file v2); six questions. The audit names commercial products; none of that goes into the repository.
- A helper agent moved CI to Linux and Windows only (macOS failed).
- Answers to PLAN-0.10: 1–5 as recommended (EBSD–DIC first after the foundation); signed updates deferred to a family-wide change in the hub, for all apps at once (every Datum app checks only a SHA-256 today). Roadmap rewritten: 0.3.31–0.3.34 trust, 0.3.35 heat treatment, 0.4.0 foundation, 0.4.1–0.4.7 research, 0.5 lab, 0.6 models and integrity, 0.7 metallurgy, 0.8 refinement and 3D.

## 5. Known limits and next steps

**Next:** 0.3.31 Trust 1: selection and eco (PLAN-0.10).

**Not yet checked on a real Windows PC:** printing/Save as PDF in WebView2, PNG export fonts (SVG drawn as an image may fall back from IBM Plex), the user database path, the updater install.

**Known limits:**
- Built-in values are drafts with document-level references, except 73 values checked against datasheets (from search-quoted figures; a pass that opens each document is planned). Still drafts with no primary source found: 1020, 1080, 304, grey iron, AZ91, CoCr F75, lead, tin, tungsten, most polymers.
- Envelopes are convex per group, not concave.
- Copy Picture is not yet tried on a real Windows clipboard.
- Eco and process values are drafts by class (our compilation, labelled), not checked value by value; costs are indicative USD; water use is not in the data.
- The eco audit and process pages work in SI units only (kg, km, MJ, mm).
- Import reads the first sheet of a workbook only; the radar places log properties on a log scale, which can surprise.
- Windows SmartScreen warns on the first install (unsigned).

**Open risks:**
- Referencing every value well takes time; most values are still drafts with document-level references.
- Prices and CO₂ values change and vary by source; they carry a year and basis.
