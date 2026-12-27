// Guidance (0.3.29): a hint card for each module (closed with ×, or for good with Don't show again;
// Help › Show Hints Again brings them back), a card on a page that needs an earlier step, the status
// line in words for the open module, and Getting Started as one short walk-through per module.
import { For, Show, createSignal } from "solid-js";
import { out, P, view, show, chart, db, goals, closeDialog, openDialog } from "./store";
import { ACTS, AREAS, DOES, MODULES, moduleOf, type ModId } from "./modules";
import { step, needs, press } from "./side";
import { kept } from "./kept";
import { goalId } from "./api";
import { Dialog, Icon } from "./ui";

const KEY = "datum-atlas-hints-off";
const read = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; } };
const [off, setOff] = createSignal<string[]>(read());
/** Hints closed for now, until the window opens again. */
const [closed, setClosed] = createSignal<string[]>([]);
const save = (v: string[]) => { setOff(v); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* no storage */ } };
/** Shows every hint again (Help › Show Hints Again). */
export const showHintsAgain = () => { save([]); setClosed([]); };
const shown = (id: string) => !off().includes(id) && !closed().includes(id);
const line = (id: ModId) => AREAS.flatMap(a => a[1]).find(x => x[0] === id)?.[1] ?? "";

/** Above the open page: what it waits for, else the module's hint. */
export const GuideCard = () => {
  const m = () => moduleOf(view()), wait = () => step(view())[0] === "wait" ? needs(view()) : null;
  const go = (v: View) => { const i = m().pages.findIndex(x => x[0] === v); return i < 0 ? null : { n: i + 1, name: m().pages[i][2] }; };
  return (
    <Show when={out()}>
      <Show when={wait()} fallback={
        <Show when={shown(m().id)}>
          <div class="hintcard" data-hint={m().id}>
            <Icon n={m().icon} size={22} />
            <div class="htext"><b>{m().name}</b> {line(m().id)} <span>{DOES[view()]}</span>
              <div class="hacts"><For each={(ACTS[view()] ?? []).filter(a => a[1] !== "Remove").slice(0, 2)}>{([i, l, sel, t]) => <button class="btn sm" title={t} onClick={() => press(sel, l)}><Icon n={i} />{l}</button>}</For>
                <button class="lnk" onClick={() => gettingStarted(m().id)}>Getting Started for {m().name}</button></div></div>
            <div class="hend"><button class="x" title="Close this hint" onClick={() => setClosed([...closed(), m().id])}>×</button>
              <button class="lnk hoff" onClick={() => save([...off(), m().id])}>Don't show again</button></div>
          </div>
        </Show>}>{v => (
        <div class="waitcard">
          <Icon n="info" size={20} />
          <div class="htext"><b>{step(view())[1]}</b> <span>{DOES[view()]}</span></div>
          <Show when={go(v())}>{g => <button class="btn sm pri wgo" onClick={() => show(v())}>Go to {g().n}. {g().name}</button>}</Show>
        </div>)}
      </Show>
    </Show>
  );
};

/** The status bar's words for the open module. */
export const status = (): string[] => {
  const o = out(); if (!o) return [];
  const p = P(), n = (k: number, one: string, many = one + "s") => `${k} ${k === 1 ? one : many}`;
  switch (moduleOf(view()).id) {
    case "library": return [n(db().materials.length, "material"), ...(db().userCount ? [`${db().userCount} yours`] : []), n(db().sources.length, "source")];
    case "select": { const c = chart(), g = c && goals().find(x => x.id === goalId(c)); const r = o.results;
      return [g ? `Goal: ${g.name}` : "No design goal", n(r.stages.length, "stage"), r.stages.length ? `${r.pass} of ${r.total} pass` : `${r.total} materials`]; }
    case "eco": return [n(p.eco.options.length, "option"), n(p.eco.options.reduce((s, x) => s + x.parts.filter(q => q.material).length, 0), "part")];
    case "make": return p.process.material ? [`Material: ${db().materials.find(x => x.id === p.process.material)?.name ?? p.process.material}`, `${o.process.pass} processes can make it`] : ["No material chosen yet"];
    case "testing": return [n(p.tensile.specimens.length, "tensile specimen"), n(p.lab.hardness.length, "hardness set"), n(p.lab.fatigue.length, "fatigue test"), n(p.lab.creep.length, "creep test")];
    case "micro": { const i = kept("image")?.info; return [i ? `Micrograph: ${i.name}` : "No micrograph open"]; }
    case "crystal": return ["118 elements", "crystal calculators"];
    case "xrd": { const x = kept("xrd"), acc = x?.settings?.phaseid?.chosen?.length ?? 0;
      return [n(x?.info?.length ?? 0, "pattern"), n(kept("cif")?.info?.length ?? 0, "structure"), n(acc, "phase") + " accepted"]; }
    case "ebsd": { const e = kept("ebsd")?.info; return [e ? `Map: ${e.name}, ${e.w} × ${e.h} points` : "No map open"]; }
    case "dic": { const d = kept("dic")?.info; return [d ? `Field: ${d.name}, ${d.w} × ${d.h} points` : "No field open", ...(d && kept("ebsd") ? ["an EBSD map to link"] : [])]; }
    case "corrosion": return ["E–pH diagrams, galvanic couples and kinetics"];
    case "heat": { const h = (o.project.ui as any)?.heat; return h?.wt?.C ? [h.name ? `Steel: ${h.name}` : "A steel of your own", `${h.wt.C} % C`] : ["No steel yet"]; }
  }
};

/** Getting Started: one short walk-through per module, each step with a button that opens it. */
export const gettingStarted = (start: ModId = moduleOf(view()).id) => openDialog(() => {
  const [id, setId] = createSignal<ModId>(start);
  const m = () => MODULES.find(x => x.id === id())!;
  const open = (v: View) => { closeDialog(); show(v); };
  return (
    <Dialog title="Getting Started" wide>
      <div class="gs">
        <nav class="gsmods"><For each={AREAS}>{([area, ids]) => <>
          <small>{area}</small>
          <For each={ids.filter(([x]) => MODULES.some(y => y.id === x))}>{([x]) => { const mm = MODULES.find(y => y.id === x)!; return <button classList={{ on: id() === mm.id }} data-m={mm.name} onClick={() => setId(mm.id)}><Icon n={mm.icon} />{mm.name}</button>; }}</For>
        </>}</For></nav>
        <div class="gswalk">
          <h3><Icon n={m().icon} size={22} />{m().name}</h3>
          <p>{line(m().id)}</p>
          <Show when={m().id === "select"}><p class="muted small">The method: write down what the part must do (function, constraints, objective, what you may change); see the materials on property charts; take out what cannot work with limits and keep what does the job best with a selection line; rank what passes, compare the best and document the choice.</p></Show>
          <ol><For each={m().pages}>{([v, i, name]) => <li><Icon n={i} /><div><b>{name}</b><span>{DOES[v]}</span></div><button class="btn sm" onClick={() => open(v)}>Open</button></li>}</For></ol>
          <p class="muted small">Every module shares one library and one project file. The numbered steps in the sidebar follow this order; a green step is done. Help › Show Hints Again brings back the hint cards; every tool has a <b>?</b> that says what it is for.</p>
        </div>
      </div>
    </Dialog>
  );
});
type View = import("./store").View;
