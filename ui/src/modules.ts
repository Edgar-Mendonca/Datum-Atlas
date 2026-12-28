// The workbench's modules: each has its pages (numbered steps in the sidebar, side.tsx) and its
// ribbon tabs; every module has its own Home tab (ribbon.tsx). A module's first page opens when you
// switch to it. Planned modules show dimmed with their release (features.ts, area H).
import type { View } from "./store";
import { ready } from "./features";

/** Heat treatment is built but shows as planned until its release (features.ts H8): its formulas are being verified. */
const HEAT = ready("H8");

export type ModId = "library" | "select" | "eco" | "make" | "micro" | "crystal" | "testing" | "ebsd" | "dic" | "corrosion" | "xrd" | "heat";
export type Area = "Choose materials" | "Lab and test data" | "Research";
export interface Module { id: ModId; name: string; short: string; icon: string; about: string; pages: [View, string, string][]; tabs: string[] }

const ALL: Module[] = [
  { id: "library", name: "Library", short: "Library", icon: "db", about: "Every material with its referenced values, your own materials and databases, import and export.",
    pages: [["browse", "tree", "Browse"], ["datasheet", "datasheet", "Datasheet"], ["data", "sheet", "Data"], ["sources", "source", "Sources"]], tabs: ["home"] },
  { id: "select", name: "Select", short: "Select", icon: "select", about: "Property charts, design goals and indices, selection stages, ranked results, compare and the report.",
    pages: [["setup", "setup", "Setup"], ["charts", "atlas", "Charts"], ["stages", "filter", "Stages"], ["results", "results", "Results"], ["compare", "compare", "Compare"], ["index", "builder", "Index"], ["report", "report", "Report"]], tabs: ["home", "select", "chart", "report"] },
  { id: "eco", name: "Eco", short: "Eco", icon: "eco", about: "Energy and CO₂ through a product's life, design options and greener substitutes.",
    pages: [["eco", "bar", "Eco audit"]], tabs: ["home"] },
  { id: "make", name: "Make", short: "Make", icon: "make", about: "Which processes can make your part, why the others cannot, and the cost against batch size.",
    pages: [["process", "process", "Process"], ["processes", "list", "Processes"]], tabs: ["home"] },
  { id: "micro", name: "Microstructure", short: "Micro", icon: "micro", about: "Typical structures of every class of material, and image analysis of your micrographs: phase fraction, porosity and particles; grain size, the generator, EBSD and DIC follow.",
    pages: [["micro", "grains", "Structures"], ["images", "image", "Images"], ["synth", "grid", "Generator"]], tabs: ["home"] },
  { id: "crystal", name: "Crystal", short: "Crystal", icon: "crystal", about: "The elements on a periodic table; compositions; crystal structures with spacings, angles, X-ray peaks and stereographic projections.",
    pages: [["elements", "ptable", "Elements"], ["calc", "lattice", "Lattice"]], tabs: ["home"] },
  { id: "xrd", name: "Diffraction", short: "XRD", icon: "diffract", about: "Measured X-ray diffraction patterns: open and compare them, take off the background and Kα2, find and fit the peaks, and work out crystallite size and strain; crystal structures from CIF files with their calculated patterns; phase identification against the Crystallography Open Database.",
    pages: [["xrdpatterns", "pattern", "Patterns"], ["xrdpeaks", "peak", "Peaks"], ["xrdphases", "cif", "Phases"], ["xrdid", "match", "Phase ID"]], tabs: ["home"] },
  { id: "testing", name: "Testing", short: "Testing", icon: "tensile", about: "Your test data: tensile curves and results, hardness statistics, S–N curves and creep rupture on a Larson–Miller plot; the results become a material of your own.",
    pages: [["tensile", "ss", "Tensile"], ["hardness", "hardness", "Hardness"], ["fatigue", "fatigue", "Fatigue"], ["creep", "creep", "Creep"]], tabs: ["home"] },
  { id: "ebsd", name: "EBSD", short: "EBSD", icon: "ebsd", about: "Orientation maps from EBSD: open .ang and .ctf exports and see orientations, phases and pattern quality; grains, boundaries, Schmid factors and pole figures follow.",
    pages: [["ebsd", "ipfmap", "Maps"], ["ebsdgrains", "grainb", "Grains"], ["polefig", "polefig", "Pole figures"]], tabs: ["home"] },
  { id: "dic", name: "DIC", short: "DIC", icon: "dic", about: "Strain maps from digital image correlation: open a displacement field and see every strain component, its statistics and profiles; strain by EBSD grain follows.",
    pages: [["dic", "strain", "Strain maps"], ["bygrain", "bygrain", "By grain"]], tabs: ["home"] },
  { id: "corrosion", name: "Corrosion", short: "Corrosion", icon: "corrode", about: "E–pH (Pourbaix) diagrams from referenced thermodynamic data, galvanic couples, and corrosion kinetics: fits, Arrhenius, rates and allowance.",
    pages: [["pourbaix", "eph", "E–pH"], ["galvanic", "galvanic", "Galvanic"], ["kinetics", "curve", "Kinetics"]], tabs: ["home"] },
  { id: "heat", name: "Heat treatment", short: "Heat", icon: "heat", about: "A steel's transformation temperatures, hardenability and Jominy curve from its composition, and tempering; welding and phase diagrams follow.",
    pages: [["steel", "jominy", "Steel"], ["temper", "temper", "Tempering"]], tabs: ["home"] },
];
export const MODULES: Module[] = ALL.filter(m => m.id !== "heat" || HEAT);

/** Planned modules: [feature id, name, icon]. Their release is in features.ts. */
export const PLANNED: [string, string, string][] = HEAT ? [] : [["H8", "Heat treatment", "heat"]];

/** The Home page's view of the modules: area, then [module or planned feature id, one line]. */
export const AREAS: [Area, [string, string][]][] = [
  ["Choose materials", [["library", "Every material with its referenced values, and your own."], ["select", "Property charts, goals and indices, stages, ranked results."], ["eco", "Energy and CO₂ through a product's life."], ["make", "Which processes can make your part, and what it costs."]]],
  ["Lab and test data", [["testing", "Tensile, hardness, fatigue and creep data."], ["micro", "Typical structures, micrograph analysis, a structure generator."], ["corrosion", "E–pH diagrams, galvanic couples, corrosion rates."], [HEAT ? "heat" : "H8", "Transformation temperatures, hardenability, tempering."]]],
  ["Research", [["crystal", "The elements, lattices, spacings and projections."], ["xrd", "X-ray patterns, peaks, crystal structures and phase ID."], ["ebsd", "Orientation maps, grains and pole figures."], ["dic", "Strain maps, and strain by EBSD grain."]]],
];

/** Examples on the Home page: [area, page, the page's example button, name, one line, icon]. Each
 *  opens its page and presses that page's own example button, so the example lives in one place. */
export const EXAMPLES: [Area, View, string, string, string, string][] = ([] as [Area, View, string, string, string, string][]).concat([
  ["Lab and test data", "tensile", ".texample", "Tensile tests", "Three specimens of a steel-like curve.", "ss"],
  ["Lab and test data", "hardness", ".labex", "Hardness, fatigue, creep", "Readings, an S–N set and creep ruptures.", "hardness"],
  ["Lab and test data", "images", ".iex", "A micrograph", "Dark round particles and a scale bar.", "image"],
  ["Lab and test data", "steel", ".hex", "A steel's hardenability", "A typical 4140: temperatures and a Jominy curve.", "jominy"],
  ["Lab and test data", "kinetics", ".kex", "Oxidation kinetics", "Mass gain against time, fitted.", "curve"],
  ["Research", "xrdpatterns", ".xex", "An X-ray pattern", "A metal with known crystallite size and strain.", "pattern"],
  ["Research", "xrdphases", ".cex", "A crystal structure", "Rock salt as a CIF file, with its pattern.", "cif"],
  ["Research", "ebsd", ".eex", "An EBSD map", "An orientation map from the generator.", "ipfmap"],
  ["Research", "dic", ".dex", "A strain map", "A displacement field and its strains.", "strain"],
  ["Research", "bygrain", ".lex", "Strain by grain", "The EBSD map with a field over it.", "bygrain"],
]).filter(x => x[1] !== "steel" || HEAT);

export const moduleOf = (v: View): Module => MODULES.find(m => m.pages.some(p => p[0] === v)) ?? MODULES[1];

/** A page's commands on its module's Home tab: [icon, label, the page's own button, tooltip]. The
 *  ribbon presses the page's button, so each command lives in one place (the page). */
export const ACTS: Partial<Record<View, [string, string, string, string][]>> = {
  tensile: [["import", "Import Test Data", ".timport", "A CSV, text or spreadsheet export of a tensile test"], ["new", "Example", ".texample", "Three made-up specimens, to try the page"],
    ["material", "Make a Material", ".mkmat", "A material of your own from every test result in this project"], ["export", "To a Spreadsheet", ".txlsx", "The results as .xlsx"], ["export", "CSV", ".tcsv", "The results as CSV"]],
  hardness: [["new", "Example", ".labex", "Made-up hardness, fatigue and creep data"], ["material", "Make a Material", ".mkmat", "A material of your own from every test result in this project"]],
  images: [["open", "Open an Image", ".iopen", "A micrograph: PNG, JPEG, BMP, WebP or GIF"], ["new", "Example", ".iex", "A made-up image with dark round particles"],
    ["export", "Particles to CSV", ".icsv", "Every particle found, as CSV"], ["del", "Remove", ".iforget", "Take the picture out of this project (Undo brings it back)"]],
  synth: [["image", "Measure It", ".stoimg", "Open the map's grey picture in image analysis, with its scale"], ["export", "Save as Picture", ".spng", "The map as a PNG picture"],
    ["export", "Save the Map (CSV)", ".scsv", "The map as CSV"], ["layout", "Orientation Map", ".sebsd", "Save as an orientation map that EBSD can open"]],
  xrdpatterns: [["open", "Open a Pattern", ".xopen", "A measured X-ray pattern"], ["new", "Example", ".xex", "A made-up pattern with known crystallite size and strain"]],
  xrdpeaks: [["open", "Open a Pattern", ".xopen", "A measured X-ray pattern"], ["export", "Peaks to CSV", ".xcsv", "The peaks found, as CSV"]],
  xrdphases: [["open", "Open a Structure", ".copen", "A crystal structure from a CIF file"], ["new", "Example", ".cex", "Rock salt, as a CIF file"], ["export", "Lines to CSV", ".ccsv", "The calculated lines, as CSV"]],
  xrdid: [["import", "Download the Pack", ".pdl", "The reference pack of inorganic structures, once"], ["open", "Import a Pack File", ".pim", "A pack file saved before"], ["new", "Example", ".pex", "A made-up pattern of corundum and quartz"]],
  ebsd: [["open", "Open a Map", ".eopen", "An .ang or .ctf orientation map"], ["new", "Example", ".eex", "A made-up map from the structure generator"],
    ["image", "Save as Picture", ".esave", "The map as a PNG picture"], ["del", "Remove", ".eforget", "Take the map out of this project (Undo brings it back)"]],
  dic: [["open", "Open a Field", ".dopen", "A displacement field: x, y, u and v"], ["new", "Example", ".dex", "A made-up displacement field"],
    ["image", "Save as Picture", ".dsave", "The strain map as a PNG picture"], ["del", "Remove", ".dforget", "Take the field out of this project (Undo brings it back)"]],
  bygrain: [["new", "Example", ".lex", "The EBSD example map with a made-up field over it"]],
  pourbaix: [["image", "Save as Picture", ".psave", "The diagram as a PNG picture"]],
  kinetics: [["new", "Example", ".kex", "Made-up mass gain against time"]],
  steel: [["material", "From the Library", ".hlib", "Take the composition of a library steel"], ["new", "Example", ".hex", "A typical 4140 steel"], ["export", "Jominy to CSV", ".hcsv", "The Jominy curve, as CSV"]],
  temper: [["export", "Curve to CSV", ".tcsv2", "Tempered hardness against temperature, as CSV"]],
};
ACTS.fatigue = ACTS.creep = ACTS.hardness;

/** What each page is for, in one line: Getting Started, the hint cards and the waiting cards (guide.tsx). */
export const DOES: Record<View, string> = {
  browse: "Find a material by family or by name; click it for its values.", datasheet: "Every value of a material, with its range and its source.",
  data: "Add your own materials, import a spreadsheet, open or save a database.", sources: "Where every value comes from.",
  setup: "Say what the part must do (function, constraints, objective), or pick a design goal.", charts: "Every material on a property chart; a design goal sets the chart and the selection line.",
  stages: "Limits, lines, boxes, shapes and families: the field narrows with each stage.", results: "The materials that pass, ranked; every other one says why it fails.",
  compare: "Two to six materials side by side, with a radar chart.", index: "A performance index of your own, from the function, constraint and objective.",
  report: "The selection as one document: requirements, stages, charts, shortlist and datasheets.",
  eco: "The parts of a product, its transport and use: energy and CO₂ by life phase, options compared, greener substitutes.",
  process: "Choose the material and describe the part: the processes that can make it, why the others cannot, and the cost.", processes: "Every process record.",
  micro: "The typical structure of every class of material.", images: "Open a micrograph, set the scale, and measure phase fraction, particles and grain size.",
  synth: "A grain structure made to order: size, shape, second phase, pores and texture.",
  elements: "The periodic table: properties, colour by a property, compositions.", calc: "A crystal structure: density, spacings, angles, X-ray lines and projections.",
  xrdpatterns: "Open a measured X-ray pattern, or try the example.", xrdpeaks: "Take off the background, find and fit the peaks; crystallite size and strain.",
  xrdphases: "Open a crystal structure from a CIF file and see its calculated pattern.", xrdid: "Match the pattern against the reference pack and accept its phases.",
  tensile: "Import tensile tests: modulus, proof stress, strength and elongation with statistics.", hardness: "Sets of hardness readings: mean, spread and interval.",
  fatigue: "S–N tests: Basquin's law and the fatigue strength.", creep: "Creep ruptures on a Larson–Miller plot.",
  ebsd: "Open an .ang or .ctf map, or try the example: orientation, phase and quality.", ebsdgrains: "Grains, boundaries, twins and Schmid factors from the map.",
  polefig: "Pole figures and inverse pole figures of the map.", dic: "Open a displacement field: every strain component, statistics and profiles.",
  bygrain: "The strain field over an EBSD map, grain by grain.", pourbaix: "The E–pH diagram of a metal in water, from referenced data.",
  galvanic: "Two metals in contact: which one corrodes, and how badly.", kinetics: "Mass change against time: the fitted law, the rate and the allowance.",
  steel: "A steel's composition: Ac1, Ac3, Ms and Bs, hardenability and its Jominy curve.", temper: "Tempering: the tempering parameter, equal-effect times and the hardness after tempering.",
};
