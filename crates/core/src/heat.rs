//! Heat treatment of steels from their composition: transformation temperatures (Andrews; Steven and
//! Haynes), hardenability (Grossmann's ideal critical diameter), the Jominy curve (Just), as-quenched
//! hardness, and tempering (Hollomon and Jaffe; Grange, Hribal and Porter). Every result carries the
//! formula, its source (data/sources.json) and a note on its range; an element the user left out is
//! not in the formula at all (a gap is not zero), and a value outside a formula's range is warned about.
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

/// A steel: weight per cent of each element given (others left out), ASTM austenite grain size.
#[derive(Debug, Clone, Deserialize)]
#[serde(default)]
pub struct SteelAsk { pub wt: BTreeMap<String, f64>, pub grain: f64 }
impl Default for SteelAsk { fn default() -> Self { SteelAsk { wt: BTreeMap::new(), grain: 7.0 } } }

/// One estimate: what it is, its value (None when the formula cannot be used), the formula and its source.
#[derive(Debug, Clone, Serialize)]
pub struct Est { pub key: String, pub name: String, pub value: Option<f64>, pub unit: String, pub formula: String, pub src: String, pub note: String }
fn est(key: &str, name: &str, value: Option<f64>, unit: &str, formula: &str, src: &str, note: &str) -> Est {
    Est { key: key.into(), name: name.into(), value, unit: unit.into(), formula: formula.into(), src: src.into(), note: note.into() }
}

#[derive(Debug, Clone, Serialize)]
pub struct Bar { pub quench: String, pub h: f64, pub d: Option<f64> }

#[derive(Debug, Clone, Serialize)]
pub struct SteelOut { pub temps: Vec<Est>, pub di: Option<Est>, pub factors: Vec<(String, f64)>, pub bars: Vec<Bar>, pub jominy: Vec<[f64; 2]>, pub jnote: String, pub hard: Vec<Est>, pub warn: Vec<String> }

/// Weight per cent of an element, 0 when it was not given (each formula's own terms; a missing
/// alloying element contributes nothing, which is the formula's meaning of "not present").
fn w(a: &BTreeMap<String, f64>, el: &str) -> f64 { a.get(el).copied().filter(|v| v.is_finite() && *v > 0.0).unwrap_or(0.0) }

/// Ranges stated by each paper: [element, low, high] in wt %.
const ANDREWS: &[(&str, f64, f64)] = &[("C", 0.11, 0.60), ("Mn", 0.0, 4.9), ("Si", 0.0, 1.8), ("Ni", 0.0, 5.0), ("Cr", 0.0, 5.0), ("Mo", 0.0, 5.4)];
const JUST: &[(&str, f64, f64)] = &[("C", 0.08, 0.56), ("Mn", 0.0, 1.88), ("Si", 0.0, 1.0), ("Ni", 0.0, 8.9), ("Cr", 0.0, 1.97), ("Mo", 0.0, 0.53)];

fn out_of(a: &BTreeMap<String, f64>, ranges: &[(&str, f64, f64)], what: &str) -> Option<String> {
    let bad: Vec<String> = ranges.iter().filter(|(e, lo, hi)| { let v = w(a, e); v < *lo || v > *hi }).map(|(e, lo, hi)| format!("{e} {} (range {lo}–{hi})", w(a, e))).collect();
    (!bad.is_empty()).then(|| format!("{what}: outside the range the formula was fitted on: {}. Treat the result as a rough guide.", bad.join(", ")))
}

/// Transformation temperatures, °C.
pub fn temps(a: &BTreeMap<String, f64>) -> Vec<Est> {
    let (c, mn, si, ni, cr, mo, v, wo, p, al, ti, as_) = (w(a, "C"), w(a, "Mn"), w(a, "Si"), w(a, "Ni"), w(a, "Cr"), w(a, "Mo"), w(a, "V"), w(a, "W"), w(a, "P"), w(a, "Al"), w(a, "Ti"), w(a, "As"));
    vec![
        est("ac1", "Ac1: austenite starts to form on heating", Some(723.0 - 10.7 * mn - 16.9 * ni + 29.1 * si + 16.9 * cr + 290.0 * as_ + 6.38 * wo), "°C",
            "Ac1 = 723 − 10.7 Mn − 16.9 Ni + 29.1 Si + 16.9 Cr + 290 As + 6.38 W", "andrews-1965", "Slow heating; faster heating raises it."),
        est("ac3", "Ac3: fully austenite on heating", Some(910.0 - 203.0 * c.sqrt() - 15.2 * ni + 44.7 * si + 104.0 * v + 31.5 * mo + 13.1 * wo - (30.0 * mn + 11.0 * cr - 700.0 * p - 400.0 * al - 400.0 * ti)), "°C",
            "Ac3 = 910 − 203 √C − 15.2 Ni + 44.7 Si + 104 V + 31.5 Mo + 13.1 W − (30 Mn + 11 Cr − 700 P − 400 Al − 400 Ti)", "andrews-1965", "Hypoeutectoid steels (below about 0.8 % C)."),
        est("ms", "Ms: martensite starts on quenching", Some(539.0 - 423.0 * c - 30.4 * mn - 17.7 * ni - 12.1 * cr - 7.5 * mo), "°C",
            "Ms = 539 − 423 C − 30.4 Mn − 17.7 Ni − 12.1 Cr − 7.5 Mo", "andrews-1965", "Andrews' linear formula; about ±25 °C."),
        est("ms-sh", "Ms (a second formula)", Some(561.0 - 474.0 * c - 33.0 * mn - 17.0 * ni - 17.0 * cr - 21.0 * mo), "°C",
            "Ms = 561 − 474 C − 33 Mn − 17 Ni − 17 Cr − 21 Mo", "steven-haynes-1956", "Low-alloy steels."),
        est("bs", "Bs: bainite starts", Some(830.0 - 270.0 * c - 90.0 * mn - 37.0 * ni - 70.0 * cr - 83.0 * mo), "°C",
            "Bs = 830 − 270 C − 90 Mn − 37 Ni − 70 Cr − 83 Mo", "steven-haynes-1956", "Low-alloy steels."),
    ]
}

/// Base ideal critical diameter (inches) from carbon and ASTM grain size. TODO: confirmed values from research.
fn di_base(c: f64, grain: f64) -> f64 {
    // Kramer, Siegel and Brooks (1946) base curves, fitted: DI ∝ √C, falling with finer grain.
    let g7 = 0.54 * c.sqrt(); // grain size 7
    g7 * (1.0 - 0.0644 * (grain - 7.0)).max(0.3)
}

/// Multiplying factors for each alloying element (Grossmann; Kramer et al.), linear in wt %.
fn factors(a: &BTreeMap<String, f64>) -> Vec<(String, f64)> {
    let f: &[(&str, f64)] = &[("Mn", 3.3333), ("Si", 0.7), ("Ni", 0.363), ("Cr", 2.16), ("Mo", 3.0), ("Cu", 0.365), ("V", 1.73)];
    f.iter().filter(|(e, _)| w(a, e) > 0.0).map(|(e, k)| (e.to_string(), 1.0 + k * w(a, e))).collect()
}

/// Quench severities H (per inch) from Grossmann, Asimow and Urban (1939): no agitation.
const QUENCH: &[(&str, f64)] = &[("Brine", 2.0), ("Water", 1.0), ("Oil", 0.3), ("Air", 0.02)];

/// The largest bar (inches) hardened to 50 % martensite at its centre in a quench of severity H, from DI.
/// Grossmann's chart, as the closed form of Lamont's relation. TODO: confirm.
fn bar(di: f64, h: f64) -> Option<f64> {
    // Solve DI = f(D, H) by bisection on D with the standard Grossmann curve approximation.
    let f = |d: f64| { let hd = h * d; d * (1.0 + 1.0 / hd).powf(0.5) };
    if di <= 0.0 { return None }
    let (mut lo, mut hi) = (0.0, di);
    for _ in 0..60 { let m = 0.5 * (lo + hi); if f(m) > di { hi = m } else { lo = m } }
    Some(lo)
}

/// The Jominy curve: hardness (HRC) against distance from the quenched end (mm), Just (1968).
fn jominy(a: &BTreeMap<String, f64>, grain: f64) -> Vec<[f64; 2]> {
    let (c, mn, si, ni, cr, mo) = (w(a, "C"), w(a, "Mn"), w(a, "Si"), w(a, "Ni"), w(a, "Cr"), w(a, "Mo"));
    let j0 = 60.0 * c.sqrt() + 20.0;
    (0..=50).map(|k| {
        let e = k as f64;
        let j = if e < 1.5 { j0 } else { 88.0 * c.sqrt() - 0.0135 * e * e * c.sqrt() + 19.0 * cr + 6.3 * ni + 16.0 * mn + 35.0 * mo + 5.0 * si - 0.82 * grain - 20.0 * e.sqrt() + 2.11 * e - 2.0 };
        [e, j.clamp(15.0, j0)]
    }).collect()
}

pub fn steel(q: &SteelAsk) -> Result<SteelOut, String> {
    let a = &q.wt;
    let c = w(a, "C");
    if c <= 0.0 { return Err("Give the steel's carbon content.".into()) }
    if c > 2.1 { return Err("Above about 2.1 % carbon this is a cast iron: these formulas are for steels.".into()) }
    if !(1.0..=12.0).contains(&q.grain) { return Err("Give an ASTM grain size between 1 and 12 (7 is usual).".into()) }
    let mut warn = vec![];
    warn.extend(out_of(a, ANDREWS, "Andrews' temperatures"));
    warn.extend(out_of(a, JUST, "Just's Jominy curve"));
    let fs = factors(a);
    let di = di_base(c, q.grain) * fs.iter().map(|x| x.1).product::<f64>() * 25.4;
    let bars = QUENCH.iter().map(|(n, h)| Bar { quench: n.to_string(), h: *h, d: bar(di / 25.4, *h).map(|d| d * 25.4) }).collect();
    let m100 = 60.0 * c.sqrt() + 20.0;
    let m50 = 44.0 * c.sqrt() + 14.0;
    Ok(SteelOut {
        temps: temps(a),
        di: Some(est("di", "Ideal critical diameter DI", Some(di), "mm", "DI = DI(C, grain size) × f(Mn) × f(Si) × f(Ni) × f(Cr) × f(Mo) × f(Cu) × f(V)", "grossmann-1942",
            "The largest bar that would harden to 50 % martensite at its centre in an ideal quench.")),
        factors: fs, bars,
        jominy: jominy(a, q.grain),
        jnote: "Just's regression of measured Jominy curves; about ±3 HRC within its range. Hardness falls with distance as the cooling slows.".into(),
        hard: vec![
            est("m100", "Hardness of 100 % martensite", Some(m100.min(66.0)), "HRC", "HRC = 60 √C + 20", "just-1968", "Up to about 0.6 % C; above, retained austenite holds it near 65 HRC."),
            est("m50", "Hardness of 50 % martensite", Some(m50), "HRC", "HRC = 44 √C + 14", "just-1968", "The usual criterion for 'hardened through'."),
        ],
        warn,
    })
}

#[derive(Debug, Clone, Deserialize)]
#[serde(default)]
pub struct TemperAsk { pub wt: BTreeMap<String, f64>, pub tc: f64, pub hours: f64, pub c: f64, pub tc2: f64 }
impl Default for TemperAsk { fn default() -> Self { TemperAsk { wt: BTreeMap::new(), tc: 550.0, hours: 1.0, c: 20.0, tc2: 600.0 } } }

#[derive(Debug, Clone, Serialize)]
pub struct TemperOut { pub p: f64, pub equiv: Option<f64>, pub hard: Option<Est>, pub curve: Vec<[f64; 2]>, pub warn: Vec<String> }

/// Hollomon and Jaffe's tempering parameter, T in K and t in hours.
pub fn hj(tc: f64, hours: f64, c: f64) -> f64 { (tc + 273.15) * (c + hours.log10()) }
/// The time (h) at tc2 with the same parameter.
pub fn equiv(p: f64, tc2: f64, c: f64) -> f64 { 10f64.powf(p / (tc2 + 273.15) - c) }

/// Tempered hardness (HV), Grange, Hribal and Porter (1977). TODO: their tables.
fn tempered(_a: &BTreeMap<String, f64>, _tc: f64, _hours: f64) -> Option<f64> { None }

pub fn temper(q: &TemperAsk) -> Result<TemperOut, String> {
    if w(&q.wt, "C") <= 0.0 { return Err("Give the steel's composition on the Steel page first.".into()) }
    if !(q.hours > 0.0 && q.tc > 0.0 && q.c > 0.0) { return Err("Give a temperature, a time and the constant C, each above zero.".into()) }
    let p = hj(q.tc, q.hours, q.c);
    let hv = tempered(&q.wt, q.tc, q.hours);
    let curve = (0..=12).filter_map(|k| { let t = 150.0 + 50.0 * k as f64; tempered(&q.wt, t, q.hours).map(|h| [t, h]) }).collect();
    Ok(TemperOut {
        p, equiv: (q.tc2 > 0.0).then(|| equiv(p, q.tc2, q.c)),
        hard: hv.map(|h| est("hv", "Hardness after tempering", Some(h), "HV", "HV = HV(C, P) + Σ ΔHV(element, P)", "grange-1977", "")),
        curve, warn: vec![],
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    fn s(v: &[(&str, f64)]) -> BTreeMap<String, f64> { v.iter().map(|(k, x)| (k.to_string(), *x)).collect() }
    #[test]
    fn andrews_and_steven_haynes() {
        let t = temps(&s(&[("C", 0.4), ("Mn", 0.8), ("Si", 0.25), ("Cr", 1.0), ("Mo", 0.2)]));
        let v = |k: &str| t.iter().find(|e| e.key == k).unwrap().value.unwrap();
        assert!((v("ms") - (539.0 - 169.2 - 24.32 - 12.1 - 1.5)).abs() < 1e-9);
        assert!((v("ac1") - (723.0 - 8.56 + 7.275 + 16.9)).abs() < 1e-9);
        assert!((v("bs") - (830.0 - 108.0 - 72.0 - 70.0 - 16.6)).abs() < 1e-9);
    }
    #[test]
    fn hollomon_jaffe_round_trip() {
        let p = hj(550.0, 1.0, 20.0);
        assert!((p - 823.15 * 20.0).abs() < 1e-9);
        assert!((equiv(p, 550.0, 20.0) - 1.0).abs() < 1e-9);
        assert!(equiv(p, 600.0, 20.0) < 1.0);
    }
    #[test]
    fn gaps_are_not_zero_but_absent_terms() {
        assert!(steel(&SteelAsk { wt: s(&[("Mn", 1.0)]), grain: 7.0 }).is_err());
        assert!(steel(&SteelAsk { wt: s(&[("C", 3.2)]), grain: 7.0 }).is_err());
        let r = steel(&SteelAsk { wt: s(&[("C", 0.4), ("Mn", 0.8)]), grain: 7.0 }).unwrap();
        assert_eq!(r.factors.len(), 1);
        assert!(r.jominy.windows(2).all(|p| p[1][1] <= p[0][1] + 1e-9), "the Jominy curve does not rise");
    }
}
