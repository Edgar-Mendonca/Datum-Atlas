# Changelog

## 0.3.34 — 2026-12-28

The last of four releases that fix what could mislead (PLAN-0.10): project safety.

**Other databases**
- **Stable ids.** The materials of an opened database (.datdb) were numbered by the order the databases were opened, so closing or reordering them could point a project at different data. Now each database's materials get ids from the database itself, the same whatever the order.
- **Kept in the project.** A project that uses materials from another database (on Compare, in the eco audit or in process selection) keeps a copy of them, with their sources, each time it is saved. Opened later without that database, the copy is used; if the database has changed since, the database is used. Either way a note says so.
- Projects saved before this release, which named a database by its place in the list, are moved to the new ids when opened, with a note to check them.

**Opening a project**
- **A note of what was mended.** A project file that was damaged or edited by hand opened silently mended. Now a note lists what could not be read and was left out or set back: formulas, limits, chart axes, ranking weights, chart selections, eco and process values.
- **Size limits** on the research data kept in a project: grid sizes are checked before anything is made, the largest item unpacked is 512 MB (it was 2 GB), and stored arrays must have exactly the right length.
- The Heat treatment inputs are kept per project, and a save waiting when another project opens is dropped (the module itself stays planned until 0.3.35).

**Checked**
- Engine tests: a database's material keeps its id and data whichever order it is opened in; a project keeps only other-database materials, with their sources; reopened without the database the copy is used and said, changed since and the database is used and said; old `d1:` references move to the tag; a mended project lists formulas, limits and chart axes, a sound one lists nothing; research data with an impossible grid or bytes left over is refused.
- UI tests: a damaged project opens with the note of what was mended.

## 0.3.33 — 2026-12-28

The third of four releases that fix what could mislead (PLAN-0.10): testing and diffraction.

**Tensile tests**
- **Fracture is found, marked or not known.** It was taken as the last point carrying a tenth of the tensile strength, so a curve cut short, or one that unloads, was given a fracture. Now fracture is the point before a sudden drop in the curve; a curve that ends while still loaded, or whose strain runs back, has no fracture, and its elongation after fracture and work to fracture are left blank with a note.
- **Mark the fracture yourself** in the specimen list (*Fracture at (%)*); the result says *fracture marked*.
- A is named for what it is: the plastic strain at fracture from the curve, not a measurement of the broken gauge length.

**Fatigue and creep**
- **Run-outs count.** With run-outs, Basquin's law is fitted with them as lives longer than tested (a censored fit by maximum likelihood, life as the random variable), instead of dropping them; the page says so and gives the scatter.
- **Larson–Miller C** is searched for only when the tests span two temperatures or more (at one temperature any C fits as well, so 20 is used), and the page says when a wide range of C fits almost as well.

**Diffraction**
- A **CIF** that names a space group but lists no symmetry operations is refused: its atoms cannot be placed, and the pattern would be wrong. With neither, it is taken as P1 with a note.
- **Phase fractions**: when an accepted phase has no peak of its own, the others are marked *rel.*, fractions of the quantified phases only, not of the mixture.

**Checked**
- Engine tests: the example's fracture found; a curve cut short with no fracture, A or work; a marked fracture used; an unloading curve noted; a censored fit with run-outs near the true exponent, the plain fit without them; creep at one temperature keeps C = 20; a CIF naming Fm-3m without operations refused, P1 and an unnamed one read; a phase with no own peak makes the others relative.
- UI tests: the fracture box on each specimen, the examples' fractures found, a marked fracture used and said.

## 0.3.32 — 2026-12-28

The second of four releases that fix what could mislead (PLAN-0.10): EBSD and DIC.

**EBSD**
- **Rectangular grids.** A map whose steps differ along x and y now keeps both: point areas, grain sizes and boundary lengths use the true step in each direction (before, a 2 × 1 µm grid counted 4 µm² per point). The map's origin is kept too.
- **Unknown symmetry is not guessed.** A phase whose crystal symmetry is not given, or is neither cubic nor hexagonal, was treated as cubic. Now it is drawn grey and left out of grains, boundaries, local misorientation, Schmid factors and pole figures, and the page says why.
- **Σ3 twins** are found by the true distance in orientation space to 60° about <111> (any symmetric equivalent), within Brandon's limit, instead of separate limits on angle and axis.
- **KAM** with no neighbour under 5° shows *–*, not 0°.
- A data row with a cell that is not a number is skipped and counted, instead of shifting its columns; points on the same grid place are counted.

**DIC**
- The **grid spacing** is found from the points even when they jitter a little, points on the same place and points off the grid are reported, and a point counts as valid only with both u and v.
- Every strain map says that its strains are **small (infinitesimal) strains**, approximate above a few per cent or with large rotations, and that the equivalent strain takes the volume as constant.
- **By grain:** each grain's orientation is the mean of all its points (symmetry-aware), not one point; the table adds how much of the grain the field covers and its orientation spread; a slip plane lying flat on the surface gives no trace; stretching the field over the map is named a rough alignment, with the stretch along x and y.

**Checked**
- Engine tests: a 2 × 1 µm map's boundary length per area; a monoclinic phase drawn grey with no grains, KAM or pole figures; a row with text skipped without shifting the map; Σ3 deviation 0 for the twin and its symmetric equivalent, 3° for 63°, not Σ3 about <110>; KAM none with no close neighbours; a jittered DIC grid found with its step, a repeated point and a point without v; εxx 0.01 and εyy −0.005 recovered; the mean of symmetric equivalents is the orientation with no spread.
- UI tests: coverage and spread in the by-grain table, the rough-alignment note, the small-strain note.

## 0.3.31 — 2026-12-28

The first of four releases that fix what could mislead (from the deep audit, PLAN-0.10): selection and the eco audit.

**Selection**
- **A rank only with an index.** A material that passes but has no value for a weighted property is no longer given a rank number; it says *not ranked*. With no selection line and no weights nothing is ranked, and the results are listed by name.
- **One rule for ranges, for every stage.** *A range passes on its typical value* or *its whole range* now applies to chart selections too, not only to limits: with the whole range, every corner of a material's box of ranges must pass a line, a box or a shape, and the reason says it is *partly* below the line. The choice moved to the top of the Stages page.
- A limit on a property that does not exist fails, rather than passing silently.

**Eco audit**
- **A missing value is never counted as zero.** An option with a part that has no material, a material with no embodied energy or CO₂, or an unknown process shows its totals as **≥** a known part, with a note of what is missing.
- Such an option is **not compared** with the others: no break-even, and the break-even chart waits until every option is complete. A missing end-of-life credit is said on the net value.
- **Greener substitutes** follow the index's own direction (lower can be better) and compare CO₂ for the same job only for a minimum-mass index, recognised from the chart's axes rather than from the index's symbol.

**Quality of a value**
- Every value has a level: **typical** (a textbook range, an estimate, or calculated), **sourced** (a specific handbook, report, dataset, datasheet or paper, or your own data) or **verified** (checked against its source, ✓). The datasheet shows it and Library › Sources counts them.
- **Values used** on the Stages page: all, sourced and verified only, or verified only; the others count as missing.
- The README said 73 values were checked; the data holds 30 (the count fell in the 0.3.22 clean-up). Corrected, and a test now keeps the number true.

**Also**
- CI runs on Linux and Windows.
- The Heat treatment module is built but stays planned until 0.3.35, while its formulas are checked against their papers. 28 steels and stainless steels have their composition on the datasheet, from NBS Monograph 88 and NIST and NASA reports.

**Checked**
- Engine tests: ranks only with an index and without holes, nothing ranked without a ranking; fewer pass with the whole-range rule on a chart and the reason says *partly*; an unknown limit fails; an eco option with a gap counts it, is not compared and has no break-even; an unknown process is a gap; substitutes in a lower-is-better direction; the beam template's index is a minimum-mass index; levels add up and the README count matches the data; selection on verified values only.
- UI tests: the rules on the Stages page, fewer passing with verified values only, levels on the datasheet, counts on Sources.

## 0.3.30 — 2026-12-26

The last of five releases that make the window clearer: Atlas fits a laptop screen and works from the keyboard.

**Room on a laptop**
- **Collapse the ribbon** to its tabs with ⌃ at the right of the tabs, Ctrl+F1, or a double-click on a tab. A tab clicked then opens its ribbon over the page until you run a command or click elsewhere; ⌄ or Ctrl+F1 pins it again. Atlas remembers the choice.
- On a narrow window the **least-used groups fold first** (File, Find, Zoom, Theme and Help's links), then the others from the right.

**Shortcuts and names**
- Ribbon buttons with a shortcut name it in their tooltip (Save, Ctrl+S; Print, Ctrl+P; Find a Material, Ctrl+K), and each tab says what it holds.
- Every button of the ribbon, the tabs and the sidebar has a name for a screen reader; the sidebar marks the open page and the open module, and says which steps are done or waiting.

**Keyboard**
- **F6** moves between the tabs, the ribbon, the sidebar and the page; Shift+F6 goes back. The button in focus always has a violet outline.
- Help › Shortcuts (F1) lists Ctrl+F1, F6, Tab, Enter and Esc.

**Checked**
- UI tests: Ctrl+F1, a tab opening the ribbon over the page and a command closing it, ⌃ and a double-click, remembered between sessions; shortcuts in tooltips; a name for every button on all tabs; F6 and Shift+F6 in order; the focus outline; the fold order at 1100 px; every page at 1366×768 and 1280×720 with nothing scrolling sideways and no name cut.
- The guide has a new section, A laptop screen and the keyboard.

## 0.3.29 — 2026-12-13

The fourth of five releases that make the window clearer: Atlas now leads you through each module.

**Hints**
- **A hint card for each module**, above the page the first time you open it: what the module is for, what the page does, and its first step, with the page's own buttons (Open a Pattern, Example, Import Test Data…) and a link to Getting Started.
- **×** closes a hint for now; **Don't show again** closes it for good; Help › **Show Hints Again** brings them all back.

**Pages that wait**
- A page that needs an earlier step says so in an amber card, with a button to go there: Results and Report need a selection stage, Peaks and Phase ID a pattern, Grains and Pole figures a map, By grain a map and a field.

**Status line**
- The status bar names the open module and where it stands, in words: Select's design goal, stages and how many pass; Diffraction's patterns, structures and accepted phases; Testing's specimens and tests; Eco's options and parts; Make's material and how many processes can make it; the open micrograph, EBSD map or DIC field.

**Getting Started**
- Now one short walk-through per module, opening on the module you are in: each step with what it is for and a button that opens it. Select keeps the method in a few lines.

**Checked**
- UI tests: a waiting page's card and its Go to button, the status line in words, hints closed and brought back, × and Don't show again, Getting Started on the open module and its steps opening their pages.
- Page buttons stay on their pages as well as on the ribbon: on an empty page they are its first step.

## 0.3.28 — 2026-12-13

The third of five releases that make the window clearer: icons in the family's two-tone style, so they are quicker to tell apart.

**Icons**
- **Two-tone, as in the other Datum apps:** a dark outline, a soft fill that says what kind of thing it is (blue, green, orange, red, yellow, violet) and one spot of the Violet accent. Red, green and orange accents keep their meaning (delete, add, warn).
- **The fills follow the theme:** pale in the light theme, deep in the dark one. On the violet File page bar the icons are white.
- **One icon of its own for every module and page.** New ones: a target for Select, a hammer for Make, a test specimen for Testing, a microscope for Microstructure, a drop for Corrosion, a flame for Heat treatment, a beam on a crystal for Diffraction, a beam on a tilted sample for EBSD, a deformed grid for DIC; and for the pages a stress–strain curve, an indenter, an S–N wave, a creep curve, an E–pH diagram, a galvanic couple, a periodic table, a lattice plane, a pattern, a peak, a CIF file, phase matching, an orientation map, grain boundaries, a pole figure, a strain map and strain by grain.
- The Home tiles, the examples, the sidebar and the ribbon all use them.

**Checked**
- UI tests: every module and page has an icon of its own (46 in all), every icon in the window is drawn, the fills change with the theme.

## 0.3.27 — 2026-12-13

The second of five releases that make the window clearer: one always sees which module and which step one is in, and what comes next.

**Sidebar**
- **Every module, always in sight**, grouped by area as on the Home page: choosing materials, lab and test data, research. Heat treatment shows with the release that brings it. Click a module to open it.
- **The open module's pages as numbered steps**, in the usual order of work. A step that is done has a light green ground; a step that needs an earlier one is dimmed (Peaks waits for a pattern, Results for a selection stage). Point at a step to read what is still missing.
- **Next**, under the steps, names the next step that can be done now and opens it.
- **«** folds the sidebar to icons for more room; **»** brings the names back. The **?** explains the steps.
- At 1280×720 the open module's steps stay in sight; the sidebar scrolls to them when a module opens.

**Ribbon**
- **Each module has its own Home tab.** Lab and research modules show the open page's commands (open a file, the example, export, remove, make a material) and the module's pages; Library shows its materials and databases; Eco and Make their own commands. Select's commands stay with Select.
- A command the page cannot run yet says what is missing (for example "Open a pattern first").
- The Data tab is now Library's Home; the Report tab belongs to Select.

**Checked**
- UI tests: the modules in the sidebar by area, Select's seven steps in order, a step done and a step waiting with what it needs, Next naming and opening the next step, Diffraction's and Eco's own Home tabs without Select's commands, a ribbon command that cannot run yet, the ribbon's Example opening a pattern and marking its step done, folding the sidebar, every module's steps in sight at 1280×720, each module's Home tab fitting at 1280 and 1600 pixels.
- A galvanic-couple test now waits for the final answer instead of reading one that was still on its way.

## 0.3.26 — 2026-12-13

The first of five releases that make the window clearer: a Home page in sections, the way the other Datum apps now open.

**Home**
- **Start** with three actions at the top: New selection (a property chart of every material), Open a project, Import materials from a spreadsheet.
- **Modules** in three areas, each with one line on what it is for: choosing materials (Library, Select, Eco, Make), lab and test data (Testing, Microstructure, Corrosion) and research (Crystal, Diffraction, EBSD, DIC). Heat treatment shows as planned, with its version.
- **Templates**: the six design problems, with smaller pictures.
- **Examples**: made-up data for nine lab and research pages (tensile tests, hardness, fatigue and creep, a micrograph, oxidation kinetics, an X-ray pattern, a crystal structure, an EBSD map, a strain map, strain by grain), with chips to filter them; each opens its page with the example added.
- **Recent** projects as cards: name, folder and when they were saved.
- Starting a selection from Home now always lands on its chart, whatever page was open.

**File page**
- **Guide** has moved to the File page bar, beside the Roadmap.
- The bar fits any window height: its buttons, text and icons scale down on short screens instead of scrolling.

**Roadmap**
- Four more window releases follow: 0.3.27 find your way (modules always in the sidebar, pages as numbered steps, each module's own ribbon), 0.3.28 icons, 0.3.29 guidance, 0.3.30 access. Heat treatment and phase diagrams move to 0.3.31.

**Security**
- The spreadsheet reader is updated: a damaged .xls, .xlsb or .ods file now gives an error instead of stopping the app. Small fixes in the JSON, web-address and cookie libraries.

**Checked**
- UI tests: the sections and their order, the three start actions, every module once in its area, a module tile opening its first page, the example chips, all nine examples opening their pages with data, the empty Recent text, the File page bar and the whole start of Home at 1280×720, New selection landing on the chart.

## 0.3.25 — 2026-11-19

Diffraction can now say which phases are in your sample: phase identification against the Crystallography Open Database, with rough phase fractions.

**Phase ID**
- Your pattern's peaks (found with the Peaks page's settings) are compared with the strongest lines of every inorganic structure in the Crystallography Open Database (public domain); candidates are ranked by how many of their strong lines are found, how much of the pattern they explain and how close the lines sit.
- An element filter: must contain, may also contain, must not contain; and the position tolerance.
- Click a candidate to see its lines under your pattern; accept it, and the search looks for what explains the rest. Accepted phases are kept with the project.
- Rough weight fractions of the accepted phases by the reference intensity ratio, worked out from their structures.
- Example: a made-up pattern of corundum and quartz (60:40 by mass), from two COD structures.

**The reference pack**
- 76,661 inorganic structures in 19.5 MB, built from the COD archive by a workflow kept in the repository and published as its own release.
- Downloaded the first time Phase ID is opened, checked against its checksum and kept on the computer; works offline afterwards. On a computer without internet, import the file.
- It is not an app update: the updater now only counts app versions.

**Also**
- Calculated patterns are about five times faster on large cells.
- Calculated patterns: reflections that share a spacing but are not symmetry-equivalent (such as quartz's {101} and {011}) now fall in one powder line, as they do in a measurement.

**Checked**
- Engine tests: twelve real COD structures give the strongest lines where textbooks put them; a mixture is found as its two phases and its 60:40 fractions come back within a few per cent, also the whole way from the made-up pattern's fitted peaks; a damaged pack is refused; the element filter.
- The real pack searched with the example: corundum comes first among all 76,661 structures, quartz first once corundum is accepted, and the fractions come back as 61:39 (a search takes about 0.2 s).
- UI tests: download (test pack), the example, search, accept, fractions, the element filter, kept in the project.

## 0.3.24 — 2026-11-19

Diffraction gets crystal structures: open CIF files and see their accurate powder patterns, alone or over your measured patterns.

**Phases**
- Open crystal structures as CIF files, for instance from the Crystallography Open Database (public domain): cell, symmetry operations, atom sites with occupancy and thermal motion. Up to 24 stay in the project.
- The list shows each structure's space group, cell, atoms in the cell and Z, density, and its source (authors, journal, database number) to credit.
- The calculated pattern: positions from Bragg's law; heights from the structure factor with angle-dependent atomic scattering factors and the anomalous part for your anode, occupancy and Debye–Waller factors, multiplicity and Lorentz–polarisation (with a monochromator angle if you have one). Kα2 included; lines to CSV.
- Lay one or more calculated patterns over a measured one.
- Example (rock salt), written out from the crystal module's textbook cell.

**Data**
- Atomic form factors and anomalous scattering for 98 elements from the Livermore Evaluated Photon Data Library (the photo-atomic part of ENDF/B-VIII.0, U.S. public data), sampled by a script kept in the repository.

**Checked**
- Engine tests: the form factor of iron equals the published table; CIF reading (quotes, text fields, symmetry operations, displacements); rutile's strongest line (110) at 27.44° with its forbidden reflections absent; rock salt's (200) strongest with multiplicity 6 and (111) weak.
- UI tests: open a CIF and the example, the line list, the overlay on a measured pattern, the CSV.

## 0.3.23 — 2026-11-18

A new Diffraction module, the first of a series: measured X-ray diffraction patterns, their peaks, and crystallite size and strain.

**Patterns**
- Open measured patterns: two columns of 2θ and counts (.xy, .csv, .dat, .txt), .xrdml files (the anode is read) and GSAS .fxye files. Up to twelve stay in the project.
- Overlay or stack them, and scale each to 100 to compare shapes.

**Peaks, size and strain**
- Background taken off (SNIP), smoothing (Savitzky–Golay), Kα2 stripping (Rachinger), zero shift and range.
- Peaks found and fitted with a pseudo-Voigt profile: 2θ, d, height, area, FWHM and shape; Peaks to CSV.
- Crystallite size by the Scherrer equation with the instrument's broadening taken off, and size with microstrain from a Williamson–Hall plot.
- Kα1 and Kα2 wavelengths of Cu, Co, Mo, Cr, Fe and Ag anodes from NIST's X-ray transition energies; the crystal calculators use the same values.
- Example (made-up pattern): an invented FCC metal with known crystallite size and strain, to try the pages.

**Checked**
- Engine tests: each file format, smoothing that keeps a parabola, background removal (also at the ends of the range), Kα2 stripping, the example's peaks where they belong and its size and strain recovered.
- UI tests: open, overlay, three silicon lines found at their angles, Williamson–Hall, CSV, the settings kept in the project.

## 0.3.22 — 2026-11-16

A data clean-up: every embodied energy and CO₂ value now comes from an open source, and no value cites a marketplace or distributor any more.

**Embodied energy and CO₂**
- Metals: from the open-access synthesis of Nuss and Eckelman (PLOS ONE 2014, CC BY), each element's cradle-to-gate figures with their uncertainty range, combined by the alloy's nominal composition (primary metal content; shaping is counted as manufacture in the eco audit).
- Common plastics (PE, PP, PS, PVC, PET), glass, concrete, bricks, wood and paper: CO₂ from the UK government's greenhouse-gas conversion factors 2024 (Open Government Licence).
- The carbon and energy database used before is licensed for use inside software, so its values are gone, together with our own estimates that were based on it.
- Materials without an open source are gaps for now (most polymers, elastomers, foams, ceramics and composites); the eco audit lists them in its notes. When only CO₂ is known, the audit counts the CO₂ and notes the energy as a gap.
- Recycling figures follow the new primary values with the same shares.

**Datasheets**
- Values that cited a manufacturing marketplace, a distributor or a page restating a licensed standard went back to the sources they had before; those sources are no longer listed. The datasheets that remain are the producers' own.
- A built-in check now refuses those sites, the licensed carbon database and further aggregators as sources.

**Checked**
- Every energy and CO₂ value cites an open source (a test); every remaining check mark cites a producer's datasheet; the eco audit works with partial values.

## 0.3.21 — 2026-11-16

A new Corrosion module: E–pH (Pourbaix) diagrams worked out from referenced thermodynamic data, galvanic couples and corrosion kinetics.

**E–pH (Pourbaix) diagrams**
- Iron, copper, zinc, aluminium, nickel and magnesium at 25 °C, for a dissolved-metal level you choose: immunity, passivity and corrosion regions, the water lines, and potentials on the hydrogen or the calomel scale.
- Worked out by the engine from the standard Gibbs energies of formation in the NBS tables (1982), each value with its table and page. Save the diagram as a picture.

**Galvanic couple**
- Type two metals' corrosion potentials: the page says which corrodes, the potential difference and its spread, a plain risk word, and warns about a large cathode on a small anode.
- No galvanic series is built in yet: it waits for a public source.

**Kinetics**
- Mass change against time fitted to the linear, parabolic, logarithmic and power laws, best first, with a graph; the activation energy from rate constants at several temperatures; the corrosion rate from a coupon's mass loss; the corrosion allowance for a design life.
- Everything typed on the corrosion pages is saved with the project.

**Checked**
- Engine tests: the iron diagram's Fe/Fe²⁺ line where theory puts it; copper noble, zinc and aluminium amphoteric, magnesium passive only in strong alkali; the fits, Arrhenius and the rate formula.
- UI tests for the three pages.

## 0.3.20 — 2026-11-15

Research work is now saved with the project: open it again and the pages come back as you left them.

**Saved in the project**
- The micrograph on Microstructure › Images, with its scale, threshold, measurement and the other settings.
- The EBSD map, with what each EBSD page shows: the map colouring, the grain tolerance and smallest grain, the loading direction and slip systems, the pole-figure phase.
- The DIC displacement field, with the strain component, the profile line and the settings of Strain by grain.
- The data is compressed inside the .datlas file. **Remove from the project** on each page takes it out again (Undo brings it back).
- Opening another map or field, Undo and Redo, and New all update the pages.

**Checked**
- Engine tests: maps, fields and pictures come back exactly as saved; a damaged file gives a message, never a crash.
- UI tests: save a project, remove the map, open the project again: the map, the picture and the field return with their settings.

## 0.3.19 — 2026-11-15

Datum Atlas gets its own Python engine, as the other Datum apps have, and the analysis graphs are now drawn by it.

**Graphs**
- Tensile curves, S–N and Larson–Miller plots, X-ray patterns, particle size distributions, coating profiles, DIC line profiles and strain against Schmid factor are drawn by matplotlib, in the family style.
- Hover any of these graphs to read the nearest point's values.
- **Export for publication** under each graph: PNG at 300 dpi, SVG or PDF, on a white page.
- If the engine cannot start, each page shows its simple chart instead and says so; Help › Restart Engine starts it again.

**The Python engine**
- The installer carries Python 3.13 with numpy and matplotlib, set up the same way as Datum Plot and Datum Sim: the first start after installing prepares it once in your own app-data folder; no administrator rights, and any Python already on the computer is left alone.
- Help › Engine shows its versions.
- The installer is larger because of it (it now carries Python).

**Checked**
- Python tests for the graphs, export to PNG, SVG and PDF, bad values and the worker's messages; they also run on the embedded Python while the installer is built.

## 0.3.18 — 2026-11-13

DIC links to EBSD: strain by grain, its relation to the Schmid factor, and slip traces.

**DIC › By grain**
- Lays the open DIC field over the open EBSD map of the same area (or at a given offset and scale) and gives each grain's mean strain and spread, size and Schmid factor, most strained first.
- A plot of grain strain against Schmid factor, each grain in its IPF colour, with the correlation r.
- **Slip traces:** the lines each slip plane makes on the surface, drawn through every grain's centre; the plane with the highest Schmid factor in amber, so slip bands can be matched to their plane.
- Grain boundaries from the EBSD map drawn over the strain.
- **Example (made-up map and field)**: the EBSD example with a field in which each grain strains with its Schmid factor.

**Checked**
- On the made-up pair, grain strain follows the Schmid factor (r above 0.8); a Cube grain's {111} traces lie at 45° and 135° with a Schmid factor of 1/√6; a field placed off the map is reported as not covering it.

## 0.3.17 — 2026-11-13

A new module, DIC: strain maps from digital image correlation displacement fields.

**DIC › Strain maps**
- Opens a displacement field exported by DIC software: CSV, text or a spreadsheet with columns x, y, u and v in one length unit (headings are found; without them the first four columns are taken in that order). Lines of heading at the top are skipped.
- Works out every strain component by central differences (small strain): εxx, εyy, εxy, the principal strains ε1 and ε2, the maximum shear, the rotation and the von Mises equivalent strain; or shows the displacements.
- Draws the chosen component with its colour scale (blue–white–red for signed components, centred on zero), with grey where there is no displacement.
- A table of every component: mean, standard deviation, 5 % and 95 % values, lowest and highest.
- Click two points on the map for a profile along the line between them.
- **Example (made-up field)**: 2 % tension with two shear bands.

**Checked**
- A field with u = 0.02x + 0.004y and v = 0.006x − 0.01y gives εxx 2 %, εyy −1 %, εxy 0.5 %, rotation 0.001 and the right principal, shear and equivalent strains everywhere; a lost point stays blank; damaged tables never crash.

## 0.3.16 — 2026-11-13

EBSD gains pole figures and inverse pole figures.

**EBSD › Pole figures**
- For each phase, the pole figures of the three most used plane families ({100}, {110}, {111} for cubic; {0001}, {101̄0}, {112̄0} for hexagonal), on a stereographic projection seen down Z, shaded by density in multiples of a random distribution, with the strongest peak given.
- Show the poles as points to see single grains.
- Inverse pole figures of X, Y and Z: which crystal directions lie along each sample direction, in the standard triangle, in their IPF colours.

**Checked**
- A Cube texture puts {100} poles at the centre and on the X and Y edges with a strong peak, a random map stays weak, Cube sits at [001] in the inverse pole figure of the normal and a <111> fibre at [111]; the made-up Goss map shows its <001> along X and <110> along the normal.

## 0.3.15 — 2026-11-13

EBSD gains grains, boundaries, twins, local misorientation and Schmid factors.

**EBSD › Grains**
- Grains found from the orientations: neighbouring points of the same phase closer than the tolerance (10° unless you change it), with a smallest grain size.
- Boundaries by misorientation: high-angle (from 15°), low-angle (2–15°) and Σ3 twins (60° about <111>, within Brandon's limit), drawn over the pattern quality, with their shares by length and the boundary length per area.
- Grain sizes (mean equivalent diameter and spread, mean area), leaving out grains on the edge.
- **Local misorientation (KAM):** the mean misorientation of each point to its neighbours under 5°, a sign of stored strain.
- **Schmid factors** for a load along X, Y or Z: {111}<110> (FCC) or {110}<111> (BCC) for cubic phases, basal and prismatic <a> slip for hexagonal ones.

**Checked**
- Schmid factors of 1/√6 for FCC and BCC loaded along <001> and 0.272 for FCC along <111>; 0 for basal and 0.433 for prismatic slip pulling a hexagonal crystal along a1; a Σ3 twin is recognised and Cube/Goss is not; a test map with a twin gives exactly the twin share of its boundary length; a generated map gives back its grain size.

## 0.3.14 — 2026-11-13

A new module, EBSD: open orientation maps and see orientations, phases and pattern quality.

**EBSD › Maps**
- Opens the common EBSD text exports (.ang and .ctf) and the orientation maps the structure generator saves.
- Draws the map by orientation (the IPF colour of the normal, X or Y, with a colour key for each crystal type), by phase, by pattern quality (image quality or band contrast) or by confidence. Points that were not indexed stay black.
- The map's size, step, area, the share of points indexed, and its phases with their crystal type and share.
- Maps on a hexagonal grid are shown on a square grid of the same step, and the page says so.
- **Example (made-up map)**: a two-phase map from the structure generator, half the grains near Goss.
- Save the picture.

**Checked**
- A small .ang (Cube and Goss grains, one point not indexed) and a small .ctf (hexagonal, one point with an error code) read with the right grid, step, phases and colours; the generator's own map reads back with the same colours; damaged files never crash.

## 0.3.13 — 2026-11-13

Generated structures gain crystal orientations and texture, with maps coloured by orientation.

**Microstructure › Generator: orientations**
- Each grain gets a crystal orientation, cubic or hexagonal: random, or near a texture for the share of grains you set, with a scatter. Textures: Cube, Goss, Brass, Copper, S and rotated Cube, the <111>, <100> and <110> fibres for cubic metals, and the basal texture for hexagonal ones.
- **Colour by orientation:** the inverse pole figure (IPF) colour of the normal, X or Y direction, with the colour key.
- Measured back: the share of grains within 15° of the texture, the share of low-angle boundaries (under 15°) and the mean misorientation across boundaries.
- **Save as orientation map:** x, y, Euler angles, phase and grain per pixel, as text, for the EBSD pages that come next.

**Checked**
- Against the textbook: Euler angles round-trip; the cubic (24) and hexagonal (12) symmetry rotations; Cube to Goss is 45°; a Σ3 twin is 60°; random cubic grain pairs average 40.7° and never pass 62.8°; Cube shows red, Goss green and a <111> fibre blue.

## 0.3.12 — 2026-11-13

A structure generator: synthetic 2D grain maps made to order, measured back, and ready for image analysis.

**Microstructure › Generator**
- Set the mean grain size, the size spread and the elongation, add a second phase (given to whole grains) and pores on the boundaries; the map redraws as you move the sliders.
- What the map really contains is measured back: grains, mean equivalent diameter and its spread, aspect ratio, second-phase and pore fractions.
- The same settings and seed always give the same map; New seed gives another.
- **Measure in image analysis** opens the map's grey picture there, calibrated, so you can try the grain size methods on a structure whose answer you know.
- Save the map as a picture, or as CSV (x, y, grain, phase).
- The grains are a power (Laguerre) tessellation of random seeds, the usual model of a random grain structure; the page says it is synthetic, not a measurement.

**Smaller things**
- Units in panel headings keep their case (µm no longer shows as MM).

## 0.3.11 — 2026-11-13

Image analysis gains grain size, graphite nodularity and coating thickness.

**Microstructure › Images: what to measure**
- **Grain size:** by the intercept method (test lines each way, the boundaries they cross counted) and by area (grains counted, those on the edge as halves), with the mean intercept, grains per mm², mean grain area and diameter, and the grain size number G from the standard relations. The test lines are drawn over the image.
- **Graphite nodularity:** each graphite particle at least as round as the limit you set (0.6 unless you change it) is a nodule; nodularity by area and by count, and nodules per mm².
- **Coating thickness:** the thickness of a layer in every column across the image, with its mean, spread, thinnest and thickest, and the profile along the image.
- A made-up example for each: grains, cast iron with nodules and flakes, and a coated sample.

**Smaller things**
- The page measures once when several settings change together, and says when it is working; answers that arrive late are dropped.

**Checked**
- A grid of 20 µm grains gives a mean intercept of 20 µm and G = 8.0; a 30-pixel layer at 2 µm per pixel gives 60 µm with no spread; nodules and flakes are told apart.

## 0.3.10 — 2026-11-13

Image analysis of your micrographs: calibrate, threshold, and measure a phase's area fraction and its particles.

**Microstructure › Images**
- Open a micrograph (PNG, JPEG, BMP or WebP). It is read in grey and stays on your computer.
- **Scale:** type µm per pixel, or click both ends of the scale bar and type its length. Leave out the microscope's data bar at the bottom.
- **Threshold:** darker or brighter phase; Otsu's method finds the threshold, or set it by hand and watch the overlay. Smoothing for noisy images, a smallest particle size to drop specks.
- **Results:** the area fraction of the phase (phase fraction or porosity), particle count and number per mm², equivalent circle diameter (mean, standard deviation, D10, D50, D90), mean area, circularity and aspect ratio, a size histogram and a table of every particle.
- Particles touching the edge are left out of the sizes but count in the area fraction.
- **Particles to CSV** saves every particle.
- **Example (made-up image)** loads an invented picture with a scale bar and a data bar to try the page.

**Checked**
- On a picture of discs of known size: the count, the diameter, the area fraction, the edge rule, the bright phase and the region give the right answers.

## 0.3.9 — 2026-11-11

Testing grows: hardness statistics, S–N curves with Basquin's law, creep rupture on a Larson–Miller plot, and a material of your own made from all the results.

**Testing › Hardness**
- Sets of readings on any common scale (HV, HB, HK, HRC, HRB, HR15N, Shore A and D) with their mean, standard deviation, coefficient of variation, 95 % interval of the mean, lowest and highest.
- For Vickers hardness of a metal, a rough yield strength by Tabor's relation (σy ≈ H/3), labelled as an estimate.

**Testing › Fatigue**
- Paste your tests (stress amplitude, cycles, run-outs). The S–N curve on log scales with Basquin's law σa = σf′ (2N)^b fitted to the broken specimens, R², and the fatigue strength at the cycles you choose. Run-outs are drawn but not fitted; a strength beyond the data is flagged.

**Testing › Creep**
- Paste your rupture tests (stress, temperature, hours). A Larson–Miller plot with a fitted line, the constant C given or found from the data, and the stress to rupture at any temperature and life, flagged when it lies outside the tests.

**Make a material of the results**
- One click turns every result in the project into a material of your own: modulus, proof stress, tensile strength and elongation from the tensile specimens, Vickers hardness, and the fatigue strength at 10⁷ cycles, each as the range over the specimens, with this project's tests as the source. It opens in the Add Material dialog to check and complete.

**Command line and assistant**
- `datum-atlas-cli lab FILE`; the Lab operation adds the data; the assistant connection gains `lab_results` (23 tools).

**Checked**
- Against their formulas: the statistics and t-interval of a small set, Tabor's estimate, Basquin's constants of an exact S–N line, and the Larson–Miller line and constant of exact creep data.

## 0.3.8 — 2026-11-11

A new module, Testing: import your tensile test data and get the curves and results of every specimen, with statistics.

**Testing › Tensile**
- **Import test data** from a test machine's export (CSV, text or a spreadsheet). Heading lines are skipped, semicolon files with decimal commas are read, and the columns of extension or strain and of load or stress are guessed from their headings; you check them and give the specimen's section and gauge length.
- **Results for each specimen**, after the usual test-standard definitions: Young's modulus E (a straight line fitted between two stresses you can change), 0.2 % proof stress Rp0.2, tensile strength Rm, uniform elongation Ag, elongation after fracture A, the work to fracture, and the strain-hardening exponent n and strength coefficient K. Slack at the start of the test is taken out.
- **Statistics:** mean, standard deviation, lowest and highest over the specimens that are on; untick a specimen to leave it out.
- **Curves:** engineering stress–strain for every specimen with Rp0.2, Rm and fracture marked, or true stress–strain up to Rm.
- A note says why a value could not be worked out, and warns that a modulus from crosshead extension comes out low.
- The specimens are saved in the project. Export the results to a spreadsheet or CSV.
- **Example (made-up data)** adds three invented steel-like specimens to try the page, named as made up.

**Command line and assistant**
- `datum-atlas-cli tensile FILE [--csv]`; the Tensile operation adds specimens; the assistant connection gains `tensile_results` (22 tools).

**Checked**
- On a curve made with known values (E = 200 GPa, K = 800 MPa, n = 0.2): the page gives them back, with Rp0.2, Rm and Ag where the curve puts them; slack at the start, kN and extension change nothing.

**Smaller things**
- CSV files whose first line is a title are read with the right separator.

## 0.3.7 — 2026-11-11

Crystal calculators: a crystal structure and everything that follows from it, from spacings and angles to the X-ray powder pattern and a stereographic projection.

**Crystal › Lattice**
- Start from an element's own structure (BCC iron, FCC aluminium, HCP magnesium, diamond silicon…), from a structure type (simple cubic, BCC, FCC, HCP, diamond, rock salt, caesium chloride, zinc blende, fluorite) with its lattice parameter and elements, or from any cell with all six lattice parameters.
- A drawing of the unit cell that you can turn, the crystal system, atoms per cell, cell volume and the theoretical density.
- **Planes and directions:** the spacing of any plane (hkl) and its Bragg angle, the angle between two planes and between two directions, and the four-index forms for hexagonal crystals. Negative indices show with a bar.
- **X-ray powder pattern:** the lines for Cu, Co, Mo, Cr, Fe or Ag Kα radiation, or any wavelength, with indices, multiplicity, spacing, 2θ and a rough intensity, as a chart and a table. Lines the structure cancels are left out. Positions are exact; intensities are approximate and the page says why.
- **Stereographic projection:** the plane normals seen down any plane's normal, up to indices 1, 2 or 3.
- An element's card has a button that opens it here.

**Command line and assistant**
- `datum-atlas-cli crystal Fe` (or `--ask` with any structure); the assistant connection gains a `crystal` tool (21 tools).

**Checked**
- Against textbook values: the spacing of (110) in iron (2.027 Å) and its first three lines with Cu Kα (44.7°, 65.0°, 82.3°), the missing lines of FCC, diamond and HCP, the 54.74° between (100) and (111), the densities of iron, tungsten, magnesium and rock salt.

## 0.3.6 — 2026-11-11

A new module, Crystal: the 118 elements on a clickable periodic table, and the composition of formulas and alloys.

**Crystal › Elements**
- A periodic table of the 118 elements. Click one, or find it by symbol, name or number, for its card: atomic mass, category, group and period, state, density, melting and boiling points, crystal structure, lattice parameters and electronegativity, with their sources.
- Colour the table by category, density, melting point, electronegativity or atomic mass, to see how a property runs across it.
- A value nobody knows reliably (most of the heaviest elements) is blank and hatched, never zero.
- **In the library** on the card lists the materials built on the element, each a click from its datasheet.
- The values are our own compilation from public-domain data, with standard atomic weights from IUPAC; they are drafts until checked one by one, like the other values.

**Composition**
- The molar mass of a chemical formula (Fe2O3, Al2(SO4)3, CuSO4·5H2O) and each element's atom and weight percent.
- Weight percent to atom percent and back for an alloy: write each element and its percent, and leave one without a number as the balance (Al Cu 4.4 Mg 1.5 Mn 0.6).

**Command line and assistant**
- `datum-atlas-cli element Fe` and `datum-atlas-cli composition [--wt|--at] TEXT`; the assistant connection gains `get_element` and `composition` (20 tools).

**Smaller things**
- The Home page's “More modules” tile lines up with the others.
- A new chapter in the guide.

## 0.3.5 — 2026-11-11

Datum Atlas becomes a materials workbench: modules that share one library, a module switcher, and a new logo.

**Modules**
- The work is grouped into modules: **Library** (browse, datasheets, data, sources), **Select** (setup, charts, stages, results, compare, index, report), **Eco** (the eco audit), **Make** (process selection and the processes) and **Microstructure** (typical structures).
- The button at the top of the sidebar shows the open module; click it to switch. Each module shows its own pages and its own ribbon tabs; File, View and Help are always there. One project file still holds everything, and older projects open unchanged.
- The modules on the way show dimmed in the switcher with their release: Crystal, Testing, image analysis, synthetic structures, EBSD, DIC, corrosion, and heat treatment with phase diagrams.
- The Home page has a tile for each module, then the design problems.

**Microstructure**
- The schematic microstructures move from the datasheet to the Microstructure module, as a page of typical structures for every class of material.
- The datasheet now has a **Micrograph** box for a real micrograph with its source, when an open-licence one exists (none yet, and it says so), and a **Typical structure** link to the module.

**Logo**
- A new logo: a globe whose surface is a map of grains, with one grain in amber, the material you pick. On the window, the installer, the guide and the site.



A picture of every material's structure: a schematic microstructure on every datasheet and in the report.

**Microstructures**
- Every material has a schematic microstructure, drawn by Datum Atlas from a recipe for its class: grains (with twins in copper, nickel and stainless steels), ferrite and pearlite in carbon steels, martensite in hardened steels, graphite flakes or nodules in cast irons, dendrites in castings, lamellar colonies in titanium alloys, precipitates in age-hardened alloys, sintered ceramics with pores, glass, fibres and plies in composites, cells in foams, wood, cork and bamboo, spherulites in semicrystalline polymers, and more.
- Each has a scale bar and is marked as a schematic: it shows the kind of structure, not a photograph of a real sample. The same material always gets the same picture.
- On the datasheet (with a ? card), on each candidate's datasheet in the selection report, and from the command line (`datum-atlas-cli microstructure ID`).

**Data**
- Sixteen aluminium alloys showed their EN designation twice ("EN EN AW-6061"); fixed.



The Datum Atlas Guide: every part of the app, step by step, with numbered pictures.

**Guide**
- A guide of about thirty pages in sixteen chapters: the window, the method, property charts, design goals and indices, selecting, results, datasheets and sources, compare, your own materials, the eco audit, greener substitutes, process selection, the report and export, the command line and AI assistants, and help and shortcuts.
- Help › Guide and a Guide tile on the Home page download it from this version's release, check it against the release's checksums, save it in your Downloads folder and open it. It is also on the releases page beside the installer.



Connect an AI assistant: it can search the materials, read datasheets, set up and read a selection, run the eco audit and process selection, and save the project.

**AI assistant**
- `datum-atlas-cli mcp` serves Datum Atlas to an AI assistant over the Model Context Protocol, with 18 tools: search and read materials, properties, goals, processes and templates; start or open a project, apply an edit or a design goal, undo, read the results and a chart; the eco audit, process selection and greener substitutes; save.
- The assistant changes a project only through the same named edits as the window, a failed edit changes nothing, and nothing is written unless it is asked to save (.datlas, .xlsx or .csv only). `--db` adds your own databases.
- Help › Use with an AI Assistant shows how to connect one, with the settings to copy, and a ? card explains it.



A command line: search the materials, read datasheets, run a selection, the eco audit and process selection, and change and export projects without the window.

**Command line**
- `datum-atlas-cli`, a small program beside the installer in every release. `search` and `material` read the database: every value with its unit, its source and whether it was checked. `props`, `goals`, `processes` and `templates` list what Atlas knows.
- `new`, `info`, `results`, `chart`, `eco`, `process` and `substitutes` start and read a project: the charts and stages, every material ranked with the reason each other one fails, the eco audit, the processes that can make the part and their cost.
- `apply` changes a project only through the named operations the window uses (`ops` lists them, each with an example); a failed operation changes nothing. `export` writes a project (.datlas), its results or its eco audit (.xlsx, .csv). Nothing is saved unless you ask.
- `--db` adds a database of your own beside the built-in data.

**Safety**
- The spreadsheet reader is updated: a damaged .xls or .xlsb file can no longer crash an import or use up memory.

**Wording**
- The plans, the project memory, the notes for contributors and the code comments describe Datum Atlas's own goals and features, without naming or comparing with other products.
- The README and NOTICE say that product and file-format names are trademarks of their owners, used only to describe file compatibility.
- A new automatic test reads every page, ribbon tab, dialog, tooltip and ? card of the window and fails if another product's name appears.

## 0.3.0 — 2026-11-01

Eco and process: an eco audit of a product's whole life, greener substitutes, and process selection with the cost per part against batch size.

**Eco data**
- Every material now has its end of life: the energy and CO₂ to make it from recycled material, the recycled share of today's supply, its heat of combustion and the CO₂ from burning it, and whether it can be downcycled, burnt for energy or biodegrade.
- Energy and CO₂ of primary production for 60 more materials, from open datasets or a labelled estimate. Four stay gaps because no open source gives a fair figure.
- Public factors for transport (sea, rail, road, air), vehicles, electricity in eleven countries and regions, and the energy of the main manufacturing processes, each with its source.

**Eco audit**
- Describe a product as parts (material, mass, number, process, chips machined away, recycled content, end of life), how it travels and how it is used, for how many years.
- Energy and CO₂ for each life phase (material, manufacture, transport, use, end of life) as ranges, with a bar chart, the largest phase named and what usually helps. A missing value is listed in the notes, never counted as zero.
- Up to four design options side by side; copy one to change one thing. A chart of CO₂ against years of use shows where a lighter but energy-hungrier design pays back.
- The audit goes into the selection report and to a spreadsheet.

**Greener substitutes**
- From a datasheet, the ribbon or a part of the audit: materials that pass the same stages, with an index nearly as good, and less CO₂ for the same job, with what you give up (price, strength, temperature).
- Five more low-carbon and low-energy indices in the library (52 in all).

**Processes**
- 55 processes: casting, moulding, forming, powder, composite and glass forming, machining, cutting, 3D printing, joining and finishing, each with the materials it suits, part mass, section, shapes, tolerance, roughness, economic batch and indicative costs.
- Castability, machinability and weldability for every metal and polymer.

**Process selection**
- Describe the part (material, mass, thinnest section, shape, tolerance, roughness, batch size): the processes that can make it come first, and every other one says why it cannot.
- Cost per part against batch size for each process (material with what is wasted, tooling shared over the batch, running cost), with the cheapest process for each batch size.
- Which processes suit each shortlisted material, ways to join it to another material, and finishes for what you need (corrosion, wear, decoration…).
- The chosen part and its processes go into the selection report.

**Help**
- Home tiles for the eco audit and process selection, Getting Started step 5, new Glossary terms, and a ? card for every new tool.

## 0.2.1 — 2026-10-29

The publisher name for the whole Datum family.

**Windows**
- Windows now lists the publisher as Datum.

## 0.2.0 — 2026-10-28

The big update: sturdier files, several selections and weighted ranking, a library of performance indices and your own formulas, compare and a selection report, about 250 materials, and your own databases with spreadsheet import.

**Sturdier**
- A damaged or unusual project, database or spreadsheet gives a clear message and never crashes the app. A damaged “My materials” file is kept aside under a new name, never emptied.
- Files are written safely: a save that is cut off leaves the old file whole.
- Over a thousand random and broken inputs are tried by the tests on every change, and the build checks the licences of everything the app is made from.

**Selection**
- Several selection lines on one chart, and bands: two facing lines with the materials between them.
- Draw a shape around the materials you want, besides lines and boxes.
- Goals that need two charts, such as stiff and strong, set up both.
- Set a line to pass through an index value you type, and nudge the active line with the arrow keys.
- Rank by weighted properties instead of one index: each property scaled from worst to best, with your weights.

**Indices and formulas**
- 25 design goals and a library of 47 performance indices, each with its function, constraint, objective and free variable. Plot any of them in one click.
- Build an index from properties and powers; the chart and the line follow.
- Formula axes and your own formula properties, such as σy/ρ: calculated for every material with its range, usable in charts, limits and tables. Gaps stay gaps.

**Charts**
- Up to four charts side by side, with the hovered material shown on all of them.
- The best materials labelled, and labels placed so they do not overlap, with leader lines; drag a label to move it.
- Chart styles: classic, publication and mono (greys, for black-and-white print).

**Compare and report**
- Compare up to six materials in a table, with the highest and lowest of each property marked, and in a radar chart.
- A selection report: requirements, design goal, stages, charts, shortlist, comparison and the candidates' datasheets with their sources, ready to print or save as PDF.
- Results to a spreadsheet (.xlsx) or CSV.

**Data**
- 252 materials (105 metals, 53 polymers, 16 elastomers, 30 ceramics and glasses, 15 composites, 12 foams, 21 natural materials), compiled from open and public sources only: government handbooks, open datasets, university notes, producers' datasheets and typical textbook ranges. The tests refuse any source that is not open or public.
- Durability ratings for every material: water, acids, alkalis, sunlight and fire resistance. Fatigue strength and electrical resistivity for the metals.
- 73 values now checked against published datasheets (✓). The other values remain drafts.

**Your own data**
- Import materials from a spreadsheet or CSV: the app guesses what each column holds, reads ranges and imperial units, and shows the rows before adding them.
- Open a colleague's database beside the built-in data; its materials are marked with its name and can be closed again.
- Save your own materials as a database to share, a spreadsheet or CSV.

**Help**
- Help › Roadmap shows what each coming release brings. New ? cards for selections, ranking, formulas, indices, compare, report, import and databases, and new terms in the Glossary.

## 0.1.1 — 2026-10-25

Design goals that set up the chart, the line and the limits in one pick; SI or imperial units; bar charts; a Sources page; ? help beside the tools; and the first values checked against published datasheets.

**Design goals**
- A Goal list above the chart with 22 goals, grouped: minimum mass (stiff or strong tie, beam and panel; column; stiff shaft), minimum cost and minimum carbon (tie, beam, panel), elastic design (spring, elastic hinge), damage tolerance (yield before fracture, leak before break, tough and light), and thermal (precision parts, insulation, heat sinks, thermal shock).
- A goal sets the axes, draws the selection line of the right slope through the best materials (the top fifth pass), adds the limits it needs, and ranks the results by its index. Its limits are marked “from the goal” in Stages; change or remove them freely. Your own limits are never touched. “Explore” removes the goal's line and limits.
- “Why E½/ρ?” explains each goal: the function, the constraint, the objective, the free variable, and how the index follows.
- Setup lists the goals too, and Tell Me (Ctrl+K) finds them.

**Values and units**
- Derived properties, calculated from each material's own values: price, CO₂ and energy per volume, specific stiffness and strength, thermal diffusivity and thermal shock resistance. They work as chart axes and in limits.
- SI or imperial units everywhere: chart axes, tables, datasheets and limits (Options, or the status bar). Values are stored in SI, so switching loses nothing.
- Index names are written as they are printed: E½/ρ, E⅓/ρ, σy⅔/ρ.

**Charts**
- Bar charts: one property for every material, a bar from its low to its high value, grouped by family and sorted.
- Copy the chart as a picture, ready to paste into a report.
- Family labels move apart when they would overlap; the index value sits where the line is clear.
- The chart toolbar is in two rows so it fits on smaller screens.

**Data and sources**
- Home: Material Library, Add a material, Sources and Roadmap tiles.
- A Sources page: every source, its kind and licence, and a click shows which materials and values cite it. Open and public sources only.
- 51 values in 15 metals are now checked against published datasheets from producers and suppliers (aluminium 2024, 5083, 6061, 7075 and A356; steels 1045 and 4340; 17-4PH; ductile iron; copper, brass and copper-nickel; titanium grades 2 and 5; nickel alloy 718). Each checked value cites its datasheet, with a link, and shows ✓ on the datasheet. Where a datasheet was outside our range the range was widened (4340 elongation, A356 strength and elongation, brass density and conductivity, copper-nickel yield strength, 5083 conductivity, 17-4PH tensile strength). The other values remain drafts.

**Help**
- A small ? beside the tools (goal, chart tools, slope, envelopes, bars, stages, limits, results, browse, datasheet, sources, units and more): a click says what the tool is for and how to use it. Help › What Is This Tool? lists them all.
- Tell Me also finds materials by name, UNS or EN number and opens their datasheet.

## 0.1.0 — 2026-10-25

The first Datum Atlas: about 100 referenced materials, property charts with family envelopes, and selection with limits and index lines.

**Materials**
- About 100 generic materials from every family: metals, polymers, elastomers, ceramics and glasses, composites, foams and natural materials.
- Each value is a range with its source. The datasheet numbers the references and lists them at the bottom.
- Built-in values are drafts: compiled from the named sources, not yet checked against each table or page.
- Browse: a family tree and a table you can sort, select and copy to a spreadsheet (Ctrl+C), with Sum, Average and Count.

**Your own materials**
- Add Material explains what is needed: a name, the family, density, at least one more property, low and high values in the unit shown, and where the values come from.
- Your materials are saved on this computer and appear in Browse, the datasheets, every chart and the selection. Edit or delete them, or copy a built-in material and change it.

**Property charts**
- Any two properties on log or linear axes. Each material is an ellipse spanning its ranges; each family has a smooth envelope (one per group where a family is spread out).
- Hover for the ranges, click for a short datasheet beside the chart, double-click for the full one.
- Wheel to zoom, drag to pan, Fit; guide lines of slope 1, 2 and 3; click a family in the legend to hide it.
- Export as SVG or PNG; print or save as PDF.

**Selection**
- Limits: minimum and maximum values and yes/no properties. Materials without the value fail with a reason, or can be kept and marked.
- Selection line: place it with the Line tool, drag it, type its slope; the materials above it pass. The chart shows the index and its value at the line, such as E^½/ρ = 0.00316.
- Selection box, and families or classes left out.
- Results: what passes, ranked by the index with “× best”, and why every other material fails. The stage panel beside the chart shows the counts and the best materials.

**Getting started**
- File › Home: design problems to start from (light stiff beam, strong tie, stiff panel, springs, hot and light, damage tolerant).
- Setup for the requirements; Getting Started explains the method; the Glossary explains every term.
- Every planned feature already has its place in the ribbon and the sidebar; Help › Roadmap says when it arrives.
