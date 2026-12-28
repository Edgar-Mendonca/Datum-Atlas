// Heat treatment module: a steel's composition gives its transformation temperatures, hardenability,
// Jominy curve and as-quenched hardness (Steel), and its tempering (Tempering). Every number comes from
// a published formula in the engine (heat.rs), shown with its source and its valid range. The inputs
// are kept in the project (window settings, under "heat").
import { For, Show, createEffect, createSignal, on } from "solid-js";
import { act, call, db, openMenu, out, srcOf, toast } from "./store";
import { invoke } from "./api";
import { Help } from "./help";
import { Graph } from "./graph";

interface Est { key: string; name: string; value: number | null; unit: string; formula: string; src: string; note: string }
interface SteelOut { temps: Est[]; di: Est | null; factors: [string, number][]; bars: { quench: string; h: number; d: number | null }[]; jominy: [number, number][]; jnote: string; hard: Est[]; warn: string[] }
interface TemperOut { p: number; equiv: number | null; hard: Est | null; curve: [number, number][]; warn: string[] }

/** The elements the formulas use, in the usual order of a mill certificate. */
export const ELS = ["C", "Mn", "Si", "Ni", "Cr", "Mo", "V", "Cu", "W", "Co", "Al", "Ti", "Nb", "B", "P", "S", "N"];
const fx = (v: number | null | undefined, d = 0) => v == null || !Number.isFinite(v) ? "–" : v.toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });
const kept = (): any => (out()?.project.ui as any)?.heat ?? {};
let timer = 0;
/** Saves into the project the inputs were made in; a save waiting when another project opens is dropped (audit A18). */
const keep = (v: any) => { clearTimeout(timer); const at = out()?.opened; timer = window.setTimeout(() => { if (out()?.opened !== at) return; if (JSON.stringify(kept()) !== JSON.stringify({ ...kept(), ...v })) act({ Ui: { key: "heat", value: { ...kept(), ...v } } }, true); }, 400); };
/** Steels and cast irons in the library that have a composition: the middle of each range. */
const withComp = () => db().materials.filter(m => m.comp && Object.keys(m.comp.wt).length);
const middle = (wt: Record<string, [number, number]>) => Object.fromEntries(Object.entries(wt).map(([k, [lo, hi]]) => [k, +((lo + hi) / 2).toPrecision(3)]));
const [steel, setSteel] = createSignal<{ name: string; from: string; wt: Record<string, number>; grain: number }>({ name: "", from: "", wt: {}, grain: 7 });
/** The steel is read again from each project as it opens: inputs never carry over to another project. */
let loaded: number | undefined;
const load = () => { const o = out(); if (!o || loaded === o.opened) return; loaded = o.opened; clearTimeout(timer); const k = kept(); setSteel({ name: k.name ?? "", from: k.from ?? "", wt: k.wt ?? {}, grain: k.grain ?? 7 }); };
const set = (v: Partial<ReturnType<typeof steel>>) => { setSteel({ ...steel(), ...v }); keep({ ...steel() }); };
const fromLibrary = (id: string) => { const m = db().materials.find(x => x.id === id); if (m?.comp) set({ name: m.name, from: m.id, wt: middle(m.comp.wt) }); };
/** A source's short name for a result row: the first author and year. */
const cite = (id: string) => { const s = srcOf(id); return s ? `${s.author.split(/,| and /)[0]}${s.year ? ` (${s.year})` : ""}` : id; };

const EstRow = (p: { e: Est; d?: number }) => <tr title={`${p.e.formula}${p.e.note ? `\n${p.e.note}` : ""}`} classList={{ nodata: p.e.value == null }} data-k={p.e.key}>
  <td>{p.e.name}</td><td class="r">{p.e.value == null ? "–" : fx(p.e.value, p.d ?? 0)}</td><td class="muted">{p.e.unit}</td><td class="muted small">{cite(p.e.src)}</td></tr>;

export const SteelPage = () => {
  createEffect(on(() => out()?.opened, load));
  const [res, setRes] = createSignal<SteelOut | null>(null), [err, setErr] = createSignal("");
  createEffect(on(steel, async s => {
    if (!(s.wt.C > 0)) { setRes(null); return; }
    try { setRes(await invoke<SteelOut>("heat_steel", { ask: { wt: s.wt, grain: s.grain } })); setErr(""); } catch (e) { setErr(String(e)); setRes(null); }
  }));
  const lib = (e: MouseEvent) => openMenu(e, withComp().length ? withComp().map(m => ({ label: m.name, run: () => fromLibrary(m.id) })) : [{ label: "No library material has a composition yet", run: () => {} }]);
  const example = () => { const m = withComp().find(x => /4140/.test(x.name)) ?? withComp()[0]; if (m) fromLibrary(m.id); else toast("The example needs the library's compositions."); };
  const csv = async () => {
    const r = res(); if (!r) return;
    const path = await call<string | null>("save_file", { name: `${steel().name || "steel"} Jominy.csv`, data: ["Distance (mm),Hardness (HRC)", ...r.jominy.map(([x, y]) => `${x},${y.toFixed(1)}`)].join("\n") + "\n" });
    if (path) toast(`Saved ${path}`, true);
  };
  return (
    <div class="page heatpage">
      <h1>Steel <Help k="steel" /></h1>
      <div class="ttools"><button class="btn sm hlib" onClick={lib}>From the Library ▾</button><button class="btn sm hex" onClick={example}>Example (a typical 4140)</button>
        <label>Name <input class="hname" value={steel().name} placeholder="My steel" onChange={e => set({ name: e.currentTarget.value, from: "" })} /></label>
        <label>Austenite grain size (ASTM) <input type="number" class="hgrain" min="1" max="12" step="0.5" value={steel().grain} onChange={e => set({ grain: +e.currentTarget.value || 7 })} /></label></div>
      <section class="panel">
        <h2>Composition, weight per cent <Help k="chemistry" /></h2>
        <div class="hcomp"><For each={ELS}>{el => <label><b>{el}</b><input type="number" class={`hw hw-${el}`} min="0" max="30" step="any" value={steel().wt[el] ?? ""} placeholder="–"
          onChange={e => { const v = e.currentTarget.value.trim(), wt = { ...steel().wt }; if (v === "" || !(+v >= 0)) delete wt[el]; else wt[el] = +v; set({ wt, from: "" }); }} /></label>}</For></div>
        <p class="muted small">{steel().from ? `The middle of each range of ${steel().name} in the Library; change any value. ` : ""}An empty box is left out of every formula (not taken as zero); iron is the balance.</p>
      </section>
      <Show when={err()}><p class="err">{err()}</p></Show>
      <Show when={!(steel().wt.C > 0)}><p class="muted tempty">Type the steel's carbon and alloying elements, take a steel from the Library, or try the example.</p></Show>
      <Show when={res()}>{r => <>
        <For each={r().warn}>{w => <p class="small tnote hwarn">{w}</p>}</For>
        <div class="imgrid">
          <section class="panel">
            <h2>Transformation temperatures <Help k="transform" /></h2>
            <table class="ptable ires htemps"><tbody><For each={r().temps}>{e => <EstRow e={e} />}</For></tbody></table>
            <h2>As quenched <Help k="martensite" /></h2>
            <table class="ptable ires hhard"><tbody><For each={r().hard}>{e => <EstRow e={e} />}</For></tbody></table>
          </section>
          <section class="panel">
            <h2>Hardenability <Help k="hardenability" /></h2>
            <Show when={r().di}>{d => <table class="ptable ires hdi"><tbody><EstRow e={d()} d={0} />
              <tr><td>Multiplying factors</td><td colspan="3" class="small">{r().factors.map(([k, f]) => `${k} ${f.toFixed(2)}`).join(" · ")}</td></tr></tbody></table>}</Show>
            <table class="ptable hbars"><thead><tr><th>Quench</th><th>Severity H</th><th>Largest bar hardened through</th></tr></thead>
              <tbody><For each={r().bars}>{b => <tr><td>{b.quench}</td><td>{fx(b.h, 2)}</td><td>{b.d == null ? "–" : `${fx(b.d)} mm`}</td></tr>}</For></tbody></table>
          </section>
        </div>
        <section class="panel">
          <h2>Jominy curve <Help k="jominy" /> <button class="btn sm hcsv" onClick={csv}>Jominy to CSV</button></h2>
          <Graph name="Jominy curve" ratio={0.45} spec={{ x: { label: "Distance from the quenched end (mm)", min: 0 }, y: { label: "Hardness (HRC)", min: 0 },
            series: [{ name: steel().name || "Steel", kind: "line", x: r().jominy.map(q => q[0]), y: r().jominy.map(q => q[1]) }] }}
            fallback={<table class="ptable hjom"><tbody><For each={r().jominy.filter((_, i) => i % 3 === 0)}>{([x, y]) => <tr><td>{x} mm</td><td>{fx(y, 1)} HRC</td></tr>}</For></tbody></table>} />
          <p class="muted small">{r().jnote}</p>
        </section>
      </>}</Show>
    </div>
  );
};

export const TemperPage = () => {
  createEffect(on(() => out()?.opened, load));
  const t0 = kept().temper ?? {};
  const [t, setT] = createSignal<{ tc: number; hours: number; c: number; tc2: number }>({ tc: t0.tc ?? 550, hours: t0.hours ?? 1, c: t0.c ?? 20, tc2: t0.tc2 ?? 600 });
  const [res, setRes] = createSignal<TemperOut | null>(null), [err, setErr] = createSignal("");
  createEffect(on(t, v => keep({ temper: v }), { defer: true }));
  createEffect(on([t, steel], async ([v, s]) => {
    if (!(s.wt.C > 0)) { setRes(null); return; }
    try { setRes(await invoke<TemperOut>("heat_temper", { ask: { wt: s.wt, tc: v.tc, hours: v.hours, c: v.c, tc2: v.tc2 } })); setErr(""); } catch (e) { setErr(String(e)); setRes(null); }
  }));
  const num = (k: keyof ReturnType<typeof t>, l: string, unit: string, cls: string, step = "any") => <label>{l} <input type="number" class={cls} step={step} value={t()[k]} onChange={e => { const v = +e.currentTarget.value; if (Number.isFinite(v) && v > 0) setT({ ...t(), [k]: v }); }} /> {unit}</label>;
  const csv = async () => {
    const r = res(); if (!r) return;
    const path = await call<string | null>("save_file", { name: `${steel().name || "steel"} tempering.csv`, data: [`Tempering temperature (°C) for ${fx(t().hours, 2)} h,Hardness (HV)`, ...r.curve.map(([x, y]) => `${x},${y.toFixed(0)}`)].join("\n") + "\n" });
    if (path) toast(`Saved ${path}`, true);
  };
  return (
    <div class="page heatpage">
      <h1>Tempering <Help k="temper" /></h1>
      <p class="muted small">Of the steel on step 1{steel().name ? `: ${steel().name}` : ""}, quenched to martensite and then tempered.</p>
      <div class="cform">{num("tc", "Temperature", "°C", "ttc")}{num("hours", "Time", "h", "tth")}{num("c", "Constant C", "", "ttk", "0.5")}</div>
      <Show when={err()}><p class="err">{err()}</p></Show>
      <Show when={res()}>{r => <>
        <For each={r().warn}>{w => <p class="small tnote hwarn">{w}</p>}</For>
        <div class="imgrid">
          <section class="panel">
            <h2>Tempering parameter <Help k="hollomon" /></h2>
            <table class="ptable ires"><tbody><tr><td>P = T (C + log t), T in K, t in h</td><td class="r tp">{fx(r().p, 0)}</td></tr>
              <tr><td>{num("tc2", "Same effect at", "°C", "ttc2")}</td><td class="r teq">{r().equiv == null ? "–" : r().equiv! < 1 / 60 ? `${fx(r().equiv! * 3600, 0)} s` : r().equiv! < 1 ? `${fx(r().equiv! * 60, 1)} min` : `${fx(r().equiv!, 2)} h`}</td></tr></tbody></table>
          </section>
          <section class="panel">
            <h2>Hardness after tempering <Help k="tempered" /></h2>
            <Show when={r().hard} fallback={<p class="muted small">Not worked out for this steel: see the notes above.</p>}>{h => <table class="ptable ires thard"><tbody><EstRow e={h()} /></tbody></table>}</Show>
          </section>
        </div>
        <Show when={r().curve.length}><section class="panel">
          <h2>Hardness against tempering temperature, for {fx(t().hours, 2)} h <button class="btn sm tcsv2" onClick={csv}>Curve to CSV</button></h2>
          <Graph name="Tempering curve" ratio={0.45} spec={{ x: { label: "Tempering temperature (°C)" }, y: { label: "Hardness (HV)" }, series: [{ name: steel().name || "Steel", kind: "line", x: r().curve.map(q => q[0]), y: r().curve.map(q => q[1]) }] }}
            fallback={<p class="muted small">The graph needs the Python engine.</p>} />
        </section></Show>
      </>}</Show>
    </div>
  );
};
