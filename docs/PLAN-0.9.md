# PLAN-0.9: Heat treatment and phase diagrams

Written 2026-12-27, before any work. **Answered the same day (§8); 0.3.31 is being built.** Brainstorm → method and data → stages → questions (FAMILY §10). Nothing here is built until the questions are answered.

## 1. Why

Heat treatment is the one planned module left in the sidebar (H8, "arrives in 0.3.31"). The user added it with phase diagrams and corrosion in PLAN-0.5 §10. It completes the path the other modules already walk: choose a steel (Library, Select), heat-treat it (here), test it (Testing), look at its structure (Microstructure, EBSD, Diffraction).

The roadmap gives it one release. It is bigger than that: a steel calculator, a weld calculator and a phase-diagram solver are three different things. This plan splits it and asks how far to go.

## 2. Brainstorm

Size: S (one release), M (one or two), L (several).

### A. Steels: transformation temperatures and hardenability

| # | Idea | What it gives | Method (published, citable) | Size |
|---|---|---|---|---|
| A1 | **Steel composition** | C, Mn, Si, Ni, Cr, Mo, V, Cu, B, … in wt %, typed or taken from a library steel; checked against each formula's valid range | Our input; ranges from each paper | S |
| A2 | **Transformation temperatures** | Ac1, Ac3 (heating), Ms (martensite start), Bs (bainite start) | Andrews, JISI 203 (1965) for Ac1, Ac3 and Ms; Steven and Haynes, JISI 183 (1956) for Bs and Ms; Kung and Rayment, Met. Trans. A 13 (1982) for Ms with more elements | S |
| A3 | **Hardenability** | Ideal critical diameter DI; the largest bar that hardens through in water, oil or air | Grossmann's multiplying factors, Trans. AIME 150 (1942); quench severity H from Grossmann, Asimow and Urban (1939) | S |
| A4 | **Jominy curve** | Hardness against distance from the quenched end | Just, Härterei-Tech. Mitt. 23 (1968) regression equations, with their valid range | S |
| A5 | **As-quenched hardness** | Hardness of 100 % and 50 % martensite from carbon | Hodge and Orehoski, Trans. AIME 167 (1946); Krauss, Steels (2015) for the curve | S |
| A6 | **CCT and TTT diagrams** | Approximate start and finish curves for ferrite, pearlite and bainite, with cooling curves on top | Kirkaldy and Venugopalan (1983), corrected by Li, Niebuhr, Meekisho and Atteridge, Met. Trans. B 29 (1998) | M |

### B. Tempering

| # | Idea | What it gives | Method | Size |
|---|---|---|---|---|
| B1 | **Tempering parameter** | P = T (C + log t) for a temperature and time; an equal-effect time at another temperature | Hollomon and Jaffe, Trans. AIME 162 (1945); C ≈ 20 for most steels, editable | S |
| B2 | **Tempered hardness from composition** | Hardness after tempering at a temperature, from carbon and the alloying elements | Grange, Hribal and Porter, Met. Trans. A 8 (1977), added per element | S |
| B3 | **Your own tempering data** | Hardness against P, fitted from your tests (Testing › Hardness), then any T and t read off the fit | Fit in the engine; the points come from your project | S |

### C. Welding

| # | Idea | What it gives | Method | Size |
|---|---|---|---|---|
| C1 | **Carbon equivalents** | CE (IIW), Pcm, CEN, CET, each with what it is for | IIW (Dearden and O'Neill, 1940, adopted by the IIW); Pcm from Ito and Bessyo (1968); CEN from Yurioka et al., Met. Constr. 15 (1983); CET from Uwer and Höhne (1991) | S |
| C2 | **Preheat temperature** | Minimum preheat from CET, plate thickness, hydrogen content and heat input | Uwer and Höhne, IIW Doc. IX-1631-91 (1991), from their published equation, not from a standard's text | S |
| C3 | **Cooling time t8/5** | Time from 800 to 500 °C in the heat-affected zone, thick and thin plate, with the plate's transition thickness | Rosenthal's solutions in the form given by Rykalin; textbook, e.g. Easterling, Introduction to the Physical Metallurgy of Welding (1992) | S |
| C4 | **HAZ hardness** | Peak hardness in the heat-affected zone from composition and t8/5 | Yurioka et al. (1987) or Suzuki's formula, published | S |

### D. Phase diagrams

| # | Idea | What it gives | Method | Size |
|---|---|---|---|---|
| D1 | **A solver for binary diagrams** | The diagram drawn from Gibbs energies, not from a picture: every phase boundary, eutectic, peritectic and miscibility gap | Gibbs energy of each phase (Redlich–Kister solution model, line compounds); the lower convex hull at each temperature gives the stable phases and their compositions. Pure elements from the SGTE unary data (Dinsdale, CALPHAD 15, 1991, public) | M |
| D2 | **Lever rule** | Click a point: the phases, their compositions and their fractions; a tie line drawn | From D1 | S |
| D3 | **Cooling an alloy** | Phase fractions against temperature for one composition; equilibrium and Scheil (non-equilibrium) solidification | From D1; Scheil–Gulliver | S |
| D4 | **The systems** | A first set of binaries, each from one published assessment with its reference | Proposed: Cu–Ni (complete solubility), Pb–Sn and Al–Si (eutectic), Ag–Cu, Al–Cu (the ageing alloys), Cu–Zn (brass), Al–Mg, and **Fe–C** (metastable, with cementite: the one heat treatment needs). Fe–C from Gustafson, Scand. J. Metall. 14 (1985) | M |
| D5 | **The steel on Fe–C** | The steel from A1 marked on the Fe–Fe₃C diagram, with A1 and A3 from the diagram beside Andrews' Ac1 and Ac3 | From D1 and A2 | S |
| D6 | **Ternary sections, more systems** | Isothermal sections of ternaries | Same solver in three components | L, later |

### E. Ideas for later

- Aluminium ageing curves from your own hardness data (B3 applied to Al alloys).
- Carburising depth (Fick's second law with the carbon diffusivity of austenite).
- Austenite grain growth.
- Links: a Testing › Hardness result, a Microstructure image and a Diffraction phase on the same heat-treated sample.

## 3. Data and the rules

- **Formulas from the original papers.** Every equation cites its paper and shows its valid composition range; an input outside the range gets a warning, not a refusal.
- **No standard's text.** The preheat and hardenability standards are licensed documents. We use the published research the standards rest on, cited in `data/sources.json`. The app never names a standard as if it implemented it.
- **Assessments are values with a reference.** Each phase diagram's parameters are typed from one published assessment, in a new `data/phasediagrams.json`, each with its reference. They are numbers in a paper, like any property we compile.
- **Steel compositions.** No library material has a composition today. Options: (a) you type it (always possible); (b) nominal compositions for the 39 ferrous materials in the library, compiled from public sources (US government specifications, NIST certified reference materials), with ranges and gaps where nothing public exists.
- **References are checked when built.** The citations above are from memory; each is checked against the paper (volume, page, the exact coefficients) before its formula goes in.
- **Checks.** Each formula's own worked examples from its paper become engine tests. Each diagram must reproduce its assessment's invariant points (eutectic and peritectic temperatures and compositions) within a stated tolerance.

## 4. Where it lives

One module, **Heat treatment**, in "Lab and test data", replacing the planned H8 entry.

| Step | Page | Holds |
|---|---|---|
| 1 | **Steel** | Composition (A1), transformation temperatures (A2), hardenability and Jominy (A3–A5) |
| 2 | **Tempering** | Tempering parameter, tempered hardness, your own data (B1–B3) |
| 3 | **Welding** | Carbon equivalents, preheat, t8/5, HAZ hardness (C1–C4) |
| 4 | **Phase diagrams** | The diagram, lever rule, cooling an alloy, the steel on Fe–C (D1–D5) |

It is built in the new shape from day one: numbered steps in the sidebar, a hint card, a Home tab with the page's commands, a status line in words, its own icons, a ? card for every tool, Getting Started steps, and graphs from the Python engine like the other modules.

The calculations go in `crates/core` (pure Rust, tested); the window only draws. The phase-diagram solver also goes in Rust (see question 2).

## 5. Stages

| Release | What | Size |
|---|---|---|
| **0.3.31 Heat treatment 1: steels** | The module and its Steel page: composition, Ac1, Ac3, Ms, Bs, DI, Jominy curve, martensite hardness; the Tempering page (B1, B2) | M |
| **0.3.32 Heat treatment 2: welding** | The Welding page: carbon equivalents, preheat, t8/5, HAZ hardness; B3 (your tempering data) | S |
| **0.3.33 Phase diagrams 1** | The solver, the lever rule, Cu–Ni, Pb–Sn, Al–Si, Ag–Cu | M |
| **0.3.34 Phase diagrams 2** | Fe–C, Al–Cu, Cu–Zn, Al–Mg; cooling an alloy (equilibrium and Scheil); the steel on Fe–C | M |

CCT and TTT diagrams (A6) are a separate 0.3.35 if wanted. The 0.4.x research series keeps its numbers.

## 6. Risks

- **Fe–C is hard.** Its assessment uses a magnetic term and an interstitial sublattice model. If the solver cannot match the published invariant points to within a few kelvin, it is not released and the four other systems go first.
- **Empirical formulas are approximate.** Each result shows its formula, its range and a typical scatter from its paper (for example, Andrews' Ms within about ±25 °C).
- **Size.** Steel and welding are plain formulas and quick. The solver is the real work, and why phase diagrams get two releases.

## 7. Questions for the user

1. **Split:** four releases as in §5 (recommended), or fewer, larger ones?
2. **Phase-diagram engine:** our own solver in Rust (recommended: small, fast, no download growth, tested against the published invariant points), or the bundled Python with an open thermodynamics library (more general, ternaries sooner, but roughly 50–100 MB more in every update and open databases are scarce)?
3. **Systems:** is the list in D4 right? Any system you work with that should come first (titanium, nickel, magnesium alloys)?
4. **Steel compositions:** add nominal compositions to the library's 39 ferrous materials (from public sources, with gaps where none exist), or only typed compositions for now?
5. **Steels only for now**, with aluminium ageing and carburising later (recommended), or something else first?
6. **CCT and TTT diagrams (A6):** wanted as 0.3.35, or later?

## 8. Answers (2026-12-27)

1. **Four releases**, as in §5.
2. **Rust and Python together.** The steel, tempering and welding formulas are plain equations: Rust, in `crates/core`. The phase diagrams use the bundled Python with an open, permissively licensed thermodynamics library, because "Python bundles are much quicker at doing all this rather than us building everything from scratch". Each system's Gibbs-energy parameters are still typed by us from its published assessment, with the reference; the library only solves. The installer grows; accepted.
3. **The eight systems**, plus "whatever is possible": more systems are added where a published assessment can be typed and checked against its invariant points (candidates: Cu–Sn, Al–Zn, Fe–Cr, Fe–Ni, Ni–Al, Ti–Al, Mg–Al, Al–Li).
4. **Typical compositions** for the library's 39 steels and cast irons, from free-to-read sources, with ranges, and gaps where nothing public exists.
5. **Steels only for now**; aluminium ageing and carburising later.
6. **CCT and TTT diagrams later**, after 0.3.34.
