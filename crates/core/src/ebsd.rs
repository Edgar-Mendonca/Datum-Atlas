//! EBSD orientation maps: read the common text exports (`.ang`, `.ctf`) and Datum Atlas's own
//! orientation map text, put the points on a square grid, and draw maps: orientation (IPF colour of
//! a sample direction), phase, and pattern quality or confidence. Unindexed points stay empty.
use crate::{image::b64_encode, orient};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Phase { pub name: String, pub crystal: String }

/// A map on a rectangular grid: `step` along x and `ystep` along y (µm), from the origin (x0, y0) of
/// the file. Per point: Bunge Euler angles (degrees), phase (0 = not indexed), quality (image quality or
/// band contrast) and confidence (confidence index or 1/MAD), NaN when absent. A phase whose crystal
/// symmetry is not known has `crystal` empty: its points are shown, but no crystal result is worked out.
#[derive(Debug, Clone, Default)]
pub struct Ebsd {
    pub name: String, pub format: String, pub w: usize, pub h: usize, pub step: f64, pub ystep: f64, pub x0: f64, pub y0: f64,
    pub euler: Vec<[f32; 3]>, pub phase: Vec<u8>, pub quality: Vec<f32>, pub conf: Vec<f32>,
    pub phases: Vec<Phase>, pub quality_name: String, pub conf_name: String, pub notes: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Summary { pub name: String, pub format: String, pub w: usize, pub h: usize, pub step: f64, pub ystep: f64, pub points: usize, pub indexed: f64,
    pub phases: Vec<(Phase, f64)>, pub quality_name: String, pub conf_name: String, pub notes: Vec<String> }

pub const MAX_POINTS: usize = 6_000_000;

fn laue(code: &str) -> &'static str { match code.trim() { "11" | "43" | "432" | "m-3m" | "m3m" | "cubic" => "cubic", "9" | "62" | "6" | "622" | "6/mmm" | "hex" | "hexagonal" => "hex", _ => "" } }

/// Read an export. `name` is the file name (its extension picks the format when the text does not).
pub fn parse(text: &str, name: &str) -> Result<Ebsd, String> {
    let low = name.to_lowercase();
    let ctf = low.ends_with(".ctf") || text.lines().take(3).any(|l| l.starts_with("Channel Text File"));
    let ours = text.starts_with("# Datum Atlas orientation map");
    let mut phases: Vec<Phase> = vec![];
    let mut pts: Vec<(f64, f64, [f32; 3], u8, f32, f32)> = vec![];
    let mut notes = vec![];
    let (mut step, mut ystep) = (0.0, 0.0);
    let (format, qn, cn);
    let num = |s: &str| s.trim().parse::<f64>().ok();
    // A data row: every cell a number, else the row is skipped (dropping a cell would shift the columns).
    let mut bad = 0usize;
    let mut row = |cells: &mut dyn Iterator<Item = &str>| -> Option<Vec<f64>> { let v: Option<Vec<f64>> = cells.filter(|c| !c.trim().is_empty()).map(|c| c.trim().parse::<f64>().ok()).collect(); if v.is_none() { bad += 1 } v };
    if ctf {
        (format, qn, cn) = ("ctf", "Band contrast", "Band slope");
        let mut lines = text.lines();
        let mut nph = 0;
        for l in lines.by_ref() {
            let f: Vec<&str> = l.split('\t').collect();
            match f[0].trim() {
                "XStep" => step = f.get(1).and_then(|v| num(v)).unwrap_or(0.0),
                "YStep" => ystep = f.get(1).and_then(|v| num(v)).unwrap_or(0.0),
                "Phases" => nph = f.get(1).and_then(|v| v.trim().parse().ok()).unwrap_or(0),
                "Phase" if f.len() > 3 && f[1].trim() == "X" => break,
                _ if nph > phases.len() && f.len() >= 4 && f[0].contains(';') => phases.push(Phase { name: f[2].trim().into(), crystal: laue(f[3]).into() }),
                _ => {}
            }
        }
        for l in lines {
            if l.trim().is_empty() { continue }
            let Some(f) = row(&mut l.split('\t')) else { continue };
            if f.len() < 9 { continue }
            let ph = f[0] as u8;
            pts.push((f[1], f[2], [f[5] as f32, f[6] as f32, f[7] as f32], if f[4] != 0.0 { 0 } else { ph }, f.get(9).copied().unwrap_or(f64::NAN) as f32, f.get(10).copied().unwrap_or(f64::NAN) as f32));
            if pts.len() > MAX_POINTS { return Err(format!("More than {} million points.", MAX_POINTS / 1_000_000)) }
        }
    } else if ours {
        (format, qn, cn) = ("datum", "", "");
        let mut crystal = "cubic".to_string();
        for l in text.lines() {
            if let Some(r) = l.strip_prefix('#') {
                let r = r.trim();
                if let Some(c) = r.strip_prefix("crystal") { crystal = laue(c).to_string() }
                if let Some(s) = r.strip_prefix("step") { step = num(s).unwrap_or(0.0) }
                continue;
            }
            if l.trim().is_empty() { continue }
            let Some(f) = row(&mut l.split_whitespace()) else { continue };
            if f.len() < 6 { continue }
            pts.push((f[0], f[1], [f[2] as f32, f[3] as f32, f[4] as f32], f[5] as u8, f32::NAN, f32::NAN));
            if pts.len() > MAX_POINTS { return Err(format!("More than {} million points.", MAX_POINTS / 1_000_000)) }
        }
        let n = pts.iter().map(|p| p.3).max().unwrap_or(1).max(1);
        phases = (1..=n).map(|k| Phase { name: format!("Phase {k}"), crystal: crystal.clone() }).collect();
        ystep = step;
    } else {
        (format, qn, cn) = ("ang", "Image quality", "Confidence index");
        let mut hexgrid = false;
        for l in text.lines() {
            if let Some(r) = l.strip_prefix('#') {
                let r = r.trim();
                let (k, v) = r.split_once(|c: char| c == ':' || c.is_whitespace()).unwrap_or((r, ""));
                match k.trim().to_lowercase().as_str() {
                    "phase" => phases.push(Phase { name: String::new(), crystal: String::new() }),
                    "materialname" => if let Some(p) = phases.last_mut() { p.name = v.trim().into() },
                    "symmetry" => if let Some(p) = phases.last_mut() { p.crystal = laue(v).into() },
                    "xstep" => step = num(v).unwrap_or(0.0),
                    "ystep" => ystep = num(v).unwrap_or(0.0),
                    "grid" => hexgrid = v.to_lowercase().contains("hex"),
                    _ => {}
                }
                continue;
            }
            if l.trim().is_empty() { continue }
            let Some(f) = row(&mut l.split_whitespace()) else { continue };
            if f.len() < 8 { continue }
            let e = [f[0].to_degrees() as f32, f[1].to_degrees() as f32, f[2].to_degrees() as f32];
            let unindexed = f[6] < 0.0 || (f[0] > 12.0 && f[1] > 12.0);
            let ph = if unindexed { 0 } else { (f[7] as u8).max(1) };
            pts.push((f[3], f[4], e, ph, f[5] as f32, f[6] as f32));
            if pts.len() > MAX_POINTS { return Err(format!("More than {} million points.", MAX_POINTS / 1_000_000)) }
        }
        if hexgrid { notes.push("The map is on a hexagonal grid; it is put on a rectangular grid of the same steps, alternate rows shifted by half a step (neighbours and boundaries are those of the rectangular grid).".into()) }
        if phases.is_empty() { phases.push(Phase { name: "Phase 1".into(), crystal: String::new() }) }
    }
    if bad > 0 { notes.push(format!("{bad} rows had a cell that is not a number and were skipped.")) }
    if pts.len() < 4 { return Err("No map points found: is this an EBSD text export (.ang, .ctf) or a Datum Atlas orientation map?".into()) }
    for (k, p) in phases.iter_mut().enumerate() {
        if p.name.is_empty() { p.name = format!("Phase {}", k + 1) }
        if p.crystal.is_empty() { notes.push(format!("{}: its crystal symmetry is not given, or is neither cubic nor hexagonal. Its points are shown, but no orientation colours, grains, boundaries, misorientation, Schmid factors or pole figures are worked out for it.", p.name)) }
    }
    // The grid: the step from the header, else the smallest spacing seen.
    let (xmin, ymin) = pts.iter().fold((f64::MAX, f64::MAX), |a, p| (a.0.min(p.0), a.1.min(p.1)));
    let (xmax, ymax) = pts.iter().fold((f64::MIN, f64::MIN), |a, p| (a.0.max(p.0), a.1.max(p.1)));
    if step.is_nan() || step <= 0.0 { let mut xs: Vec<f64> = pts.iter().take(5000).map(|p| p.0).collect(); xs.sort_by(f64::total_cmp); step = xs.windows(2).map(|w| w[1] - w[0]).filter(|d| *d > 1e-9).fold(f64::MAX, f64::min); }
    if !(step.is_finite() && step > 0.0) { return Err("The step between points could not be found.".into()) }
    if ystep.is_nan() || ystep <= 0.0 { ystep = step }
    let (wf, hf) = (((xmax - xmin) / step).round() + 1.0, ((ymax - ymin) / ystep).round() + 1.0);
    if !(wf.is_finite() && hf.is_finite() && wf * hf <= (MAX_POINTS * 2) as f64) { return Err("The map's grid is too large.".into()) }
    let (w, h) = (wf as usize, hf as usize);
    if !(w.checked_mul(h).is_some_and(|n| n <= MAX_POINTS * 2)) || !(xmax - xmin).is_finite() || !(ymax - ymin).is_finite() { return Err("The map's grid is too large.".into()) }
    let mut m = Ebsd { name: name.into(), format: format.into(), w, h, step, ystep, x0: xmin, y0: ymin, euler: vec![[0.0; 3]; w * h], phase: vec![0; w * h], quality: vec![f32::NAN; w * h], conf: vec![f32::NAN; w * h], phases, quality_name: qn.into(), conf_name: cn.into(), notes };
    let np = m.phases.len() as u8;
    let mut seen = vec![false; w * h];
    let mut dup = 0usize;
    for p in &pts {
        let (i, j) = (((p.0 - xmin) / step).round() as usize, ((p.1 - ymin) / ystep).round() as usize);
        if i >= w || j >= h { continue }
        let k = j * w + i;
        if std::mem::replace(&mut seen[k], true) { dup += 1 }
        m.euler[k] = p.2;
        m.phase[k] = if p.3 > np { 0 } else { p.3 };
        m.quality[k] = p.4;
        m.conf[k] = p.5;
    }
    if dup > 0 { m.notes.push(format!("{dup} points fell on the same grid place as another; the later one is kept.")) }
    if (step - ystep).abs() > 1e-9 * step { m.notes.push(format!("The steps differ: {} µm along x, {} µm along y; areas and boundary lengths use both.", crate::units::fmt(step), crate::units::fmt(ystep))) }
    Ok(m)
}

/// A made-up map (named so): the structure generator's two-phase, part-Goss map as an orientation map.
pub fn example() -> Result<Ebsd, String> {
    let q = crate::synth::Ask { w: 320, h: 240, step: 0.5, size: 12.0, texture: "goss".into(), share: 0.5, phase2: 0.2, ..Default::default() };
    let mut m = parse(&crate::synth::ebsd_text(&q)?, "Example (made-up map)")?;
    m.notes.push("A made-up map from the structure generator: two cubic phases, half the grains near Goss.".into());
    Ok(m)
}

impl Ebsd {
    pub fn summary(&self) -> Summary {
        let n = (self.w * self.h) as f64;
        let idx = self.phase.iter().filter(|&&p| p > 0).count() as f64;
        Summary { name: self.name.clone(), format: self.format.clone(), w: self.w, h: self.h, step: self.step, ystep: self.ystep, points: self.w * self.h, indexed: idx / n * 100.0,
            phases: self.phases.iter().enumerate().map(|(k, p)| (p.clone(), self.phase.iter().filter(|&&q| q as usize == k + 1).count() as f64 / n * 100.0)).collect(),
            quality_name: self.quality_name.clone(), conf_name: self.conf_name.clone(), notes: self.notes.clone() }
    }
    /// The phase's crystal symmetry: "cubic", "hex", or "" when not known.
    pub fn crystal(&self, ph: u8) -> &str { if ph == 0 { return "" } self.phases.get(ph as usize - 1).map_or("", |p| p.crystal.as_str()) }
    pub fn g(&self, k: usize) -> orient::M3 { orient::from_euler(self.euler[k].map(|v| v as f64)) }
    /// A map as RGB bytes (base64): "ipf" (of sample direction `dir`: x, y or z), "phase", "quality" or "confidence".
    pub fn draw(&self, kind: &str, dir: &str) -> Result<String, String> {
        let s = match dir { "x" => [1.0, 0.0, 0.0], "y" => [0.0, 1.0, 0.0], _ => [0.0, 0.0, 1.0] };
        const PAL: [[u8; 3]; 6] = [[108, 74, 182], [242, 178, 51], [0, 158, 115], [213, 94, 0], [0, 114, 178], [204, 121, 167]];
        let grey = |v: &Vec<f32>| { let (lo, hi) = v.iter().filter(|x| x.is_finite()).fold((f32::MAX, f32::MIN), |a, &x| (a.0.min(x), a.1.max(x))); move |x: f32| if x.is_finite() && hi > lo { (((x - lo) / (hi - lo)) * 255.0) as u8 } else { 0 } };
        let (gq, gc) = (grey(&self.quality), grey(&self.conf));
        if (kind == "quality" && self.quality.iter().all(|x| !x.is_finite())) || (kind == "confidence" && self.conf.iter().all(|x| !x.is_finite())) { return Err("This map has no such column.".into()) }
        let mut out = Vec::with_capacity(self.w * self.h * 3);
        for k in 0..self.w * self.h {
            let ph = self.phase[k];
            let c = match kind {
                "quality" => [gq(self.quality[k]); 3],
                "confidence" => [gc(self.conf[k]); 3],
                _ if ph == 0 => [0, 0, 0],
                "phase" => PAL[(ph as usize - 1) % PAL.len()],
                _ if self.crystal(ph).is_empty() => [128, 128, 128],
                _ => orient::ipf(&self.g(k), s, self.crystal(ph)),
            };
            out.extend_from_slice(&c);
        }
        Ok(b64_encode(&out))
    }
}

/// Settings for grains and the maps that follow from them.
#[derive(Debug, Clone, serde::Deserialize)]
#[serde(default)]
pub struct GrainAsk {
    /// Neighbouring points closer than this (degrees) are in the same grain.
    pub tol: f64,
    /// Smallest grain, in points; smaller ones are counted as not indexed.
    pub min: usize,
    /// Low-angle boundaries start here (degrees); high-angle at `tol`… the usual 15°.
    pub low: f64,
    /// Load direction for Schmid factors: x, y or z.
    pub load: String,
    /// Slip systems for cubic phases: "fcc" or "bcc"; hexagonal phases use basal and prismatic <a>.
    pub slip: String,
}
impl Default for GrainAsk { fn default() -> Self { GrainAsk { tol: 10.0, min: 5, low: 2.0, load: "x".into(), slip: "fcc".into() } } }

#[derive(Debug, Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GrainOut {
    pub grains: usize, pub inside: usize, pub mean_ecd: Option<f64>, pub sd_ecd: Option<f64>, pub mean_area: Option<f64>,
    /// Shares of boundary length (%): high-angle (≥ 15°), low-angle (`low`–15°), Σ3 twins (part of high-angle).
    pub high: f64, pub low: f64, pub twins: f64, pub boundary_mm_per_mm2: f64,
    /// Kernel average misorientation (first neighbours under 5°), mean over the map, degrees; None when no
    /// point has such a neighbour (not zero).
    pub kam: Option<f64>,
    pub schmid: Option<f64>,
    /// Equivalent diameters (µm) of the grains not on the edge, in bins: [from, to, count].
    pub bins: Vec<[f64; 3]>,
}

impl Ebsd {
    /// An indexed point of a phase with a known symmetry: the only points crystal results use.
    fn ok(&self, k: usize) -> bool { self.phase[k] > 0 && !self.crystal(self.phase[k]).is_empty() }
    fn sym_of(&self, _syms: &[Vec<orient::M3>], k: usize) -> usize { if self.crystal(self.phase[k]) == "hex" { 1 } else { 0 } }
    /// Grain number of each point (0 = none) and the grains' sizes.
    pub fn grains(&self, q: &GrainAsk) -> (Vec<u32>, Vec<usize>) {
        let syms = [orient::symmetry("cubic"), orient::symmetry("hex")];
        let gs: Vec<orient::M3> = (0..self.w * self.h).map(|k| self.g(k)).collect();
        let mut id = vec![0u32; self.w * self.h];
        let mut sizes = vec![0usize];
        let mut st = vec![];
        for s0 in 0..self.w * self.h {
            if id[s0] != 0 || !self.ok(s0) { continue }
            let g = sizes.len() as u32;
            id[s0] = g; st.push(s0);
            let mut n = 0;
            while let Some(k) = st.pop() {
                n += 1;
                let (x, y) = (k % self.w, k / self.w);
                for (nx, ny) in [(x.wrapping_sub(1), y), (x + 1, y), (x, y.wrapping_sub(1)), (x, y + 1)] {
                    if nx >= self.w || ny >= self.h { continue }
                    let j = ny * self.w + nx;
                    if id[j] != 0 || self.phase[j] != self.phase[k] { continue }
                    if orient::misorientation(&gs[k], &gs[j], &syms[self.sym_of(&syms, k)]) < q.tol { id[j] = g; st.push(j) }
                }
            }
            sizes.push(n);
        }
        // Grains below the smallest size are dropped.
        let keep: Vec<u32> = { let mut c = 0; sizes.iter().enumerate().map(|(i, &s)| if i > 0 && s >= q.min.max(1) { c += 1; c } else { 0 }).collect() };
        for v in id.iter_mut() { *v = keep[*v as usize] }
        let mut out = vec![0usize];
        for (i, &s) in sizes.iter().enumerate() { if keep[i] > 0 { out.push(s) } }
        (id, out)
    }
    /// Grains, boundaries, local misorientation and Schmid factors: statistics and per-point values.
    pub fn analyse(&self, q: &GrainAsk) -> (GrainOut, Vec<u32>, Vec<u8>, Vec<f32>, Vec<f32>) {
        let (id, sizes) = self.grains(q);
        let syms = [orient::symmetry("cubic"), orient::symmetry("hex")];
        let gs: Vec<orient::M3> = (0..self.w * self.h).map(|k| self.g(k)).collect();
        let (w, h) = (self.w, self.h);
        // Boundaries between neighbours: 0 none, 1 low-angle, 2 high-angle, 3 Σ3 twin.
        let mut bnd = vec![0u8; w * h];
        // Boundary lengths (µm): between x neighbours the boundary runs along y (ystep long), and the other way round.
        let (mut nl, mut nh, mut nt) = (0.0f64, 0.0f64, 0.0f64);
        let mut kam = vec![f32::NAN; w * h];
        for k in 0..w * h {
            if !self.ok(k) { continue }
            let (x, y) = (k % w, k / w);
            let sy = &syms[self.sym_of(&syms, k)];
            let (mut ks, mut kn) = (0.0, 0);
            for (nx, ny) in [(x.wrapping_sub(1), y), (x + 1, y), (x, y.wrapping_sub(1)), (x, y + 1)] {
                if nx >= w || ny >= h { continue }
                let j = ny * w + nx;
                if !self.ok(j) || self.phase[j] != self.phase[k] { continue }
                let m = orient::misorientation(&gs[k], &gs[j], sy);
                if m < 5.0 { ks += m; kn += 1 }
                if j > k && m >= q.low {
                    let len = if ny == y { self.ystep } else { self.step };
                    let c = if m >= 15.0 { if self.crystal(self.phase[k]) == "cubic" && orient::is_sigma3(&gs[k], &gs[j], sy) { nt += len; 3 } else { 2 } } else { 1 };
                    if c == 1 { nl += len } else { nh += len }
                    bnd[k] = bnd[k].max(c);
                }
            }
            if kn > 0 { kam[k] = (ks / kn as f64) as f32 }
        }
        let load = match q.load.as_str() { "y" => [0.0, 1.0, 0.0], "z" => [0.0, 0.0, 1.0], _ => [1.0, 0.0, 0.0] };
        let cub = orient::slip_systems(if q.slip == "bcc" { "bcc" } else { "fcc" });
        let hex = [orient::slip_systems("basal"), orient::slip_systems("prismatic")].concat();
        let sch: Vec<f32> = (0..w * h).map(|k| if self.ok(k) { orient::schmid(&gs[k], load, if self.crystal(self.phase[k]) == "hex" { &hex } else { &cub }) as f32 } else { f32::NAN }).collect();
        // Grain sizes, leaving out grains on the edge.
        let mut edge = vec![false; sizes.len()];
        for k in 0..w * h { let (x, y) = (k % w, k / w); if x == 0 || y == 0 || x == w - 1 || y == h - 1 { edge[id[k] as usize] = true } }
        let a1 = self.step * self.ystep;
        let mut d: Vec<f64> = (1..sizes.len()).filter(|&g| !edge[g]).map(|g| 2.0 * (sizes[g] as f64 * a1 / std::f64::consts::PI).sqrt()).collect();
        d.sort_by(f64::total_cmp);
        let n = d.len();
        let mean = (n > 0).then(|| d.iter().sum::<f64>() / n as f64);
        let sd = mean.filter(|_| n > 1).map(|m| (d.iter().map(|x| (x - m).powi(2)).sum::<f64>() / (n - 1) as f64).sqrt());
        let bins = match (d.first(), d.last()) { (Some(&lo), Some(&hi)) if hi > lo => { let wd = (hi - lo) / 12.0; (0..12).map(|b| { let a = lo + b as f64 * wd; [a, a + wd, d.iter().filter(|&&x| x >= a && (x < a + wd || b == 11)).count() as f64] }).collect() } _ => vec![] };
        let tot = (nl + nh).max(1e-12);
        let fin: Vec<f64> = kam.iter().filter(|v| v.is_finite()).map(|&v| v as f64).collect();
        let sf: Vec<f64> = sch.iter().filter(|v| v.is_finite()).map(|&v| v as f64).collect();
        let area_mm2 = (w * h) as f64 * a1 * 1e-6;
        let out = GrainOut { grains: sizes.len() - 1, inside: n, mean_ecd: mean, sd_ecd: sd, mean_area: (n > 0).then(|| (1..sizes.len()).filter(|&g| !edge[g]).map(|g| sizes[g] as f64 * a1).sum::<f64>() / n as f64),
            high: nh / tot * 100.0, low: nl / tot * 100.0, twins: nt / tot * 100.0, boundary_mm_per_mm2: (nl + nh) * 1e-3 / area_mm2,
            kam: (!fin.is_empty()).then(|| fin.iter().sum::<f64>() / fin.len() as f64), schmid: (!sf.is_empty()).then(|| sf.iter().sum::<f64>() / sf.len() as f64), bins };
        (out, id, bnd, kam, sch)
    }
    /// A picture of grains ("grains"), boundaries over pattern quality ("boundaries"), local misorientation ("kam") or Schmid factor ("schmid"); RGB base64.
    pub fn draw_grains(&self, kind: &str, q: &GrainAsk) -> Result<(String, GrainOut), String> {
        let (out, id, bnd, kam, sch) = self.analyse(q);
        let (lo, hi) = self.quality.iter().filter(|x| x.is_finite()).fold((f32::MAX, f32::MIN), |a, &x| (a.0.min(x), a.1.max(x)));
        let mut px = Vec::with_capacity(self.w * self.h * 3);
        let ramp = |t: f32| { let t = t.clamp(0.0, 1.0); [(40.0 + 215.0 * t) as u8, (60.0 + 120.0 * (1.0 - (2.0 * t - 1.0).abs())) as u8, (200.0 * (1.0 - t)) as u8] };
        for k in 0..self.w * self.h {
            let c = match kind {
                _ if !self.ok(k) || id[k] == 0 => [0, 0, 0],
                "grains" => { let h = (id[k] as u64).wrapping_mul(2_654_435_761) % 997; [(110 + h % 140) as u8, (110 + (h * 7) % 140) as u8, (110 + (h * 13) % 140) as u8] }
                "kam" => if kam[k].is_finite() { ramp(kam[k] / 2.0) } else { [255, 255, 255] },
                "schmid" => ramp((sch[k] - 0.25) / 0.25),
                _ => match bnd[k] { 3 => [220, 30, 30], 2 => [0, 0, 0], 1 => [150, 150, 150], _ => { let v = if hi > lo && self.quality[k].is_finite() { 150.0 + 105.0 * (self.quality[k] - lo) / (hi - lo) } else { 235.0 }; [v as u8; 3] } },
            };
            px.extend_from_slice(&c);
        }
        Ok((b64_encode(&px), out))
    }
}

/// A pole figure or inverse pole figure: points (x, y in the unit circle, stereographic, upper
/// hemisphere) and, for pole figures, a density grid in multiples of a random distribution (mrd).
#[derive(Debug, Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Figure { pub family: String, pub crystal: String, pub orientations: usize, pub points: Vec<[f32; 2]>, pub colours: Vec<[u8; 3]>, pub grid: usize, pub density: Vec<f32>, pub max_mrd: f32 }

/// The plane normals of a family in crystal axes (one of each ± pair).
pub fn family(crystal: &str, f: &str) -> Vec<[f64; 3]> {
    let u = |v: [f64; 3]| { let n = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt(); v.map(|x| x / n) };
    let c30 = 3f64.sqrt() / 2.0;
    match (crystal, f) {
        ("hex", "0001") => vec![[0.0, 0.0, 1.0]],
        ("hex", "10-10") => vec![[0.0, 1.0, 0.0], [c30, -0.5, 0.0], [-c30, -0.5, 0.0]],
        ("hex", _) => vec![[1.0, 0.0, 0.0], [-0.5, c30, 0.0], [-0.5, -c30, 0.0]],
        (_, "110") => [[1.0, 1.0, 0.0], [1.0, -1.0, 0.0], [1.0, 0.0, 1.0], [1.0, 0.0, -1.0], [0.0, 1.0, 1.0], [0.0, 1.0, -1.0]].map(u).into(),
        (_, "111") => [[1.0, 1.0, 1.0], [-1.0, 1.0, 1.0], [1.0, -1.0, 1.0], [1.0, 1.0, -1.0]].map(u).into(),
        _ => vec![[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]],
    }
}

fn stereo(v: [f64; 3]) -> [f32; 2] { let v = if v[2] < 0.0 { v.map(|x| -x) } else { v }; [(v[0] / (1.0 + v[2])) as f32, (v[1] / (1.0 + v[2])) as f32] }

impl Ebsd {
    /// Orientations of one phase, thinned evenly to at most `max`.
    fn orients(&self, phase: u8, max: usize) -> Vec<orient::M3> {
        let ks: Vec<usize> = (0..self.w * self.h).filter(|&k| self.phase[k] == phase).collect();
        let step = ks.len().div_ceil(max.max(1)).max(1);
        ks.iter().step_by(step).map(|&k| self.g(k)).collect()
    }
    /// The pole figure of a plane family (cubic "100", "110", "111"; hexagonal "0001", "10-10", "11-20") for one phase.
    pub fn pole_figure(&self, phase: u8, fam: &str, grid: usize) -> Result<Figure, String> {
        let crystal = self.crystal(phase).to_string();
        if crystal.is_empty() { return Err("That phase's crystal symmetry is not known: no pole figure.".into()) }
        let os = self.orients(phase, 4000);
        if os.is_empty() { return Err("That phase has no indexed points.".into()) }
        let ns = family(&crystal, fam);
        let poles: Vec<[f64; 3]> = os.iter().flat_map(|g| { let gt = orient::tr(g); ns.iter().map(move |n| orient::apply(&gt, *n)).collect::<Vec<_>>() }).collect();
        // Density: a Gaussian of 5° on the angle to each pole (axial), in multiples of random.
        let sig = 5f64.to_radians();
        let n = grid.clamp(11, 101);
        let mut dens = vec![0f32; n * n];
        let mut mx = 0f32;
        for j in 0..n { for i in 0..n {
            let (x, y) = (2.0 * i as f64 / (n - 1) as f64 - 1.0, 1.0 - 2.0 * j as f64 / (n - 1) as f64);
            let r2 = x * x + y * y;
            if r2 > 1.0 { dens[j * n + i] = f32::NAN; continue }
            let v = [2.0 * x / (1.0 + r2), 2.0 * y / (1.0 + r2), (1.0 - r2) / (1.0 + r2)];
            let sum: f64 = poles.iter().map(|p| { let c = (v[0] * p[0] + v[1] * p[1] + v[2] * p[2]).abs().min(1.0); let t = c.acos(); if t < 4.0 * sig { (-t * t / (2.0 * sig * sig)).exp() } else { 0.0 } }).sum();
            let m = (sum / (poles.len() as f64 * sig * sig)) as f32;
            dens[j * n + i] = m;
            mx = mx.max(m);
        }}
        let shown: Vec<[f32; 2]> = poles.iter().take(6000).map(|p| stereo(*p)).collect();
        Ok(Figure { family: fam.into(), crystal, orientations: os.len(), points: shown, colours: vec![], grid: n, density: dens, max_mrd: mx })
    }
    /// The inverse pole figure of a sample direction for one phase: points in the standard triangle (scaled as the IPF key), in their colours.
    pub fn inverse_pole_figure(&self, phase: u8, dir: &str) -> Result<Figure, String> {
        let crystal = self.crystal(phase).to_string();
        if crystal.is_empty() { return Err("That phase's crystal symmetry is not known: no pole figure.".into()) }
        let os = self.orients(phase, 6000);
        if os.is_empty() { return Err("That phase has no indexed points.".into()) }
        let s = match dir { "x" => [1.0, 0.0, 0.0], "y" => [0.0, 1.0, 0.0], _ => [0.0, 0.0, 1.0] };
        let rm = if crystal == "hex" { 1.0 } else { 0.4142 };
        let mut pts = vec![];
        let mut cols = vec![];
        for g in &os {
            let d = orient::apply(g, s);
            let a = d.map(f64::abs);
            let v = if crystal == "hex" {
                let phi = a[1].atan2(a[0]).to_degrees().rem_euclid(60.0);
                let phi = if phi > 30.0 { 60.0 - phi } else { phi }.to_radians();
                let rho = (a[0] * a[0] + a[1] * a[1]).sqrt();
                [rho * phi.cos(), rho * phi.sin(), a[2]]
            } else { let mut t = a; t.sort_by(f64::total_cmp); [t[1], t[0], t[2]] }; // x ≥ y, z largest
            let st = stereo(v);
            pts.push([st[0] / rm as f32, st[1] / rm as f32]);
            cols.push(orient::ipf(g, s, &crystal));
        }
        Ok(Figure { family: dir.into(), crystal, orientations: os.len(), points: pts, colours: cols, grid: 0, density: vec![], max_mrd: 0.0 })
    }
}
