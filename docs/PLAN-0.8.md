# PLAN-0.8: a clearer window (the family's new look and workflow)

Written 2026-12-13, before any work. Feedback → diagnosis → proposal → size → questions (FAMILY §10). Nothing here is built until the questions are answered.

## 1. Feedback

The user (session 19): the other Datum apps (Plan, Plot, Mesh, Flow) have had a lot of UI work: how the home page is set up, how icons are coloured, how each part's workflow is made clear (where to go, where not to go), ease of access. Atlas should get the same before more features, so that it is easy to understand and to find one's way in.

## 2. Where Atlas is (0.3.25, 2026-11-19)

- **11 modules, 37 pages**: Library (4 pages), Select (7), Eco (1), Make (2), Microstructure (3), Crystal (2), Diffraction (4), Testing (4), EBSD (3), DIC (2), Corrosion (3). Heat treatment is the one planned module.
- The window still has the 0.2/0.3 family shell: File page, ribbon with tabs, a sidebar whose top button switches module, ? cards, Tell Me, themes, print, updater, guide PDF.
- The roadmap after this: 0.3.26 Heat treatment and phase diagrams, then the research-depth series (0.4.x), diffraction refinement (0.5.0).

## 3. What the family does now (studied 2026-12-13 in the four apps' code, MEMORY and CHANGELOG)

| Area | Where it comes from | What it is |
| --- | --- | --- |
| Home page in sections | Mesh 0.10.0/0.10.3, Plan 0.11.23, Flow 0.1.6 | Greeting; **one clear way to start** (Mesh: a large "Start a new study" button and four blank tiles, cut from more because "too many starting tiles confused people"); **New / Templates** with filter chips; **Examples** in folders with search; **Recent as cards** (name, picture, key facts, date), grouped by project in Plan; the updates card on the right. |
| Workflow steps | Mesh 0.9.1/0.10.3, Flow 0.1.2 | Mesh: a narrow bar of **numbered steps** (1 Geometry … 6 Results) above the tools; a done step has a light green ground, a step not needed is dimmed, and each step's tooltip says **what is still missing** ("Add a support"). Flow and Plan: a **Setup panel or page** in numbered steps with Back / Next / Finish, each step showing a live line (green done, amber "3 edges have no boundary yet"). |
| Status in words | Mesh 0.10.3, Flow 0.1.6 | Small badges above the view (Model: Ready / n to fix; Solve; Balance), each opening the page that explains it. Never one green "safe". |
| Ribbon follows the work | Mesh 0.7.1 | "The top is for the tools": the ribbon tabs follow the steps; contextual tabs under a small caption (Shape Tools). |
| Two-tone icons | Mesh 0.5.9, Plan 0.11.24–0.11.25 | A dark outline, **a pale fill that means something**, one accent stroke. Mesh's reason: "single-tint icons were hard to tell apart". Plan puts the fills in CSS variables (`--ic-b` blue, `--ic-g` green, `--ic-o` orange, `--ic-r` red, `--ic-y` yellow, `--ic-p` purple; darker values in the dark theme) and the accent in `--ia`, so icons follow the theme and turn white on the File page bar (0.11.29). Every sidebar view has its own icon; one icon per meaning (FAMILY §7). |
| Ribbon at any size | Plan 0.7.2/0.11.4, Plot 0.4.54, Mesh 0.10.20 | Groups fold into named buttons ("Modify ▾") so a name is never hidden; least-used groups fold first; Ctrl+F1 collapses the ribbon to its tabs; tooltips carry the shortcut. Mesh checks every tab at 1536×780, 1366×768 and 1280×720 in a test. |
| Hints and empty states | Mesh 0.10.11, Flow 0.1.6 | Hint cards with a first action, × for now or "Don't show again"; Help › Show Hints Again. Empty pages say what they are for and offer the first step. |
| Planned features | Mesh 0.10.0, Plot | Dimmed with their version, a switch hides them all. |
| Tutorial | Plan 0.5.13 | Help › Tutorial: one example document with a note on each view. |

No family app uses gradients in the window (only the logo tile). The File page bar is in the accent with white icons in every app.

## 4. What Atlas does today (checked in the built window, 1440×900, and in the code)

1. **Home leads with the 11 module cards** (long descriptions, uneven heights). "Start a selection", Open and Recent are below the fold; there is no Examples section and no single way to start. Guide and Open sit among the selection templates.
2. **The module switch is hidden**: a small button with ▾ at the top of the sidebar; the sidebar shows only the open module's pages, so the other ten modules are out of sight.
3. **The ribbon does not follow the module.** Eight modules reuse the Select module's Home tab: on the Tensile page the ribbon offers Design Goal, Property Chart, Add Limit and Selection Line. The page's own commands (Import test data, Example, Make a material, To a spreadsheet, CSV) are a row of buttons inside the page.
4. **Pages have no order or state.** Select (Setup → Charts → Stages → Results → Compare → Report), Diffraction (Patterns → Peaks → Phases → Phase ID) and others are steps of one piece of work, but nothing numbers them, marks what is done or says what is missing.
5. **Icons**: 134 symbols in one violet tint with hard-coded colours (they do not follow the dark theme), and **13 icons stand for more than one thing**: the scatter icon is Diffraction, DIC, Patterns, Fatigue and Strain maps; the curve is Testing, Tensile, Peaks and Kinetics; the warning triangle is Corrosion, E–pH and Creep; the grains icon is four things; the crystal three.
6. **No hints, no status in words, no tutorial**; ribbon folding exists, but no collapse (Ctrl+F1) and no shortcuts in tooltips; one `focus-visible` rule and no `aria-` labels.

What is already right and stays: the family colours (Violet), type, square controls, the ? card on every tool, Tell Me, print, the updater, the guide, the Phase ID page's "download the pack first" state.

## 5. Proposal: five small releases, then heat treatment

Each is one release with its UI tests and guide screenshots; nothing changes in the engine or the data.

| Release | What | How the user sees it |
| --- | --- | --- |
| **0.3.26 Home** | The Home page in sections as in Plan/Mesh: greeting; **Start** (three big actions: New selection, Open, Import data); **Modules** as a compact grid of icon + name + one line, grouped (Choose materials · Lab and test data · Research), planned ones dimmed; **Templates** (the design problems) with chips; **Examples** (one per module: a selection, a tensile set, a diffraction mixture, a micrograph…, from the made-up data we already ship); **Recent as cards** (module icon, name, date). File page bar fits any height, white icons. | Opening Atlas shows how to start in one glance, without scrolling. |
| **0.3.27 Find your way** | Modules always in sight: the sidebar shows the module list (icons, grouped by rules) with the open module's **pages as numbered steps** beneath it, each marked done, to do or not needed, its tooltip saying what is missing ("Choose a design goal", "Open a pattern"). **Each module gets its own Home ribbon tab** with its own commands (no selection commands on the Tensile page); a page's buttons move into the ribbon where they belong, a contextual tab where it is a tool of one page. | One always knows which module and step one is in, and what comes next. |
| **0.3.28 Icons** | Two-tone icons by Plan's scheme (`--ic-*` fills, `--ia` accent, light and dark values); one icon per meaning: every module and page drawn its own; the meaning of each fill colour written into MEMORY (for example blue: data and files; green: results and passes; orange: heat and processes; red: corrosion and failure; yellow: warnings and limits; violet: selection). | Modules and pages are told apart at a glance, in both themes. |
| **0.3.29 Guidance** | Hint cards (first action, × or Don't show again, Help › Show Hints Again); every empty page says what it is for and offers its first step; a status line per module in words (Select: goal · stages · n pass; Diffraction: pattern · peaks · phases); Getting Started rewritten as one short walk-through per module. | A new user is led through each module without the guide. |
| **0.3.30 Access** | Ribbon collapse (Ctrl+F1), shortcuts in tooltips, least-used groups fold first, `focus-visible` outlines and `aria-` labels on the sidebar and ribbon, keyboard paths (F6 between ribbon, sidebar and page), and a test that opens every page at 1366×768 and 1280×720 and fails if a name is cut or the page scrolls sideways. | Works on laptop screens and by keyboard. |

Then **0.3.31 Heat treatment and phase diagrams** (was 0.3.26), and the rest of the roadmap moves by five.

**Size:** about one session each; 0.3.27 is the largest (the sidebar and a ribbon tab per module touch every page).

## 6. Answers (2026-12-13)

The user: "UI first, go with your recommendations, start 0.3.26 Home". So:
1. The five UI releases first; Heat treatment moves to 0.3.31 and the rest of the roadmap keeps its numbers after it.
2. Modules always visible in the sidebar, numbered steps under the open one (0.3.27).
3. Home in the order Start, Modules, Templates, Examples, Recent.
4. Plan's theme-variable icon scheme with the colour meanings in §5 (0.3.28).
5. "Grading" is a graded look (strong and light buttons, steps that turn green when done), not colour gradients: confirmed by the user on 2026-12-13 after a picture comparing the two.
6. Hints and a walk-through per module (0.3.29); Plan's Help › Tutorial later if wanted.
7. Nothing more for now.

Built in 0.3.26: filter chips sit on Examples (by area), where there are enough items to filter; the seven design problems need none. Guide and Roadmap join the File page bar, as in Plan 0.11.23.

## 7. The questions as asked

1. **Order**: do the five UI releases first and move Heat treatment to 0.3.31? (Recommended: yes; new modules will then be built in the new shape.)
2. **Navigation**: modules always visible in the sidebar with numbered steps under the open one (recommended), or keep the module switch and add Mesh's separate steps bar?
3. **Home**: is "Start + Modules + Templates + Examples + Recent" the right order, or should Recent come right after Start (for daily use)?
4. **Icons**: Plan's theme-variable scheme (recommended, works in the dark theme), and the colour meanings above?
5. **"Grading"**: did you mean colour gradients, a graded look (stronger and lighter buttons, steps that turn green when done), or something else? No family app uses gradients in the window today.
6. **Tutorial**: hints and per-module walk-throughs (as Mesh and Flow), or also Plan's Help › Tutorial example with a note on each view?
7. **Anything you saw in the other apps** that you want in Atlas and is not listed here (a screenshot is enough)?
