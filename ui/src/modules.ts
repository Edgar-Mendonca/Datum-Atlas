// The workbench's modules: each has its pages (sidebar) and its ribbon tabs. The sidebar shows the
// open module's pages; a module's first page opens when you switch to it. Planned modules show
// dimmed with their release (features.ts, area H).
import type { View } from "./store";

export type ModId = "library" | "select" | "eco" | "make" | "micro" | "crystal" | "testing" | "ebsd" | "dic" | "corrosion" | "xrd";
export type Area = "Choose materials" | "Lab and test data" | "Research";
export interface Module { id: ModId; name: string; short: string; icon: string; about: string; pages: [View, string, string][]; tabs: string[] }

export const MODULES: Module[] = [
  { id: "library", name: "Library", short: "Library", icon: "db", about: "Every material with its referenced values, your own materials and databases, import and export.",
    pages: [["browse", "tree", "Browse"], ["datasheet", "datasheet", "Datasheet"], ["data", "db", "Data"], ["sources", "source", "Sources"]], tabs: ["home", "data"] },
  { id: "select", name: "Select", short: "Select", icon: "atlas", about: "Property charts, design goals and indices, selection stages, ranked results, compare and the report.",
    pages: [["setup", "setup", "Setup"], ["charts", "atlas", "Charts"], ["stages", "filter", "Stages"], ["results", "results", "Results"], ["compare", "compare", "Compare"], ["index", "builder", "Index"], ["report", "report", "Report"]], tabs: ["home", "select", "chart", "report"] },
  { id: "eco", name: "Eco", short: "Eco", icon: "eco", about: "Energy and CO₂ through a product's life, design options and greener substitutes.",
    pages: [["eco", "eco", "Eco audit"]], tabs: ["home", "report"] },
  { id: "make", name: "Make", short: "Make", icon: "process", about: "Which processes can make your part, why the others cannot, and the cost against batch size.",
    pages: [["process", "process", "Process"], ["processes", "list", "Processes"]], tabs: ["home", "report"] },
  { id: "micro", name: "Microstructure", short: "Micro", icon: "grains", about: "Typical structures of every class of material, and image analysis of your micrographs: phase fraction, porosity and particles; grain size, the generator, EBSD and DIC follow.",
    pages: [["micro", "grains", "Structures"], ["images", "image", "Images"], ["synth", "grid", "Generator"]], tabs: ["home", "data"] },
  { id: "crystal", name: "Crystal", short: "Crystal", icon: "crystal", about: "The elements on a periodic table; compositions; crystal structures with spacings, angles, X-ray peaks and stereographic projections.",
    pages: [["elements", "crystal", "Elements"], ["calc", "builder", "Lattice"]], tabs: ["home", "data"] },
  { id: "xrd", name: "Diffraction", short: "XRD", icon: "xy", about: "Measured X-ray diffraction patterns: open and compare them, take off the background and Kα2, find and fit the peaks, and work out crystallite size and strain; crystal structures from CIF files with their calculated patterns; phase identification against the Crystallography Open Database.",
    pages: [["xrdpatterns", "xy", "Patterns"], ["xrdpeaks", "curve", "Peaks"], ["xrdphases", "crystal", "Phases"], ["xrdid", "filter", "Phase ID"]], tabs: ["home", "data"] },
  { id: "testing", name: "Testing", short: "Testing", icon: "curve", about: "Your test data: tensile curves and results, hardness statistics, S–N curves and creep rupture on a Larson–Miller plot; the results become a material of your own.",
    pages: [["tensile", "curve", "Tensile"], ["hardness", "level", "Hardness"], ["fatigue", "xy", "Fatigue"], ["creep", "risk", "Creep"]], tabs: ["home", "data"] },
  { id: "ebsd", name: "EBSD", short: "EBSD", icon: "layout", about: "Orientation maps from EBSD: open .ang and .ctf exports and see orientations, phases and pattern quality; grains, boundaries, Schmid factors and pole figures follow.",
    pages: [["ebsd", "layout", "Maps"], ["ebsdgrains", "grains", "Grains"], ["polefig", "atlas", "Pole figures"]], tabs: ["home", "data"] },
  { id: "dic", name: "DIC", short: "DIC", icon: "xy", about: "Strain maps from digital image correlation: open a displacement field and see every strain component, its statistics and profiles; strain by EBSD grain follows.",
    pages: [["dic", "xy", "Strain maps"], ["bygrain", "grains", "By grain"]], tabs: ["home", "data"] },
  { id: "corrosion", name: "Corrosion", short: "Corrosion", icon: "risk", about: "E–pH (Pourbaix) diagrams from referenced thermodynamic data, galvanic couples, and corrosion kinetics: fits, Arrhenius, rates and allowance.",
    pages: [["pourbaix", "risk", "E–pH"], ["galvanic", "compare", "Galvanic"], ["kinetics", "curve", "Kinetics"]], tabs: ["home", "data"] },
];

/** Planned modules: [feature id, name, icon]. Their release is in features.ts. */
export const PLANNED: [string, string, string][] = [
["H8", "Heat treatment", "level"],
];

/** The Home page's view of the modules: area, then [module or planned feature id, one line]. */
export const AREAS: [Area, [string, string][]][] = [
  ["Choose materials", [["library", "Every material with its referenced values, and your own."], ["select", "Property charts, goals and indices, stages, ranked results."], ["eco", "Energy and CO₂ through a product's life."], ["make", "Which processes can make your part, and what it costs."]]],
  ["Lab and test data", [["testing", "Tensile, hardness, fatigue and creep data."], ["micro", "Typical structures, micrograph analysis, a structure generator."], ["corrosion", "E–pH diagrams, galvanic couples, corrosion rates."], ["H8", "Hardenability, tempering and phase diagrams."]]],
  ["Research", [["crystal", "The elements, lattices, spacings and projections."], ["xrd", "X-ray patterns, peaks, crystal structures and phase ID."], ["ebsd", "Orientation maps, grains and pole figures."], ["dic", "Strain maps, and strain by EBSD grain."]]],
];

/** Examples on the Home page: [area, page, the page's example button, name, one line, icon]. Each
 *  opens its page and presses that page's own example button, so the example lives in one place. */
export const EXAMPLES: [Area, View, string, string, string, string][] = [
  ["Lab and test data", "tensile", ".texample", "Tensile tests", "Three specimens of a steel-like curve.", "curve"],
  ["Lab and test data", "hardness", ".labex", "Hardness, fatigue, creep", "Readings, an S–N set and creep ruptures.", "level"],
  ["Lab and test data", "images", ".iex", "A micrograph", "Dark round particles and a scale bar.", "image"],
  ["Lab and test data", "kinetics", ".kex", "Oxidation kinetics", "Mass gain against time, fitted.", "risk"],
  ["Research", "xrdpatterns", ".xex", "An X-ray pattern", "A metal with known crystallite size and strain.", "xy"],
  ["Research", "xrdphases", ".cex", "A crystal structure", "Rock salt as a CIF file, with its pattern.", "crystal"],
  ["Research", "ebsd", ".eex", "An EBSD map", "An orientation map from the generator.", "layout"],
  ["Research", "dic", ".dex", "A strain map", "A displacement field and its strains.", "xy"],
  ["Research", "bygrain", ".lex", "Strain by grain", "The EBSD map with a field over it.", "grains"],
];

export const moduleOf = (v: View): Module => MODULES.find(m => m.pages.some(p => p[0] === v)) ?? MODULES[1];
