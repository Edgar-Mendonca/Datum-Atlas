//! Materials, properties, sources and databases (`data/*.json`, `.datdb`), and the selection
//! project (`.datlas`): property charts and selection stages.
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

pub const FORMAT: u32 = 1;

/// One property value: a range (low, high, source; optionally a typical value), a yes/no flag
/// or a rating, each with its source id. Stored as short arrays: `[2690, 2710, "mil5j"]`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(untagged)]
pub enum Val {
    RangeT(f64, f64, String, f64),
    Range(f64, f64, String),
    Flag(bool, String),
    Rating(String, String),
}

impl Val {
    pub fn range(&self) -> Option<(f64, f64)> {
        match self { Val::Range(a, b, _) | Val::RangeT(a, b, _, _) => Some((*a, *b)), _ => None }
    }
    pub fn src(&self) -> &str {
        match self { Val::Range(_, _, s) | Val::RangeT(_, _, s, _) | Val::Flag(_, s) | Val::Rating(_, s) => s }
    }
    pub fn flag(&self) -> Option<bool> {
        match self { Val::Flag(b, _) => Some(*b), _ => None }
    }
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Material {
    pub id: String,
    pub name: String,
    /// Family, class, subclass…: ["Metals", "Non-ferrous", "Aluminium alloys", "Wrought"].
    pub family: Vec<String>,
    pub syn: Vec<String>,
    /// Standard designations by system: UNS, EN, ASTM, ISO, JIS.
    pub des: BTreeMap<String, String>,
    pub props: BTreeMap<String, Val>,
    pub notes: String,
    pub uses: String,
    /// "draft" until every value has been checked against its source, then "checked".
    pub status: String,
    /// Properties whose values were checked against their source.
    pub checked: Vec<String>,
    /// Set when loaded from the user's own database (not saved).
    #[serde(skip_deserializing)]
    pub user: bool,
    /// The database another material comes from, when it is not built in or yours (not saved).
    #[serde(skip_deserializing, skip_serializing_if = "String::is_empty")]
    pub origin: String,
    /// A typical chemical composition (steels and cast irons first), with its source.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub comp: Option<Composition>,
}

/// A chemical composition in weight per cent: each element's [low, high] (low 0 where the source
/// gives only a maximum). Elements a source does not give are gaps, never zero; iron is the balance.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Composition {
    pub wt: BTreeMap<String, [f64; 2]>,
    pub src: String,
    pub note: String,
}

/// Where values come from. `kind`: handbook, government, open-dataset, datasheet, textbook-typical,
/// estimate, user.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Source {
    pub id: String,
    pub title: String,
    pub author: String,
    pub publisher: String,
    pub year: String,
    pub url: String,
    pub licence: String,
    pub kind: String,
    pub note: String,
}

/// A database file: the built-in data (`data/*.json`) or a user's `.datdb`.
/// The origin of a material taken from a project's kept copy.
pub const KEPT: &str = "Kept in this project";

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Database {
    pub format: u32,
    pub name: String,
    pub sources: Vec<Source>,
    pub materials: Vec<Material>,
}
impl Database {
    pub fn is_empty(&self) -> bool { self.materials.is_empty() && self.sources.is_empty() }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Property {
    pub key: &'static str,
    pub name: &'static str,
    pub sym: &'static str,
    pub group: &'static str,
    pub unit: &'static str,
    /// range, flag or rating.
    pub kind: &'static str,
    /// Charts use a log axis by default.
    pub log: bool,
    pub about: &'static str,
}

const fn p(key: &'static str, name: &'static str, sym: &'static str, group: &'static str, unit: &'static str, log: bool, about: &'static str) -> Property {
    Property { key, name, sym, group, unit, kind: "range", log, about }
}
const fn f(key: &'static str, name: &'static str, group: &'static str, about: &'static str) -> Property {
    Property { key, name, sym: "", group, unit: "", kind: "flag", log: false, about }
}
const fn r(key: &'static str, name: &'static str, group: &'static str, about: &'static str) -> Property {
    Property { key, name, sym: "", group, unit: "", kind: "rating", log: false, about }
}

/// The property list, in datasheet order. Values are stored in these units (SI-based).
pub const PROPS: &[Property] = &[
    p("rho", "Density", "ρ", "General", "kg/m³", true, "Mass per unit volume."),
    p("price", "Price", "Cm", "General", "USD/kg", true, "Typical bulk price per kilogram (the year is in the source)."),
    p("E", "Young's modulus", "E", "Mechanical", "GPa", true, "Stiffness in tension: stress divided by elastic strain."),
    p("G", "Shear modulus", "G", "Mechanical", "GPa", true, "Stiffness in shear."),
    p("nu", "Poisson's ratio", "ν", "Mechanical", "", false, "Lateral contraction divided by axial strain."),
    p("sy", "Yield strength (elastic limit)", "σy", "Mechanical", "MPa", true, "Stress at which permanent deformation starts (0.2 % proof stress for metals)."),
    p("ts", "Tensile strength", "σts", "Mechanical", "MPa", true, "Highest nominal stress in a tensile test (flexural strength for brittle materials, see the notes)."),
    p("sc", "Compressive strength", "σc", "Mechanical", "MPa", true, "Failure stress in compression; the strength that matters for ceramics, stone and concrete."),
    p("elong", "Elongation", "ε", "Mechanical", "% strain", true, "Strain at fracture in a tensile test: a measure of ductility."),
    p("hv", "Hardness (Vickers)", "H", "Mechanical", "HV", true, "Resistance to indentation."),
    p("fat", "Fatigue strength at 10⁷ cycles", "σe", "Mechanical", "MPa", true, "Stress amplitude a part survives for ten million cycles."),
    p("kic", "Fracture toughness", "KIc", "Mechanical", "MPa·m½", true, "Resistance to the growth of a crack."),
    p("eta", "Loss coefficient", "η", "Mechanical", "", true, "Fraction of vibration energy lost per cycle (damping)."),
    p("tm", "Melting point", "Tm", "Thermal", "°C", false, "Melting temperature (or the solidus for alloys)."),
    p("tg", "Glass temperature", "Tg", "Thermal", "°C", false, "Where an amorphous polymer or glass turns from glassy to rubbery."),
    p("tmax", "Max service temperature", "Tmax", "Thermal", "°C", false, "Highest temperature for long use without unacceptable loss of properties."),
    p("tmin", "Min service temperature", "Tmin", "Thermal", "°C", false, "Lowest temperature for use without becoming brittle."),
    p("lam", "Thermal conductivity", "λ", "Thermal", "W/(m·K)", true, "Rate of heat flow through the material."),
    p("alpha", "Thermal expansion", "α", "Thermal", "µstrain/°C", true, "Strain per degree of temperature change (10⁻⁶/°C)."),
    p("cp", "Specific heat", "cp", "Thermal", "J/(kg·K)", true, "Energy to heat one kilogram by one degree."),
    p("res", "Electrical resistivity", "ρe", "Electrical", "µΩ·cm", true, "Resistance to electrical current."),
    p("eps", "Dielectric constant", "εr", "Electrical", "", true, "Relative permittivity."),
    r("transp", "Transparency", "Optical", "Opaque, translucent, transparent or optical quality."),
    r("water", "Durability: fresh water", "Durability", "Resistance to fresh water."),
    r("acids", "Durability: weak acids", "Durability", "Resistance to weak acids."),
    r("alkalis", "Durability: weak alkalis", "Durability", "Resistance to weak alkalis."),
    r("uv", "Durability: UV light", "Durability", "Resistance to sunlight and UV."),
    r("flam", "Fire resistance", "Durability", "How well it resists burning: Excellent does not burn, Poor burns readily."),
    r("cast", "Castability", "Processing", "How well it casts."),
    r("mach", "Machinability", "Processing", "How easily it is machined."),
    r("weld", "Weldability", "Processing", "How well it welds."),
    p("co2", "CO₂ footprint, primary production", "CO₂", "Eco", "kg/kg", true, "Carbon dioxide (equivalent) released to make one kilogram from raw materials."),
    p("ee", "Embodied energy, primary production", "Hm", "Eco", "MJ/kg", true, "Energy used to make one kilogram from raw materials."),
    f("recyclable", "Recyclable", "Eco", "Can be recycled into the same kind of material."),
    p("rc_ee", "Embodied energy, recycling", "Hrc", "Eco", "MJ/kg", true, "Energy to make one kilogram from recycled material (scrap or cullet)."),
    p("rc_co2", "CO₂ footprint, recycling", "CO₂rc", "Eco", "kg/kg", true, "CO₂ (equivalent) released to make one kilogram from recycled material."),
    p("rc_frac", "Recycled fraction in current supply", "frc", "Eco", "%", false, "The share of today's supply that is recycled material."),
    p("hc", "Heat of combustion", "Hc", "Eco", "MJ/kg", false, "Heat released by burning one kilogram (higher heating value): what energy recovery can win back."),
    p("co2_comb", "Combustion CO₂", "CO₂c", "Eco", "kg/kg", false, "CO₂ released by burning one kilogram, from its carbon content. For wood and other natural materials this carbon is biogenic; it is counted, not netted out."),
    f("downcycle", "Downcyclable", "Eco", "Can be reused as a lower-grade material: filler, aggregate, crumb or board."),
    f("combust", "Combustible for energy recovery", "Eco", "Burns cleanly enough to recover its heat at end of life."),
    f("biodeg", "Biodegradable", "Eco", "Breaks down biologically (industrial composting for the bio-based polymers)."),
    p("cv", "Price per volume", "Cₘρ", "Derived", "USD/m³", true, "Price × density: what a cubic metre costs. Used by the minimum-cost indices."),
    p("co2v", "CO₂ per volume", "CO₂ρ", "Derived", "kg CO₂/m³", true, "CO₂ footprint × density. Used by the minimum-carbon indices."),
    p("eev", "Embodied energy per volume", "Hₘρ", "Derived", "MJ/m³", true, "Embodied energy × density."),
    p("es", "Specific stiffness", "E/ρ", "Derived", "GPa/(Mg/m³)", true, "Young's modulus ÷ density: stiffness per weight (the index of a light, stiff tie)."),
    p("ss", "Specific strength", "σy/ρ", "Derived", "MPa/(Mg/m³)", true, "Yield strength ÷ density: strength per weight (the index of a light, strong tie)."),
    p("diff", "Thermal diffusivity", "a", "Derived", "mm²/s", true, "λ/(ρ cₚ): how fast heat spreads through the material."),
    p("shock", "Thermal shock resistance", "ΔT", "Derived", "°C (jump)", true, "σts/(Eα): the largest sudden temperature change before a constrained surface cracks (an estimate)."),
];

pub const FAMILIES: &[&str] = &["Metals", "Polymers", "Elastomers", "Ceramics and glasses", "Composites", "Foams", "Natural materials"];
pub const RATINGS: &[&str] = &["Unacceptable", "Poor", "Acceptable", "Good", "Excellent"];

pub fn prop(key: &str) -> Option<&'static Property> {
    PROPS.iter().find(|p| p.key == key)
}

// ---------------- the selection project (.datlas) ----------------

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Project {
    pub format: u32,
    pub name: String,
    /// What the part must do, for the report.
    pub notes: String,
    pub charts: Vec<Chart>,
    pub stages: Stages,
    pub next_id: u32,
    /// Window settings saved with the file (page setup, open chart…).
    pub ui: serde_json::Value,
    /// Your own properties: formulas of other properties, usable in charts, limits and ranking.
    pub formulas: Vec<Formula>,
    /// The materials side by side on the Compare page (up to six), and the radar chart's properties.
    pub compare: Vec<String>,
    pub radar: Vec<String>,
    /// The eco audit: design options with their parts, transport, use and end of life.
    pub eco: crate::eco::Eco,
    /// Process selection: the part to make (material, mass, section, shape, tolerance, batch…).
    pub process: crate::process::ProcSel,
    /// Tensile tests: specimens with their curves, and the modulus window.
    pub tensile: crate::tensile::Tensile,
    /// Hardness, fatigue and creep tests.
    pub lab: crate::lab::Lab,
    /// Research work kept with the project: the micrograph, the EBSD map and the DIC field, with their settings.
    pub research: crate::research::Research,
    /// Materials from other databases (.datdb) that the project uses, as they were when it was saved,
    /// with their sources: the project opens with the same data when that database is closed or changed.
    #[serde(skip_serializing_if = "Database::is_empty")]
    pub kept: Database,
}

/// A property of your own: a formula of other properties (`[E]^0.5/[rho]`), saved with the
/// project. Its key is "f:" + its name.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Formula {
    pub name: String,
    pub expr: String,
    pub unit: String,
    /// Plot it on a log axis by default.
    pub log: bool,
}

impl Formula {
    pub fn key(&self) -> String { format!("f:{}", self.name) }
}

/// The name of a property key: a built-in property's name, or a formula's name.
pub fn pname(k: &str) -> String {
    prop(k).map_or_else(|| k.strip_prefix("f:").unwrap_or("?").to_string(), |p| p.name.to_string())
}

impl Default for Project {
    fn default() -> Self {
        Self { format: FORMAT, name: "Selection1".into(), notes: String::new(), charts: vec![], stages: Stages::default(), next_id: 1, ui: serde_json::json!({}), formulas: vec![], compare: vec![], radar: vec![], eco: crate::eco::Eco::default(), process: crate::process::ProcSel::default(), tensile: crate::tensile::Tensile::default(), lab: crate::lab::Lab::default(), research: Default::default(), kept: Database::default() }
    }
}

/// A property chart: two properties, their scales, and an optional selection on it.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Chart {
    pub id: u32,
    pub name: String,
    pub x: String,
    pub y: String,
    pub log_x: bool,
    pub log_y: bool,
    /// Envelopes around "family" or "class", or "none".
    pub hull: String,
    pub labels: bool,
    /// Families hidden on this chart.
    pub hidden: Vec<String>,
    /// Slopes of the guide lines shown (e.g. 1, 2, 3).
    pub guides: Vec<f64>,
    /// Selections on this chart: lines, boxes and polygons. A material passes the chart when it
    /// passes every one (two lines facing each other make a band).
    pub sels: Vec<ChartSel>,
    /// Files saved before 0.2.0 hold one selection here; it is moved into `sels` and never written.
    #[serde(skip_serializing)]
    pub select: Option<ChartSel>,
    /// The design goal that set the axes and the line ("" when exploring).
    pub goal: String,
    /// "bubble" (two properties) or "bar" (the y property for every material).
    pub kind: String,
    /// Label the five best materials by the ranking.
    pub best: bool,
    /// "classic" (family colours), "publication" (finer, for papers) or "mono" (greys and dashes, for print).
    pub style: String,
    /// Labels moved by hand: material id → offset from its bubble, in pixels.
    pub moved: BTreeMap<String, [f64; 2]>,
}

impl Default for Chart {
    fn default() -> Self {
        Self { id: 0, name: String::new(), x: "rho".into(), y: "E".into(), log_x: true, log_y: true, hull: "family".into(), labels: false, hidden: vec![], guides: vec![], sels: vec![], select: None, goal: String::new(), kind: "bubble".into(), best: false, style: "classic".into(), moved: BTreeMap::new() }
    }
}

/// A chart selection: materials above (or below) a line of slope `slope` through (x, y), inside a
/// box, or inside a polygon. Points are values in stored units.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub enum ChartSel {
    Line { slope: f64, x: f64, y: f64, above: bool },
    Box { x0: f64, x1: f64, y0: f64, y1: f64 },
    Poly { pts: Vec<[f64; 2]> },
}

impl ChartSel {
    /// Every number in it is finite (and a polygon has at least three corners).
    pub fn valid(&self) -> bool {
        match self {
            ChartSel::Line { slope, x, y, .. } => slope.is_finite() && x.is_finite() && y.is_finite(),
            ChartSel::Box { x0, x1, y0, y1 } => [x0, x1, y0, y1].iter().all(|v| v.is_finite()),
            ChartSel::Poly { pts } => pts.len() >= 3 && pts.iter().flatten().all(|v| v.is_finite()),
        }
    }
}

/// One part of a weighted ranking: a property, its weight, and whether high values are better.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Weight {
    pub prop: String,
    pub w: f64,
    pub high: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Stages {
    pub limits: Vec<Limit>,
    /// Tree stage: family paths left out ("Metals" or "Metals › Ferrous").
    pub exclude: Vec<String>,
    /// "mean": a range passes on its mean (geometric for log properties); "all": the whole range must pass.
    pub rule: String,
    /// "fail": materials without the value fail; "flag": they pass, marked "no data".
    pub missing: String,
    /// Which values selection uses: "all"; "sourced" (sourced and verified values only); "verified"
    /// (only values checked against their source). The others count as missing.
    pub quality: String,
    /// The chart whose index line ranks the results (0: the first chart with a line), and which of
    /// its lines.
    pub rank_chart: u32,
    pub rank_line: usize,
    /// "line": rank by the index of that line; "weighted": by the weighted properties below.
    pub ranking: String,
    pub weights: Vec<Weight>,
}

impl Default for Stages {
    fn default() -> Self {
        Self { limits: vec![], exclude: vec![], rule: "mean".into(), missing: "fail".into(), quality: "all".into(), rank_chart: 0, rank_line: 0, ranking: "line".into(), weights: vec![] }
    }
}

/// A limit: min and/or max for a range property, or a required yes/no, or a lowest rating.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Limit {
    pub prop: String,
    pub min: Option<f64>,
    pub max: Option<f64>,
    pub flag: Option<bool>,
    pub rating: Option<String>,
    /// Added by a design goal (a new goal replaces these, never your own limits).
    pub goal: bool,
}

impl Project {
    pub fn new(name: &str) -> Self {
        Self { name: name.into(), ..Default::default() }
    }
    pub fn chart(&self, id: u32) -> Option<&Chart> {
        self.charts.iter().find(|c| c.id == id)
    }
    pub fn take_id(&mut self) -> u32 {
        let id = self.next_id.max(1);
        self.next_id = id + 1;
        id
    }
    pub fn add_chart(&mut self, mut c: Chart) -> u32 {
        c.id = self.take_id();
        if c.name.is_empty() {
            c.name = chart_name(&c);
        }
        let id = c.id;
        self.charts.push(c);
        id
    }
    /// Mends a damaged or hand-edited project, and says what it changed (audit A17).
    pub fn normalize(&mut self) -> Vec<String> {
        let mut said = vec![];
        let (nf, nl, nw, ns): (usize, usize, usize, usize) = (self.formulas.len(), self.stages.limits.len(), self.stages.weights.len(), self.charts.iter().map(|c| c.sels.len() + usize::from(c.select.is_some())).sum());
        let (eco0, proc0) = (self.eco.clone(), self.process.clone());
        let top = self.charts.iter().map(|c| c.id).max().unwrap_or(0);
        self.next_id = self.next_id.max(top + 1);
        // Formulas that do not parse (a damaged or hand-edited file) are left out, in order, so a
        // formula may only use the ones before it.
        let mut extra: Vec<(String, String)> = vec![];
        self.formulas.retain(|f| {
            let ok = !f.name.trim().is_empty() && crate::formula::key_of(&f.name, &extra).is_none() && crate::formula::parse(&f.expr, &extra).is_ok();
            if ok { extra.push((f.key(), f.name.clone())) }
            ok
        });
        let mine: Vec<String> = self.formulas.iter().map(Formula::key).collect();
        let known = |k: &str| prop(k).is_some() || mine.iter().any(|f| f == k);
        self.stages.limits.retain(|l| known(&l.prop));
        let mut axes = 0;
        for c in &mut self.charts {
            if !known(&c.x) { c.x = "rho".into(); axes += 1 }
            if !known(&c.y) { c.y = "E".into(); axes += 1 }
            c.guides.retain(|s| s.is_finite());
            if let Some(s) = c.select.take() { if c.sels.is_empty() { c.sels.push(s) } }
            if !["classic", "publication", "mono"].contains(&c.style.as_str()) { c.style = "classic".into(); }
            c.moved.retain(|_, v| v.iter().all(|x| x.is_finite() && x.abs() < 5000.0));
            c.sels.retain(ChartSel::valid);
        }
        self.stages.weights.retain(|w| known(&w.prop) && w.w.is_finite() && w.w > 0.0);
        self.eco.normalize();
        self.process.normalize();
        let lost = |n0: usize, n: usize, what: &str| (n0 > n).then(|| format!("{} {what} could not be read and {} left out.", n0 - n, if n0 - n == 1 { "was" } else { "were" }));
        said.extend(lost(nf, self.formulas.len(), "formula properties"));
        said.extend(lost(nl, self.stages.limits.len(), "limits"));
        said.extend(lost(nw, self.stages.weights.len(), "ranking weights"));
        said.extend(lost(ns, self.charts.iter().map(|c| c.sels.len()).sum(), "chart selections"));
        if axes > 0 { said.push(format!("{axes} chart axes named a property that does not exist and were set back to density or Young's modulus.")) }
        if self.eco != eco0 { said.push("Some eco audit values were out of range or unknown and were set back to defaults.".into()) }
        if self.process != proc0 { said.push("Some process selection values were out of range or unknown and were set back to defaults.".into()) }
        said
    }
    /// The material ids the project refers to: Compare, the eco audit's parts, the process material.
    pub fn material_refs(&mut self) -> Vec<&mut String> {
        let mut out: Vec<&mut String> = self.compare.iter_mut().collect();
        for o in &mut self.eco.options { out.extend(o.parts.iter_mut().map(|p| &mut p.material)); }
        out.push(&mut self.process.material);
        out
    }
    /// Keeps a copy of every material from another database that the project uses (and its sources),
    /// so it opens with the same data later (audit A06). Called before saving.
    pub fn keep_used(&mut self, db: &crate::db::Db) {
        let ids: Vec<String> = self.material_refs().into_iter().map(|s| s.clone()).filter(|s| crate::db::is_other(s)).collect();
        let mut kept = Database { format: self.kept.format, name: "Kept in this project".into(), ..Default::default() };
        for id in ids {
            if kept.materials.iter().any(|m| m.id == id) { continue }
            let m = db.get(&id).cloned().or_else(|| self.kept.materials.iter().find(|m| m.id == id).cloned());
            if let Some(m) = m {
                for v in m.props.values() { if !kept.sources.iter().any(|s| s.id == v.src()) { if let Some(s) = db.sources.iter().chain(&self.kept.sources).find(|s| s.id == v.src()) { kept.sources.push(s.clone()) } } }
                kept.materials.push(m);
            }
        }
        self.kept = kept;
    }
    /// Opening: references made before 0.3.34 named another database by its place in the list
    /// ("d1:", "d2:"); they are moved to that database's stable tag, and said so.
    pub fn migrate_refs(&mut self, db: &crate::db::Db) -> Vec<String> {
        let mut moved = 0;
        for r in self.material_refs() {
            let Some((p, rest)) = r.split_once(':') else { continue };
            let Some(n) = p.strip_prefix('d').and_then(|n| n.parse::<usize>().ok()).filter(|n| *n >= 1 && p.len() < 4) else { continue };
            if let Some(tag) = db.others.get(n - 1) { *r = format!("{tag}{rest}"); moved += 1 }
        }
        if moved > 0 { vec![format!("{moved} references to opened databases were made by their place in the list (before 0.3.34) and now use each database's own tag: check that they point at the materials you meant.")] } else { vec![] }
    }
    /// Notes on the kept materials against the databases open now (without the kept copies): a database
    /// not open (the copy is used), or a material changed since the project was saved (the database is used).
    pub fn kept_notes(&self, db: &crate::db::Db) -> Vec<String> {
        self.kept.materials.iter().filter_map(|k| match db.get(&k.id) {
            None => Some(format!("{}: its database is not open, so the copy kept in this project is used.", k.name)),
            Some(now) if now.props != k.props => Some(format!("{} has changed in its database since this project was saved; the database as it is now is used.", k.name)),
            _ => None,
        }).collect()
    }
    /// The project without the packed research data, for the window.
    pub fn lite(&self) -> Self { Self { research: self.research.lite(), ..self.clone() } }
    pub fn from_json(text: &str) -> Result<Self, String> { Self::from_json_report(text).map(|x| x.0) }
    /// The project, and what was mended on reading it.
    pub fn from_json_report(text: &str) -> Result<(Self, Vec<String>), String> {
        let mut p: Project = serde_json::from_str(text).map_err(|e| e.to_string())?;
        if p.format > FORMAT {
            return Err("it was saved by a newer Datum Atlas; update the app to open it".into());
        }
        p.format = FORMAT;
        let said = p.normalize();
        Ok((p, said))
    }
}

/// "Young's modulus vs Density".
pub fn chart_name(c: &Chart) -> String {
    if c.kind == "bar" { return pname(&c.y); }
    format!("{} vs {}", pname(&c.y), pname(&c.x))
}
