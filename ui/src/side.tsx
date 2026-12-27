// The sidebar: every module, by area, always in sight; the open module's pages beneath it as
// numbered steps. A step done has a light green ground; a step that needs an earlier one is dimmed;
// each step's tooltip says what is still missing, and Next, under the steps, opens the next one.
import { For, Show, createEffect, createSignal, on } from "solid-js";
import { out, P, view, show, chart, toast } from "./store";
import { AREAS, MODULES, PLANNED, moduleOf } from "./modules";
import { kept } from "./kept";
import { feature } from "./features";
import { soon } from "./roadmap";
import { Help } from "./help";
import { Icon } from "./ui";
import type { View } from "./store";

/** A step's state and what it needs: "done", "" (can be done now) or "wait" (an earlier step first). */
export type Step = ["done" | "" | "wait", string];
/** The carbon content of the steel on Heat treatment › Steel (0 until one is given). */
export const heatC = (): number => +((out()?.project.ui as any)?.heat?.wt?.C ?? 0) || 0;
const has = (b: unknown, done: string, todo: string): Step => b ? ["done", done] : ["", todo];
export const step = (v: View): Step => {
  const o = out(); if (!o) return ["", ""];
  const p = P(), stages = o.results.stages.length > 0, xrd = !!kept("xrd"), map = !!kept("ebsd");
  switch (v) {
    case "setup": return has(chart()?.goal, "A design goal is set.", "Choose a design goal, or describe the part.");
    case "charts": return has(p.charts.length, "A property chart is open.", "Add a property chart.");
    case "stages": return has(stages, "Selection stages are set.", "Add a limit, a selection line or a box.");
    case "results": return stages ? ["done", "The ranked materials that pass."] : ["wait", "Add a selection stage first."];
    case "compare": return has(p.compare.length >= 2, "Materials side by side.", "Tick two or more materials to compare.");
    case "index": return ["", "Optional: build a performance index from the function, constraint and objective."];
    case "report": return stages ? ["", "Ready: requirements, stages, charts and the shortlist."] : ["wait", "Select materials first."];
    case "eco": return has(p.eco.options.some(x => x.parts.some(q => q.material)), "The audit has parts.", "Add the parts of the product.");
    case "process": return has(p.process.material, "A material is chosen.", "Choose the material and describe the part.");
    case "tensile": return has(p.tensile.specimens.length, "Specimens are in.", "Import a test, or try the example.");
    case "hardness": return has(p.lab.hardness.length, "Readings are in.", "Add a set of readings.");
    case "fatigue": return has(p.lab.fatigue.length, "Tests are in.", "Add stress amplitudes and cycles.");
    case "creep": return has(p.lab.creep.length, "Tests are in.", "Add stresses, temperatures and times.");
    case "images": return has(kept("image"), "A micrograph is open.", "Open a micrograph.");
    case "xrdpatterns": return has(xrd, "A pattern is open.", "Open a pattern.");
    case "xrdpeaks": return xrd ? ["", "Find and fit the peaks of the open pattern."] : ["wait", "Open a pattern first."];
    case "xrdphases": return has(kept("cif"), "A structure is open.", "Open a crystal structure (CIF).");
    case "xrdid": return xrd ? ["", "Match the open pattern against the reference pack."] : ["wait", "Open a pattern first."];
    case "ebsd": return has(map, "A map is open.", "Open an orientation map.");
    case "ebsdgrains": case "polefig": return map ? ["", "From the open map."] : ["wait", "Open a map first."];
    case "dic": return has(kept("dic"), "A field is open.", "Open a displacement field.");
    case "steel": return has(heatC() > 0, "A composition is in.", "Type a composition, take one from the Library, or try the example.");
    case "temper": return heatC() > 0 ? ["", "Tempering of the steel on step 1."] : ["wait", "Give the steel's composition first."];
    case "bygrain": return map && kept("dic") ? ["", "Strain in each grain of the map."] : ["wait", "Open an EBSD map and a strain field first."];
    default: return ["", ""];
  }
};

/** Presses the open page's own button (modules.ts ACTS); when the page does not show it yet, says what is missing. */
export const press = (sel: string, l: string) => { const b = document.querySelector<HTMLElement>(`.content ${sel}`); if (b && !(b as HTMLButtonElement).disabled) b.click(); else toast(`${l}: not available yet. ${step(view())[1] || "The page does not show it now."}`); };

/** The page that gives a waiting step what it needs. */
export const needs = (v: View): View | null => {
  switch (v) {
    case "results": case "report": return "stages";
    case "xrdpeaks": case "xrdid": return "xrdpatterns";
    case "ebsdgrains": case "polefig": return "ebsd";
    case "bygrain": return kept("ebsd") ? "dic" : "ebsd";
    case "temper": return "steel";
    default: return null;
  }
};

let slim0 = false;
try { slim0 = localStorage.getItem("side") === "slim"; } catch { /* no storage */ }
const [slim, setSlim] = createSignal(slim0);
const toggle = () => { setSlim(!slim()); try { localStorage.setItem("side", slim() ? "slim" : "wide"); } catch { /* no storage */ } };

/** The next step of the open module, after the open one, that is not done and can be done now. */
const next = () => {
  const ps = moduleOf(view()).pages, at = ps.findIndex(x => x[0] === view());
  for (let k = 1; k < ps.length; k++) { const i = (at + k) % ps.length, s = step(ps[i][0]); if (s[0] === "" && s[1] && !s[1].startsWith("Optional")) return { n: i + 1, p: ps[i] }; }
  return null;
};

export const Side = () => {
  const mod = () => moduleOf(view());
  let nav!: HTMLElement;
  // A short window: keep the open module and its steps in sight.
  createEffect(on(() => mod().id, () => requestAnimationFrame(() => nav.querySelector(".ssteps")?.scrollIntoView({ block: "nearest" }))));
  return (
    <nav class="side" ref={nav} classList={{ slim: slim() }} aria-label="Modules and their pages">
      <div class="shead"><span>Modules</span><button class="sslim" aria-label={slim() ? "Show the names" : "Icons only"} aria-pressed={slim()} title={slim() ? "Show the names" : "Icons only, for more room"} onClick={toggle}>{slim() ? "»" : "«"}</button><Help k="steps" /></div>
      <For each={AREAS}>{([area, ids]) => <>
        <div class="sarea">{area}</div>
        <For each={ids}>{([id, line]) => {
          const m = MODULES.find(x => x.id === id), pl = PLANNED.find(x => x[0] === id);
          return m ? <>
            <button class="smod" data-m={m.name} classList={{ on: mod().id === m.id }} aria-label={m.name} aria-expanded={mod().id === m.id} title={`${m.name}: ${line}`} onClick={() => mod().id !== m.id && show(m.pages[0][0])}><Icon n={m.icon} /><span>{m.name}</span></button>
            <Show when={mod().id === m.id}><div class="ssteps" role="group" aria-label={`${m.name} pages`}><For each={m.pages}>{([v, icon, name], i) => {
              const s = () => step(v);
              return <button class="sstep" data-p={name} classList={{ on: view() === v, done: s()[0] === "done", wait: s()[0] === "wait" }} aria-current={view() === v ? "page" : undefined} aria-label={`${i() + 1}. ${name}${s()[0] === "done" ? ", done" : s()[0] === "wait" ? ", waiting" : ""}`} title={`${i() + 1}. ${name}${s()[1] ? `: ${s()[1]}` : ""}`} onClick={() => show(v)}>
                <b>{i() + 1}</b><Icon n={icon} /><span>{name}</span></button>;
            }}</For>
              <Show when={!slim() && next()}>{x => <button class="snext" title={step(x().p[0])[1]} onClick={() => show(x().p[0])}><small>Next</small> {x().n}. {x().p[2]}: <span>{step(x().p[0])[1]}</span></button>}</Show></div></Show>
          </> : pl ? <button class="smod soon" aria-label={`${pl[1]}, arrives in ${feature(id)?.[2] ?? "a later release"}`} title={`${pl[1]}: ${line} Arrives in ${feature(id)?.[2] ?? "a later release"}.`} onClick={() => soon(id)}><Icon n={pl[2]} /><span>{pl[1]}</span><i>{feature(id)?.[2]}</i></button> : null;
        }}</For>
      </>}</For>
    </nav>
  );
};
