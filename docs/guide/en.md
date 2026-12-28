# Datum Atlas Guide

## Welcome

Datum Atlas is a materials workbench: modules that share one library of referenced materials. Today they are **Library**, **Select**, **Eco**, **Make**, **Microstructure**, **Crystal**, **Testing**, **EBSD** and **DIC**; image analysis, EBSD, DIC, corrosion and heat treatment are on the way.

The Select module helps you choose a material and show why it is the right one. Every material is drawn on property charts as a bubble spanning its range of values; design goals and performance indices turn what the part must do into a line on the chart; limits, lines, boxes and shapes narrow the field; and the materials that pass are ranked, with the reason every other one fails. Then you compare the best, add up their energy and CO₂ through the product's life, find the processes that can make the part and what it costs, and print a report that documents the choice.

This guide takes you through Datum Atlas step by step. Each chapter stands on its own.

How to read this guide:

- Names in **bold** are buttons, tabs and boxes exactly as they appear in Datum Atlas.
- An arrow › is a path: **Select › Design Goal** means the **Select** tab, then the **Design Goal** button.
- Keys are shown like this: [[Ctrl+K]].
- The orange numbers on the pictures match the numbered lists under them.

> **Tip.** Almost every tool has a small **?** beside it. Click it for a card that says what the tool does and how to use it. **Help › What Is This Tool?** lists them all.

### About the data

Every value in Datum Atlas is compiled from open and public sources: government handbooks, open datasets, university notes, producers' own datasheets and typical textbook ranges. Each value names its source, and a ✓ marks values checked against a published datasheet; the others are drafts. A value that is not known is a gap, never a zero. The values describe generic materials: before you decide, check the supplier's data for the grade and condition you will use.

## Install, update and start

### Install

1. Download `DatumAtlas-x.y.z-setup.exe` from the Releases page: github.com/Edgar-Mendonca/Datum-Atlas/releases.
2. Run it. It installs for your own Windows account, so you do not need administrator rights.
3. The first time, Windows may show **Windows protected your PC**, because the installer is not code-signed yet. Click **More info**, then **Run anyway**.

### Updates

Datum Atlas checks for a new version when it starts. When one is ready, **File › Updates** shows it; click **Update now**. The download is checked against its checksum before it installs, and your projects and materials are not touched.

### The Home page

![The Home page (File › Home).](img/home.png)

1. **Start.** **New selection** opens a property chart of every material, ready for your design goal; **Open…** opens a project; **Import materials…** brings your own materials from a spreadsheet or CSV.
2. **Modules**, in three areas: choosing materials (Library, Select, Eco, Make), lab and test data (Testing, Microstructure, Corrosion) and research (Crystal, Diffraction, EBSD, DIC). A tile opens its module; a dashed one is planned, with its version (click it for the roadmap).
3. **Templates.** Each design problem starts a selection set up for a classic design: a light, stiff beam; a light, strong tie; a stiff panel; springs; a hot, stiff and light part; leak before break.
Below them, **Examples** (made-up data for each lab and research page, filtered by the chips) open their page with the example added, and **Recent** shows the projects you opened or saved last as cards.
4. **The File page** also has **New**, **Open**, **Import**, **Save**, **Save As**, **Export**, **Print**, the **Guide**, **Roadmap**, **Options** and **Updates**. The arrow at the top goes back to your project.

A project file that was damaged or edited by hand opens with what could be read; a note lists what was mended (a formula, a limit or a chart axis that could not be read, eco or process values out of range), so nothing changes without your knowing.

Projects are saved as `.datlas` files. Your own materials live in a database of their own (`.datdb`), so every project sees them.

## The window at a glance

![The Datum Atlas window with a light, stiff beam on Young's modulus against density.](img/window.png)

1. **File and the ribbon tabs.** Every module has its own **Home** tab; Select adds **Select**, **Chart** and **Report**; **View** and **Help** are always there. **Chart Tools › Format** appears while a chart is open.
2. **The ribbon.** The buttons of the chosen tab, in named groups.
3. **The sidebar.** Every module, by area; under the open one, its pages as numbered steps: here Select's Setup, Charts, Stages, Results, Compare, Index and Report.
4. **The chart bar.** The design goal, bubbles or bars, envelopes, the five best labelled, the chart style, the axes and the chart tools.
5. **The property chart.** Every material as a bubble; hover for its values, click to pick it, double-click for its datasheet.
6. **The stage panel.** How many materials pass, each stage with its count, and the best materials by the ranking.
7. **The status bar.** The number of materials, how many pass, the material picked, and **SI units** or **Imperial units** (click to switch).
8. **Tell Me** ([[Ctrl+K]]). Type what you want to do, a design goal or a material, and press [[Enter]].

The ribbon at a glance:

![The Select tab.](img/select-tab.png)

1. **Goal:** pick a design goal for the open chart.
2. **Stages:** add a limit, a selection line, a box, a shape, leave families out; add a second line; clear the selections; see all stages.
3. **Index:** the index builder and library, your own formula properties, the design problems.
4. **Results:** the ranked results, Compare, results to a spreadsheet, greener substitutes.

![The Chart tab.](img/chart-tab.png)

1. **Chart:** a new chart, open or delete one, a bar chart of one property.
2. **Axes:** log or linear scales, swap the axes, an expression axis (a formula), fit to the data.
3. **Tools:** what a drag on the chart does: pan, draw a line, a box or a shape.
4. **Show:** envelopes, labels, guide lines, the best five labelled.
5. **Share:** export the chart as a picture (SVG or PNG), copy it, print it.

![The Report tab.](img/report-tab.png)

1. **Compare** and the radar chart.
2. **Report:** the selection report, print, the results as a spreadsheet or CSV.
3. **Eco:** the eco audit, its charts and greener substitutes.
4. **Process:** process selection, the process records and the cost model.

### A laptop screen and the keyboard

![The ribbon collapsed to its tabs, giving the page more room.](img/ribbonmin.png)

1. **Collapse the ribbon** with **⌃** at the right of the tabs, [[Ctrl+F1]], or a double-click on a tab. The tabs stay; click one and its ribbon opens over the page until you run a command or click elsewhere. **⌄** or [[Ctrl+F1]] pins it again, and Atlas remembers your choice.
2. **The tabs** say in their tooltips what each holds; ribbon buttons with a shortcut name it, such as **Save** ([[Ctrl+S]]).

On a narrow window the ribbon first hides the labels of its least-used groups (File, Find, View's Zoom and Theme, Help's links), then the others from the right; hover a button for its name. **«** at the top of the sidebar keeps only its icons.

Everything works from the keyboard. [[F6]] moves between the tabs, the ribbon, the sidebar and the page ([[Shift+F6]] goes back); [[Tab]] moves to the next button and [[Enter]] or [[Space]] presses it; [[Esc]] closes a dialog, a menu or File. The button in focus has a violet outline, and every button has a name that a screen reader reads out. [[F1]] lists the shortcuts.

## Modules

![The sidebar: every module by area, and the open module's pages as numbered steps.](img/modules.png)

1. **Modules** by area, as on the Home page: choosing materials, lab and test data, research. Click one to open it at its first page. Heat treatment shows with the release that brings it.
2. **Steps:** the open module's pages, numbered in the usual order of work. A step with a light green ground is done; a dimmed one needs an earlier step first, such as a pattern before its peaks. Point at a step to read what is still missing.
3. **Next** opens the next step that can be done now.
4. **«** folds the sidebar to icons for more room; **»** brings the names back. The **?** explains the steps.

Every module and page has an icon of its own, in two tones: a dark outline, a soft fill that says what kind of thing it is, and one spot of violet. The fills turn deep in the dark theme.

Steps are a guide, not a lock: any page opens at any time. Each module has its own **Home** tab on the ribbon: the open page's commands (open a file, the example, export, remove), the module's pages, and Save, Print and Tell Me. Select keeps its **Select**, **Chart** and **Report** tabs; **File**, **View** and **Help** are always there. One project file holds the work of every module.

| Module | Pages | What it is for |
| --- | --- | --- |
| **Library** | Browse, Datasheet, Data, Sources | Every material with its referenced values; your own materials and databases; import and export |
| **Select** | Setup, Charts, Stages, Results, Compare, Index, Report | Choosing a material: charts, goals and indices, stages, ranking, compare, the report |
| **Eco** | Eco audit | Energy and CO₂ through a product's life; greener substitutes |
| **Make** | Process, Processes | Which processes can make the part, and the cost |
| **Microstructure** | Structures, Images | The typical structure of every class of material; image analysis of your micrographs |
| **Testing** | Tensile, Hardness, Fatigue, Creep | Your test data: tensile results with statistics, hardness statistics, S–N curves, creep rupture; the results become a material of your own |
| **DIC** | Strain maps, By grain | Strain maps from displacement fields; strain by EBSD grain with Schmid factors and slip traces |
| **EBSD** | Maps, Grains, Pole figures | Orientation maps from EBSD exports; grains, boundaries, twins, KAM, Schmid factors |
| **Crystal** | Elements, Lattice | The elements on a periodic table; compositions; crystal structures, spacings, angles, X-ray peaks and stereographic projections |

The dimmed modules in the list are on the way; click one to see what it will do and when.

### Hints, waiting steps and Getting Started

![A module's hint card, the status line in words, and Getting Started.](img/hints.png)

1. **The hint card.** The first time you open a module, a card above the page says what the module is for, what this page does, and its first step, with the page's own buttons (here Open a Pattern and Example). **×** closes it for now; **Don't show again** closes it for good. Help › **Show Hints Again** brings every hint back.
2. **The status line** names the open module and where it stands, in words: for Select the design goal, the stages and how many materials pass; for Diffraction the patterns, structures and phases accepted; for Testing the specimens and tests.

When a page needs an earlier step (Peaks needs a pattern, Results a selection stage), an amber card says what is missing, and **Go to** opens that step.

**Getting Started** (on the hint card, or Help › Getting Started) is a short walk-through of each module: every step with what it is for, and a button that opens it.

## The method in five steps

Datum Atlas follows the method engineers learn for choosing materials:

1. **Write down what the part must do.** Its *function* (carry a load in bending, hold pressure, conduct heat), its *constraints* (stiffness, strength, 150 °C, cost), its *objective* (minimise mass, cost or CO₂) and its *free variables* (what you may change: thickness, section, the material). **Setup** has a box for this.
2. **Look at the materials on a property chart.** Two properties on log axes. Each family has an envelope.
3. **Select.** Limits remove what cannot work; a selection line keeps the materials that do the job best.
4. **Rank and check.** Results lists what passes, ranked by the index, and why each other material fails. Open the datasheets of the best few and check their references.
5. **Check its life and how to make it.** The eco audit and process selection.

![Setup: the requirements, the design goal and the design problems.](img/setup.png)

## Property charts

A property chart puts every material on two properties: here Young's modulus against density. Each material is an ellipse spanning its range of both values, so a material whose stiffness varies with grade is a tall bubble. Each family (metals, polymers, elastomers, ceramics and glasses, composites, foams, natural materials) has a coloured envelope around its members. Log axes fit materials that differ a thousand times on one chart.

![The chart bar and tools.](img/chart-tools.png)

1. **Design goal.** Sets up the chart for a goal (next chapter).
2. **Why E½/ρ?** Explains the goal's index.
3. **Pan, Line, Box, Shape.** What a drag on the chart does.
4. **Selections.** The lines, boxes and shapes on this chart, as chips: click one to edit it, × to remove it.
5. **The legend.** Click a family to hide or show it on this chart.

Working on the chart:

- **Hover** a bubble for its values; **click** to pick it (its datasheet shows beside the chart); **double-click** for the full datasheet.
- **Wheel** to zoom around the mouse; drag to pan with **Pan**; **Fit** shows everything.
- **Y** and **X** choose the properties; **log** switches each scale. **Expression Axis** plots a formula, such as `[E]^0.5/[rho]`.
- **Bars** draws one property for every material as a bar from its low to its high value, grouped by family.
- **Guide lines** of slope 1, 2 and 3 show the directions of the classic indices.
- **+** beside the chart tabs adds a chart. The ▢, ▢▢ and ⊞ buttons in the chart bar show one, two or four charts at once, and the material under the mouse is lit on all of them.
- **Chart style:** classic colours, publication (finer lines) or monochrome (greys, for black-and-white print).

> **Tip.** **Labels** names every material; **Best 5** names only the five best by the ranking. Labels move apart so they do not overlap; drag one to place it, and a leader line follows.

## Design goals and performance indices

A **design goal** turns what the part must do into a line on a chart. Pick **Light, stiff beam** and Datum Atlas puts Young's modulus against density, draws a selection line of slope 2 through the best materials (the top fifth pass), adds the limits the goal needs (marked **from the goal**) and ranks the results by its index, E½/ρ.

![Why E½/ρ? The function, constraint, objective and free variable behind the index.](img/why.png)

The **index** follows from the design. A beam of fixed length and bending stiffness, made as light as possible, with its section free: its stiffness grows with E·I and I with the square of the area, so the mass falls as ρ/E½. The lightest beam has the highest E½/ρ: on log axes, a line of slope 2. A tie gives E/ρ (slope 1); a panel gives E⅓/ρ (slope 3).

There are 25 design goals, grouped: minimum mass, minimum cost, minimum carbon, elastic design, damage tolerance, thermal, and two constraints (stiff **and** strong, which set up two charts). **Explore** removes the goal's line and limits; your own limits are never touched.

![The Index page: the index builder and the library.](img/index.png)

The **Index** page has 52 indices. The **Index builder** narrows them in three steps: the **function** (tie, beam, panel, column, shaft, spring, pressure vessel…), the **constraint** and the **objective**. Each card gives the index and how it follows; **Plot on a new chart** keeps the open chart, **Use the open chart** applies it there.

### Your own formula properties

**Select › Formula Property** defines a property of your own from others, for example `[sy]^2/[E]` for a spring or `[E]*[alpha]` for thermal stress. It is worked out for every material, with its range (low with low, high with high), and works like any other property on charts, in limits and in the ranking. A material without one of the values gets a gap, never a zero.

## Selecting

A material passes when it passes **every stage**.

![The Stages page: limits, chart selections, ranking, and families.](img/stages.png)

### Limits

**Add a limit**, choose a property and type a minimum, a maximum or both, in the units shown. A yes/no property (recyclable, combustible…) is a tick; a rating (fresh water, weak acids, UV light, fire resistance, castability, machinability, weldability) takes the lowest rating that will do.

- **Materials without the value** fail, or pass marked **no data**.

Two choices at the top of the Stages page apply to every stage, limits and charts alike:
- **A range passes on** its typical (mean) value, or only if the **whole range** passes. On a chart, the whole range is the material's box of ranges: every corner must be on the right side of a line, or inside a box or shape. The reason then says it is *partly* below the line.
- **Values used:** all values, sourced and verified values only, or verified values only (see *Quality of a value*). Values below the chosen level count as missing.

Only materials with a value of the index are ranked. A material that passes but has no value for a weighted property says *not ranked*; with no selection line and no weights, nothing is ranked and the results are listed by name.

### Selections on a chart

- **A line** keeps the materials above it (or below). Type its **slope**, or let a goal set it; drag its round handle, nudge it with the arrow keys, or **Pass through…** a value of the index. [[Delete]] removes the active selection.
- **+ Line** adds a second line. Two lines of the same slope facing each other keep a **band**.
- **Box** keeps a window of values on both properties; **Shape** draws any outline: click the corners, then click the first corner, double-click or press [[Enter]] to close it.

### Families

Untick the families and classes that cannot be used: no polymers in a hot part, no wood where it gets wet.

### Ranking

The materials that pass are ranked **by the index of a selection line**, or **by weighted properties**: choose properties, whether higher or lower is better, and a weight for each; each property is scaled so the best material that passes scores 1.

## Results

![Results: every material ranked, with the reason each other one fails.](img/results.png)

1. **The materials that pass**, ranked, with their index value.
2. **× best**: each material's index divided by the best material's: 1 for the best, 0.5 for half as good.

Below them, every material that fails says why: *below the selection line on "Young's modulus vs Density"*, *price above 20 USD/kg*, *no data for max service temperature*. **+ compare** adds a material to Compare. **Select › To a Spreadsheet** saves the whole table (rank, index, × best, the values the selection uses, the reasons) as `.xlsx`; **Report › Results as CSV** as `.csv`.

## Browse, datasheets and sources

![Browse: the family tree and the materials table.](img/browse.png)

1. **The family tree.** Click a family or class to show only its materials.
2. **Search** by name, designation (UNS, EN, JIS, ASTM), family or use.
3. **The table.** Sort by any heading; choose the columns; select cells, rows or columns and copy them ([[Ctrl+C]]) into a spreadsheet. [[Enter]] opens the datasheet.

![A datasheet: the facts, every value with its source, and the references.](img/datasheet.png)

1. **Greener substitutes**, **Eco audit** (adds it to the audit) and **Copy as my material**.
2. **The facts:** designations, other names, typical uses, notes, how it fares in the selection, and its status (draft, or how many values were checked).
3. **The micrograph:** a real micrograph of the material with its source, when an open-licence one exists (none yet: the box says so). **Typical structure** opens the Microstructure module on the material.
4. **The values**, grouped (general, mechanical, thermal, electrical, durability, processing, eco, derived), each with its unit, the number of its reference and its level: *typical*, *sourced* or ✓ *verified*; *no data* is a gap.

The references at the bottom give each source: its title, publisher, year, licence and link. The **Sources** page lists every source, its kind and licence; click one to see which materials and values cite it.

![Sources: open and public sources only.](img/sources.png)

### Quality of a value

Every value has a level, shown on the datasheet and counted on Library › Sources:
- **Typical:** a textbook range, an estimate, or a value calculated from other values. Good for a first look and for teaching, not for a design.
- **Sourced:** from a specific handbook, government report, open dataset, datasheet or paper, or your own data.
- **Verified (✓):** checked against its source, value by value.

A level says where a value comes from, not that it suits your design: a sourced range is still a typical range for that grade, not a guaranteed minimum.

## Microstructure: typical structures

![The Microstructure module: a typical structure for every class.](img/structures.png)

The **Structures** page shows what each class of material is made of, as it would look under a microscope: grains (with twins in copper, nickel and stainless steels), ferrite and pearlite, martensite, graphite in cast irons, dendrites in castings, α + β colonies in titanium alloys, precipitates in age-hardened alloys, sintered ceramics, glass, fibres and plies, foam cells, wood, cork, spherulites in semicrystalline polymers, and more. Each has a scale bar and a caption.

These are **schematics** drawn by Datum Atlas from a recipe for each class, never photographs of real samples. Opened from a datasheet, the page starts with that material's own drawing. The command line draws one too: `datum-atlas-cli microstructure ID`.

Image analysis of your own micrographs, a structure generator, EBSD and DIC will join this module.

## Keeping research work in the project

The micrograph on Microstructure › Images, the EBSD map and the DIC displacement field are saved in the project file (.datlas), compressed, together with what each page was set to: the scale, the threshold and the measurement on Images; what the EBSD pages show, the grain tolerance, the loading direction and the pole-figure phase; the strain component and the profile line on DIC, and the settings of Strain by grain. Open the project again and the pages come back as you left them. **Remove from the project** on each page takes the work out (Undo brings it back), which also keeps the file small.

## Microstructure: image analysis

![Microstructure › Images: the made-up example with its particles measured.](img/images.png)

1. **Open an image:** a micrograph as PNG, JPEG, BMP or WebP (save a TIFF as PNG first). It is read in grey; a very large picture is shrunk to about 2.5 million pixels and the page says so. **Example (made-up image)** loads an invented picture to try the page.
2. **The image** with the measurement over it: violet is the phase measured, amber is phase not counted as particles (too small, or touching the edge), grey is left out.
3. **Scale:** type µm per pixel, or click **Set from the scale bar**, type the bar's length and click both of its ends on the image. Without a scale, sizes are in pixels.
4. **Ignore the bottom:** leave out the strip with the microscope's data bar.
5. **Threshold:** say whether the phase is darker (pores, graphite, dark particles) or brighter, and let Otsu's method choose the threshold or set it by hand; the histogram shows the grey levels with the phase in violet and the threshold in amber. Smooth a noisy image, and raise the smallest particle to drop specks.
6. **Results:** the area fraction of the phase (phase fraction or porosity), the number of particles and their number per mm², the equivalent circle diameter (mean, standard deviation, D10, D50, D90), mean area, circularity and aspect ratio.
7. **Size distribution:** a histogram of equivalent diameters and a table of the particles; **Particles to CSV** saves them all.

Particles touching the edge of the region are left out of the sizes, because their whole size is not seen; they still count in the area fraction.

![Grain size of the made-up grain image, with the test lines drawn over it.](img/grains.png)

1. **Measure:** besides phase fraction and particles, choose **Grain size** (the phase is the grain boundaries, usually darker), **Graphite nodularity** (the phase is the graphite) or **Coating thickness** (the phase is the coating, turned to run across the image). Each has a made-up example.
2. **Grain size** lays test lines across the image each way (drawn in amber) and counts the boundaries they cross: the mean lineal intercept is the line length over the count. It also counts the grains, those on the edge as halves, for the mean grain area.
3. **The results:** the mean intercept and grains per mm², with the grain size number G from the standard relations (G = −6.644 log₁₀ ℓ − 3.288 with ℓ in mm; G = 3.322 log₁₀ N − 2.954 with N per mm²).

**Nodularity** is the share of the graphite in round nodules (at least as round as the limit you set, 0.6 unless you change it), by area and by count. **Coating thickness** is the layer's length in every column of pixels, with its mean, spread, thinnest and thickest, and the profile along the image.

## Microstructure: the structure generator

![Microstructure › Generator: a synthetic grain map made to order and measured back.](img/generator.png)

1. **The map:** a synthetic 2D grain structure, one colour per grain; phase 2 is darker and pores are black. Untick **Draw boundaries** to see the grains alone.
2. **Settings:** the mean grain size, the size spread (0 even, 1 very mixed), the elongation (length over width), the second phase and the pores, and the map's size and step. The map redraws as you change them.
3. **Seed:** the same settings and seed always give the same map; **New seed** gives another.
4. **Measured back:** grains, mean equivalent diameter and its spread, aspect ratio, second-phase and pore fractions, from the map itself (grains on its edge left out).
5. **Measure in image analysis** opens the map's grey picture in Images, calibrated, with grain size chosen, so you can try the methods on a structure whose answer you know. **Save as picture**, or save the map as CSV (x, y, grain, phase).

The grains are a power (Laguerre) tessellation of random seeds, the usual model of a random grain structure. It is a synthetic map, not a measurement.

![A Goss-textured map coloured by orientation, with the IPF key.](img/texture.png)

1. **Colour by orientation:** each grain in the inverse pole figure (IPF) colour of the chosen sample direction: the crystal direction lying along it, red at [001], green at [101], blue at [111] for cubic crystals ([0001], [21̄1̄0], [101̄0] for hexagonal).
2. **The key:** the standard triangle with its colours.
3. **Orientations:** the crystal (cubic or hexagonal) and the texture: random, a rolling or annealing component (Cube, Goss, Brass, Copper, S, rotated Cube), a fibre (<111>, <100> or <110> along the normal) or basal for hexagonal metals, with the share of grains that have it and their scatter.
4. **Measured back:** the share of grains within 15° of the texture, the share of low-angle boundaries (under 15°) and the mean misorientation across boundaries (about 40.7° for random cubic grains).
5. **Save as orientation map:** x, y, Euler angles, phase and grain per pixel, as text; the EBSD pages will open it.

## EBSD: orientation maps

![EBSD › Maps: the made-up two-phase map coloured by orientation.](img/ebsd.png)

1. **Open a map:** a .ang or .ctf text export from an EBSD system, or an orientation map saved by the structure generator. **Example (made-up map)** opens a two-phase map from the generator.
2. **The map:** one coloured square per point; points that were not indexed are black.
3. **Show:** orientation (the IPF colour of the normal, X or Y: which crystal direction lies along it), phases, or pattern quality and confidence (image quality or band contrast, confidence index or band slope), which show where patterns were weak: boundaries, scratches, dirt.
4. **The key** for each crystal type in the map.
5. **The map:** the file type, the number of points, the area, and the share of points indexed.
6. **Phases:** each phase with its crystal type and its share of the map.

The steps along x and y may differ; areas and boundary lengths use both. A map on a hexagonal grid is put on a rectangular grid, alternate rows shifted by half a step. A phase whose crystal symmetry is not given, or is neither cubic nor hexagonal, is drawn grey and left out of grains, boundaries, KAM, Schmid factors and pole figures: no result rather than one with the wrong symmetry. Rows with a cell that is not a number are skipped and counted, and points that fall on the same grid place are counted too.

![EBSD › Grains: boundaries over pattern quality, with the grain statistics.](img/ebsdgrains.png)

1. **The map:** boundaries over the pattern quality (high-angle black, low-angle grey, Σ3 twins red), or the grains, the local misorientation (KAM) or the Schmid factor.
2. **Show:** which of these to draw.
3. **Grain tolerance:** neighbouring points of the same phase closer than this belong to one grain (10° is usual); grains smaller than the smallest size are left out.
4. **Load along** X, Y or Z for the Schmid factor, with FCC or BCC slip systems for cubic phases (hexagonal phases use basal and prismatic <a> slip).
5. **Results:** grains, their mean equivalent diameter, spread and area (grains on the edge left out), the shares of high-angle, low-angle and Σ3 twin boundaries by length, the boundary length per area, the mean KAM (– when no point has a neighbour under 5°) and the mean Schmid factor. A Σ3 twin is a boundary within 15°/√3 of 60° about <111>, measured as the smallest rotation to any symmetric equivalent of it.


![EBSD › Pole figures: the made-up map's half-Goss texture.](img/polefig.png)

1. **Phase:** the phase to plot.
2. **Pole figures:** where the normals of the {100}, {110} and {111} planes (cubic; {0001}, {101̄0} and {112̄0} for hexagonal) point in the sample, seen down Z with X to the right and Y up. The shading is the density in multiples of a random distribution (1 everywhere for no texture); the caption gives the strongest peak. **Show the poles as points** to see single grains.
3. **Inverse pole figures** of X, Y and Z: which crystal directions lie along each, in the standard triangle and their IPF colours.

## DIC: strain maps

![DIC › Strain maps: the made-up field's equivalent strain, with a profile across the shear bands.](img/dic.png)

1. **Open a displacement field** exported by your DIC software: a CSV, text or spreadsheet file with columns x, y, u and v in one length unit. Headings such as x, y, u, v or ux, uy are found; without headings the first four columns are taken in that order. **Example (made-up field)** opens 2 % tension with two shear bands.
2. **The map** of the chosen component, with grey where there is no displacement. Click two points for a profile along the line between them.
3. **Show:** εxx, εyy, εxy, the principal strains ε1 and ε2, the maximum shear, the von Mises equivalent strain, the rotation, or the displacements. Signed components use a blue–white–red scale centred on zero.
4. **The profile** of the component along the line.
5. **Statistics** of every component: mean, standard deviation, 5 % and 95 % values, lowest and highest.

Strains are small (infinitesimal) strains from the displacement gradients, by central differences on the grid: above a few per cent, or with large rotations, they are only approximate. The equivalent strain takes the volume as constant, εzz = −(εxx + εyy). A point counts as valid only with both u and v. The grid spacing is found from the points even when they jitter a little; points that land on the same place are counted.

![DIC › By grain: strain over the EBSD grains, with slip traces and the strain–Schmid plot.](img/bygrain.png)

1. **The strain over the grains:** the DIC field laid over the open EBSD map, with its grain boundaries in black and the slip traces: the lines each slip plane makes on the surface, through each grain's centre, the plane with the highest Schmid factor in amber.
2. **Show:** the strain component.
3. **Same area:** leave ticked when the field covers the same area as the map; otherwise give the offset and scale that put the field's coordinates on the map's (x_map = x_field × scale + offset). Below: the grain tolerance and the load direction with FCC or BCC slip systems.
4. **r:** how closely grain strain follows the Schmid factor across the grains.
5. **The plot** of grain strain against Schmid factor, each grain in its IPF colour.
6. **The table** of grains, most strained first: size, mean strain and spread, Schmid factor, the share of the grain covered by the field, and its orientation spread.

Each grain's orientation is the mean of all its points (each at its symmetric equivalent nearest the first), not one point. A plane lying flat on the surface has no trace. With **Same area** ticked the field is stretched over the map: a rough alignment, not a registration; the page says by how much.

Open the EBSD map on EBSD › Maps and the field on DIC › Strain maps first, or use **Example (made-up map and field)**: the EBSD example with a field in which each grain strains with its Schmid factor.

## Corrosion

**E–pH (Pourbaix) diagrams.** Choose a metal (iron, copper, zinc, aluminium, nickel or magnesium) and how much dissolved metal counts as corrosion (10⁻⁶ mol/L is usual). The diagram shows, at each potential and pH, the form of the metal with the lowest Gibbs energy: the metal itself (immunity, grey), a solid oxide or hydroxide (passivity, violet) or dissolved ions (corrosion, amber). Between the dashed lines water is stable. Tick SCE to read potentials against the saturated calomel electrode. The diagrams are worked out at 25 °C from the standard Gibbs energies of formation in the NBS tables (Wagman et al., 1982); chromium is not offered because the tables give no Gibbs energy for its dissolved ions. A diagram says what is stable, not how fast it forms.

**Galvanic couple.** Type the corrosion potential of two metals, measured in the same electrolyte against the same reference (a range or one value each), and the area of the more noble metal divided by the other's. The page says which metal corrodes, the potential difference with its possible spread, a plain risk word, and warns when a large cathode sits on a small anode. A built-in galvanic series will follow once it can be compiled from a public source.

**Kinetics.** Paste time and mass change; the linear, parabolic, logarithmic and power laws are fitted and listed best first, with a graph. Paste rate constants at several temperatures for the activation energy. From a coupon's mass loss, area, density and time comes the corrosion rate in mm per year, and with a design life and a safety factor the corrosion allowance. Everything typed on these pages is saved with the project.

## Graphs and the Python engine

Datum Atlas carries its own Python engine (Python with numpy and matplotlib), as the other Datum apps do. It draws the analysis graphs: tensile curves, S–N and Larson–Miller plots, X-ray patterns, size distributions, DIC profiles and strain against Schmid factor. The selection charts, maps and sliders stay in the window, where they respond at once.

- **Hover** a graph to read the nearest point's values.
- **Export for publication** under each graph: PNG at 300 dpi, SVG or PDF, on a white page.
- The first start after installing prepares the engine once ("Preparing the Python engine (first start only)…"); after that graphs appear straight away.
- **Help › Engine** shows the versions; **Help › Restart Engine** starts it again. If it cannot start, each page shows a simple chart instead and says so.

## Crystal: the elements

![Crystal › Elements: the periodic table, an element card and the composition box.](img/elements.png)

1. **Colour by:** colour the table by category, or by density, melting point, electronegativity or atomic mass to see how a property runs across it (pale is low, deep is high).
2. **The table:** click an element, or type its symbol, name or number in **Find** and press Enter.
3. **The element card:** atomic mass, category, group and period, state, density, melting and boiling points, crystal structure, lattice parameters and electronegativity, with their sources. A value nobody knows reliably, as for most of the heaviest elements, is left blank and the table hatches it; it is never shown as zero. **In the library** lists the materials built on the element.
4. **Composition:** the molar mass and each element's atom and weight percent of a formula (Fe2O3, Al2(SO4)3, CuSO4·5H2O), or the change between weight and atom percent for an alloy: write each element and its percent, and leave one without a number as the balance (Al Cu 4.4 Mg 1.5 Mn 0.6).

The command line does the same: `datum-atlas-cli element Fe` and `datum-atlas-cli composition --wt Fe C 0.8`. **Its crystal, X-ray peaks and projection** on the card of a metal or semiconductor opens it in the Lattice page.

## Crystal: lattice calculators

![Crystal › Lattice: a structure, its planes and directions, and a stereographic projection.](img/lattice.png)

1. **From:** an element's own structure (BCC iron, FCC aluminium, HCP magnesium, diamond silicon…), a structure type (simple cubic, BCC, FCC, HCP, diamond, rock salt, caesium chloride, zinc blende, fluorite) with its lattice parameter and elements, or **Any cell** with all six lattice parameters for tetragonal, orthorhombic, monoclinic and triclinic crystals.
2. **The cell:** every atom of the unit cell with its copies on the faces, edges and corners. The slider turns it.
3. **The facts:** crystal system, cell, atoms per cell, cell volume and the theoretical density (the mass of the atoms in the cell over its volume).
4. **Planes and directions:** type Miller indices. The page gives the spacing d of plane (hkl) and its Bragg angle, the angle between two planes and between two directions, and for hexagonal cells the four-index forms (hkil) and [UVTW]. Negative indices show with a bar.
5. **Stereographic projection:** the plane normals seen down the normal of the centre plane, up to indices 1, 2 or 3; the {100}, {110} and {111} poles are labelled.

![The X-ray powder pattern of BCC iron with Cu Kα radiation.](img/xrd.png)

1. **Tube:** Cu, Co, Mo, Cr, Fe or Ag Kα, or type any wavelength.
2. **The pattern:** a line for each family of planes at the 2θ of Bragg's law, as high as its rough intensity. Families the structure cancels, such as (100) in BCC or (200) in diamond, are left out.
3. **The table:** indices, multiplicity, spacing, 2θ and intensity.

The positions are exact for the cell; the intensities are approximate (each atom scatters in proportion to its atomic number, without the fall-off with angle), so they show which lines are there and roughly how strong. On the command line: `datum-atlas-cli crystal Fe`, or `--ask` with any structure.

## Diffraction: measured patterns

The Diffraction module reads measured X-ray diffraction patterns and keeps them in the project.

**Patterns.** **Open a pattern**: two columns of 2θ (degrees) and counts as text (.xy, .csv, .dat, .txt; headings and comments are skipped, a decimal comma is read), an .xrdml file (the anode is read from it) or a GSAS .fxye file. Up to twelve patterns stay in the project; **Stack** offsets them and **Scale each to 100** compares their shapes, for instance before and after a heat treatment. **Example (made-up pattern)** adds an invented FCC metal pattern with 40 nm crystallites and 0.1 % microstrain, to try the pages.

**Peaks.** Choose the pattern and the anode of your tube (Cu, Co, Mo, Cr, Fe or Ag; the Kα1 and Kα2 wavelengths are NIST's) or type another wavelength. Then, step by step:

1. **Zero shift** and the **2θ range** to keep.
2. **Smooth** a noisy pattern (Savitzky–Golay).
3. **Background**: taken off with the SNIP method; its width should be a few times the peak width. The dashed blue line shows it.
4. **Strip Kα2**: removes the Kα2 half of each peak (Rachinger's method); d-spacings then use Kα1.
5. **Peaks**: found where they stand out of the noise and of the dips beside them, then each fitted with a pseudo-Voigt profile: 2θ, d, height, area, FWHM and the Lorentzian share η. **Peaks to CSV** saves the list.
6. **Crystallite size**: the Scherrer equation for each peak, D = Kλ / (β cos θ), with the instrument's FWHM taken off (measure a well-crystallised standard on the same instrument and type its FWHM; without it the sizes are lower bounds).
7. **Size and microstrain** together: the Williamson–Hall plot of β cos θ against 4 sin θ; the intercept gives the size and the slope the microstrain.

Sizes from peak broadening are those of coherently diffracting domains, often smaller than the grains seen in a microscope; above about 100 nm the broadening is too small to measure well.

**Phases.** **Open a structure (CIF)**: a crystal structure file, for instance from the Crystallography Open Database (crystallography.net, free and in the public domain) or from a paper's supporting files. Up to 24 stay in the project. The list shows each structure's name and formula, space group, cell, the atoms in the cell and Z, the density, and where it comes from (authors, journal and the database number): credit them when you use it. A file that names a space group but lists no symmetry operations is refused, since its atoms cannot be placed; one with neither is taken as P1, with a note. **Example (rock salt)** writes out sodium chloride from the crystal module's textbook cell.

From a structure, Atlas works out its powder pattern: every reflection's position from Bragg's law, and its height from the structure factor, with each atom's scattering factor falling off with angle (from the Livermore photon data library, U.S. public data), the anomalous part for your tube's anode, occupancy and thermal motion (Debye–Waller), times the multiplicity and the Lorentz–polarisation factor (with a monochromator angle if your instrument has one). The lines (h k l, multiplicity, d, 2θ, intensity) go to a CSV file.

**Over a measured pattern**: choose one of your patterns and tick the structures to lay over it. Each calculated pattern is scaled to the measured pattern's strongest point. Compare positions first: heights also depend on the sample (preferred orientation, absorption).

**Phase ID.** Which crystalline phases are in your sample. The peaks of your pattern (found with the Peaks page's settings: set the anode and background there first) are compared with the strongest lines of every inorganic structure in the Crystallography Open Database.

1. **The reference pack.** The first time, **Download the reference pack**: Atlas fetches it from its own release page, checks it against its checksum and keeps it on this computer; after that Phase ID works offline. On a computer without internet, download the file (cod-inorganic-….pack) on another computer and **Import a pack file**.
2. **Search.** Choose the pattern. Narrow the search with elements if you know them: **Must contain** (all of these), **May also contain** (if filled, nothing else is allowed) and **Must not contain**. The **position tolerance** is how far a line may sit from a peak (0.15° suits most laboratory instruments).
3. **Candidates** are ranked by a score: how many of their strong lines are found, how much of your pattern they explain, and how close the lines sit. Click a candidate to see its lines (amber, pointing down) under your pattern.
4. **Accept** the one that fits. The search then ranks what explains the peaks that are left; accept the next phase, and so on. Accepted phases are kept with the project, and their lines are drawn in their colours.
5. **Weight fractions**: rough fractions of the accepted phases by the reference intensity ratio, worked out from each structure (its strongest line of its own, |F|², cell volume and density). Preferred orientation and overlapping lines make them approximate. When an accepted phase has no peak of its own, the others are fractions of the quantified phases only, marked *rel.*: not the mixture's fractions.

**Example: corundum + quartz** adds a made-up pattern of a 60:40 mixture by mass, calculated from two COD structures, to try the page. The score is a guide, not a verdict: check that every strong line of a candidate is present and that no strong peak of yours is left unexplained, and credit the authors of the structures you use (open the COD entry by its number at crystallography.net).

## Testing: tensile tests

![Testing › Tensile: three specimens of the made-up example, their curves and results.](img/tensile.png)

1. **Import test data:** a test machine's export as CSV, text or a spreadsheet, with a column of extension or strain and one of load or stress. Lines of heading at the top are skipped and the columns are guessed from their headings; check them, say what they hold (extension in mm, strain, or strain in %; load in N or kN, or stress in MPa), give the section (round, rectangular or an area) and the gauge length, and **Add the specimen**. **Example (made-up data)** adds three invented steel-like specimens to try the page; they are not a measurement of any material.
2. **Modulus window:** Young's modulus is fitted as a straight line to the loading part of the curve between two stresses, as percentages of the tensile strength (10 % to 40 % unless you change it). Where the line meets zero stress sets the strain origin, so slack at the start does not count.
3. **Curves:** engineering stress against strain for every specimen that is on, with Rp0.2 (open circle), Rm (filled) and fracture (small); or true stress against true strain up to Rm.
4. **Specimens:** rename, untick to leave one out of the statistics (a bad grip, a break outside the gauge length), or remove.
5. **Results:** for each specimen E, Rp0.2, Rm, Ag (plastic strain at Rm), A (plastic strain at fracture, from the curve with the elastic part taken off: not a measurement of the broken gauge length), the work to fracture, and n and K of σ = K εⁿ fitted to true stress and true plastic strain between 0.2 % plastic strain and Ag; then the mean, standard deviation, lowest and highest. A value that cannot be worked out is blank, with a note saying why.

**Fracture** is the point before a sudden drop in the curve (by 30 % of Rm or more from one point to the next, or below a tenth of Rm). A curve that ends while still carrying load, or whose strain runs back (unloading), has no fracture: A and the work are blank and the note says why. If you know where the specimen broke, type the strain in **Fracture at (%)** in the specimen list; the result then says *fracture marked*.

A modulus from crosshead extension comes out low because the machine stretches too: use an extensometer for E. The specimens are saved in the project; **To a spreadsheet** and **CSV** export the results, and `datum-atlas-cli tensile FILE` prints them.

## Testing: hardness, fatigue and creep

![Testing › Hardness: readings, their statistics and Make a material of the results.](img/hardness.png)

1. **Readings:** name the set, pick the scale (HV, HB, HK, HRC, HRB, HR15N, Shore A or D) and paste or type the readings, then **Add the set**.
2. **Results:** the mean, standard deviation, coefficient of variation, the 95 % interval of the mean (Student's t), lowest and highest; for Vickers hardness, a rough yield strength by Tabor's relation, σy ≈ H/3. Scales are not converted into one another.
3. **Make a material of the results:** a material of your own from every result in the project (modulus, Rp0.2, tensile strength and elongation from the tensile specimens that are on, Vickers hardness, the fatigue strength at 10⁷ cycles), each value the range over the specimens. The Add Material dialog opens filled in, with this project's tests as the source; add the density and Save.

![Testing › Fatigue: an S–N curve fitted with Basquin's law.](img/fatigue.png)

1. **Tests:** one per line: stress amplitude in MPa, cycles, and r for a run-out (a specimen that did not break).
2. **Strength at:** the cycles for the fatigue strength (10⁷ unless you change it).
3. **S–N curve:** the tests on log scales, run-outs as arrows, and the line of Basquin's law σa = σf′ (2N)^b. With run-outs, the fit takes them in as lives longer than tested (a censored fit by maximum likelihood, life as the random variable), so a run-out pulls the line rather than being dropped; the page says so. Without run-outs, the broken specimens are fitted by least squares; the amber ring is the strength asked for.
4. **The fit:** σf′, b, R², and the strength. When the strength lies beyond the longest broken test the page says so: many steels level off at an endurance limit.

![Testing › Creep: rupture tests on a Larson–Miller plot.](img/creep.png)

1. **Tests:** one per line: stress in MPa, temperature in °C, hours to rupture.
2. **Larson–Miller C:** the constant in P = T (C + log10 t), with T in kelvin and t in hours; often near 20. Type 0 and the page finds the C that fits your tests best. That needs tests at two temperatures or more: at one temperature any C fits equally well, so 20 is used and the page says so. When a wide range of C fits almost as well, the page says that too.
3. **The question:** the stress to rupture at a temperature and a time.
4. **The plot:** stress (log scale) against P, with the fitted line; the amber ring is the answer.
5. **The fit:** C, the line, R² and the stress to rupture, with a warning when the question lies outside your tests.

**Example (made-up data)** on these pages fills them with invented data to try them. `datum-atlas-cli lab FILE` prints the results.

## Compare

![Compare: three materials side by side, and the radar chart.](img/compare.png)

1. **The table.** Up to six materials, property by property: the highest of each row is marked ▲ and the lowest ▼, and **spread** is the highest divided by the lowest.
2. **The radar chart.** Each material's outline, each property placed between the lowest (centre) and the highest (rim) value in the whole database. Tick the properties to show. Further out is higher, not always better: low density or low price is better for most designs.

Add materials with the box at the top, from Results (**+ compare**), from the card beside the chart, or **The best three of the results**.

## Your own materials and databases

![Data: your materials, databases, families and properties.](img/data.png)

- **Add Material** opens a form that says what is needed: a name, the family, density, at least one more property, the low and high of each value in the unit shown, and where the values come from (a book, a datasheet, a test report or your own measurement).
- **Import Spreadsheet / CSV** reads a table: each column is matched to a property by its heading (change any that are wrong); a cell may hold one value or a range (2690 – 2710); headings in imperial units are converted. You see the rows before they are added, and values that cannot be used are listed, never added as zero.
- **Open Database** opens another `.datdb` (a colleague's, a team folder's) beside the built-in data; its materials are marked with its name and can be closed again.
  Its materials keep the same ids whatever order the databases are opened in. A project that uses them (on Compare, in the eco audit or in process selection) keeps a copy of them, with their sources, when it is saved: opened later without that database, the copy is used; if the database has changed since, the database is used, and a note says which.
- **Save My Materials** writes your materials as a `.datdb` to share, a spreadsheet or CSV.

## The eco audit

The eco audit adds up the energy and CO₂ of a product through its life: making its materials, manufacture, transport, use and the end of its life. It shows which phase matters most, so you know where a change helps.

![The eco audit of a bracket: parts, totals, the largest phase and the phase bars.](img/eco.png)

1. **Design options.** Up to four versions of the product; **Copy** one to change one thing (another material, a lighter design).
2. **Parts.** Each part's material, finished mass and number; its process; the share **machined** away (it adds to the material bought and charges machining); its **recycled** content (the typical share of today's supply is shown); and its **end of life**: landfill, burn for energy, downcycle, recycle or not counted.
3. **The totals:** CO₂ and energy for the first four phases, with their ranges, and the net CO₂ with the end-of-life credit.
4. **The largest phase**, and what usually helps for it.
5. **The phase bars**, CO₂ and energy, each with its range.

Below the parts, **Transport** takes legs by sea, rail, road or air with their distances, and **Use** is either **Powered** (kW, hours a day, days a year, on the electricity grid chosen at the top) or **Carried in a vehicle** (the fuel to carry the product's own mass, for the distance travelled a year), for a life in years.

![Two options side by side: where a lighter design pays back.](img/eco-options.png)

When a value is missing from an option (a part with no material, a material with no embodied energy or CO₂, a process that is not known), its totals are shown as **≥** a known part, with a note of what is missing. Such an option is not compared with the others and has no break-even until the gaps are filled: a missing value is never counted as zero.

With two or more options, **Options side by side** compares them phase by phase, and the chart draws each option's CO₂ against years of use: what it costs to make is where its line starts, and the use phase is its slope. Where the lines cross, the options **break even**.

Every figure is a range from the values' own ranges and public factors (freight, vehicles, electricity in eleven countries and regions, process energy). A material without a value is listed in the notes, never counted as zero; when only its CO₂ is known, the CO₂ is counted and the energy is noted as a gap.

**Where the material figures come from.** Embodied energy and CO₂ of the metals come from the open-access synthesis of Nuss and Eckelman (PLOS ONE, 2014, CC BY): each element's cradle-to-gate figures with their uncertainty range, combined by the alloy's nominal composition (primary metal content only; making the alloy, refining and shaping are counted separately, as manufacture). The CO₂ of common plastics (PE, PP, PS, PVC, PET), glass, concrete, bricks, wood and paper comes from the UK government's greenhouse-gas conversion factors (Open Government Licence). Other materials have no embodied figures yet: they are gaps until an open source for them has been read. This is a design-stage audit, not a full life-cycle assessment. The audit goes into the report, and **To a spreadsheet** saves every option, phase and part.

### Greener substitutes

![Greener substitutes for the aluminium bracket.](img/greener.png)

**Greener substitutes** (from a datasheet, the ribbon or **greener?** beside an audit part) lists materials that pass the same stages, with an index nearly as good (you choose how much lower is allowed), and less CO₂ **for the same job**. With a minimum-mass index such as E½/ρ, a better index means less material, so CO₂ for the job is CO₂ per kilogram divided by the index. **You give up** lists price and properties at least 20 % worse. **Use in the audit** swaps the part's material.

## Process selection

![Process selection for a cast aluminium part.](img/process.png)

1. **The part:** its material (or **Use …** for the one picked on a chart), mass, thinnest section, shape (flat, sheet, prismatic, 3-D solid, 3-D hollow), the tolerance and surface roughness it needs, the number of parts, and the material price (0 uses the material's own).
2. **Stages:** how many of the processes pass each requirement, and all of them.
3. **Cost per part** against batch size, on log axes: material (with what is wasted) + tooling shared over the batch + the machine's hourly cost divided by its rate. Tooling makes small batches dear; where the curves cross, the cheapest process changes, and the line below the chart says which is cheapest for which batch sizes. The dashed line is your batch size.
4. **Processes:** those that can make the part first, cheapest first; every other one says what stops it (*does not work this alloy*, *cannot make a 3-D hollow part*, *its best tolerance is ±0.8 mm*, *outside its economic batch*).

Below them: **Joining and finishing** lists ways to join the material to itself or to another, and finishes for what you need (corrosion, wear, decoration…); **Processes for the shortlist** shows which processes work the materials in Compare or the best of the results. **Processes** (step 2 of Make) lists every process record; click one for its card. Process data and costs are indicative typical ranges, not quotes: ask your supplier.

## The report, printing and export

![The selection report.](img/report.png)

1. Choose what the report holds: the requirements and the design goal, the stages, the **charts**, the **shortlist**, the **comparison**, the **eco audit**, the **manufacture**, and the **datasheets** of the best candidates with their sources. **Print / Save as PDF** prints it.

![File › Print, with the preview.](img/print.png)

**File › Print** ([[Ctrl+P]]) prints the open chart (vector, with its legend and a caption), a datasheet, the results or the report, with page setup, margins, headers and footers. Choose **Save as PDF** in the print window for a PDF.

Other ways out:

- **Chart › Export:** the chart as SVG (sharp at any size) or PNG (at the resolution in Options). **Copy Picture** puts it on the clipboard for a document or a slide.
- **Results** and the **eco audit** as `.xlsx` or `.csv`.
- **Your materials** as `.datdb`, `.xlsx` or `.csv`.

## The command line and AI assistants

Every release has a small program beside the installer, `datum-atlas-cli-x.y.z.exe`. It does what the window does, from a command prompt:

| Command | What it does |
| --- | --- |
| `search 6061` | Materials by name, designation or use |
| `material al-6061-t6` | A datasheet: values, units, sources, ✓ |
| `new beam bracket.datlas` | Start a project from a design problem |
| `results bracket.datlas --csv` | Every material ranked, and why the others fail |
| `ops` | The named edits, each with an example |
| `apply bracket.datlas --op '…' --save new.datlas` | Change a project with a named edit |
| `eco`, `process`, `substitutes` | The eco audit, process selection, greener substitutes |
| `export bracket.datlas results.xlsx` | Save as .datlas, .xlsx or .csv |

`--db mine.datdb` adds a database of your own. Nothing is saved unless you say `--save` or `export`.

![Help › Use with an AI Assistant.](img/assistant.png)

`datum-atlas-cli mcp` connects an AI assistant that speaks the Model Context Protocol. The assistant can search the materials and read their datasheets, set up a selection with the same edits as the window, read the ranked results, run the eco audit and process selection, look up elements, compositions and crystals, read test results, and save the project when you ask. **Help › Use with an AI Assistant** has the settings to copy into the assistant.

## Help, options and shortcuts

![The Help tab.](img/help-tab.png)

1. **Learn:** **Getting Started** (a short walk-through of each module), **Show Hints Again** (brings back the hint cards you closed), **Roadmap** (what each coming release brings), **Glossary** (bubble, envelope, index, × best, life phases, economic batch… with a search box), **What Is This Tool?** (every ? card), **Shortcuts** and **Tell Me**.
2. **Assistant:** how to connect an AI assistant.

![A ? card.](img/helpcard.png)

**File › Options:** the theme (light, dark, or auto with Windows), SI or imperial units, autosave every few minutes, labels and guide lines on new charts, the picture resolution, paper size and orientation, and your company name and logo for printed pages.

| Keys | What they do |
| --- | --- |
| [[Ctrl+K]] or [[Alt+Q]] | Tell Me: find a command, a goal or a material |
| [[Ctrl+N]] [[Ctrl+O]] [[Ctrl+S]] | New (File › Home), open, save |
| [[Ctrl+Shift+S]] | Save As |
| [[Ctrl+P]] | Print |
| [[Ctrl+Z]] [[Ctrl+Y]] | Undo, redo |
| Wheel, drag | Zoom and pan the chart |
| Arrow keys | Move the active selection line ([[Shift]]: ten times further) |
| [[Ctrl+C]] | Copy the selected table cells |
| [[F1]] | Keyboard shortcuts |

If Datum Atlas closes before you save, it offers to recover your work the next time it starts.

> **Tip.** Report a problem or ask for a feature with **Help › Report an Issue**. Corrections to a value, with a reference, are welcome.
