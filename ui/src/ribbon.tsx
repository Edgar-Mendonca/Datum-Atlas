// Title bar, quick access toolbar, Tell Me and the ribbon: each module's own Home tab, Select's
// Select, Chart and Report tabs, View and Help, and Chart Tools › Format while a chart is open.
import { For, Show, JSX, createSignal, createMemo, createEffect, onMount } from "solid-js";
import { call, out, tab, setTab, setBackstage, openMenu, Item, closeDialog, openDialog, theme, setTheme, view, show, chart, setChart, P, setChartId, db, openSheet, setCur, goals, setGoal, imperial, setUnits, cur } from "./store";
import { C, ALL_CMDS } from "./cmds";
import * as D from "./dialogs";
import { Icon } from "./ui";
import { goalId } from "./api";
import { feature } from "./features";
import { soon } from "./roadmap";
import { tool, setTool, copyChart, activeLine } from "./chart";
import { helpCard, HELP } from "./help";
import { restartEngine } from "./graph";
import { editFormulas } from "./formula";
import { exportResults } from "./stages";
import { importMaterials, openDatabase, saveMine } from "./importer";
import { greener, exportEco } from "./eco";
import { ACTS, moduleOf } from "./modules";
import { step, press } from "./side";
import { showHintsAgain } from "./guide";

const GH = "https://github.com/Edgar-Mendonca/Datum-Atlas";
/** Keyboard shortcuts named in the tooltips of the ribbon commands that have one. */
const KEYS: Record<string, string> = { Save: "Ctrl+S", Print: "Ctrl+P", "Tell Me": "Ctrl+K", "Find a Material": "Ctrl+K", Shortcuts: "F1" };
const tipOf = (l: string, t?: string) => { const s = t ?? l; return KEYS[l] && !s.includes("Ctrl+") ? `${s} (${KEYS[l]})` : s; };
const B = (p: { i: string; l: string; run?: (e: MouseEvent) => void; big?: boolean; on?: boolean; off?: boolean; dd?: (e: MouseEvent) => void; title?: string; soon?: boolean }) => p.big && p.run && p.dd ? (
  // Split button: the picture runs the command, the label opens the menu.
  <div class="rbw big splitbig" classList={{ on: p.on }}>
    <button class="rb top" title={tipOf(p.l, p.title)} aria-label={p.l} onClick={e => p.run!(e)}><Icon n={p.i} /></button>
    <button class="rb bot" title={`${p.l} options`} aria-label={`${p.l} options`} aria-haspopup="menu" onClick={e => p.dd!(e)}><span>{p.l}</span><b class="car">▾</b></button>
  </div>
) : (
  <div class="rbw" classList={{ big: p.big }}>
    <button class="rb" classList={{ big: p.big, on: p.on, soonb: p.soon }} disabled={p.off} title={tipOf(p.l, p.title)} aria-label={p.l} aria-pressed={p.on === undefined ? undefined : !!p.on} aria-haspopup={p.dd && !p.run ? "menu" : undefined} onClick={e => (p.run ?? p.dd)?.(e)}><Icon n={p.i} />{p.big ? <span>{p.l}{p.dd && !p.run ? " ▾" : ""}</span> : <span>{p.l}</span>}{!p.big && p.dd && !p.run && <b class="car">▾</b>}</button>
    {p.run && p.dd && <button class="rb split" title={`${p.l} options`} aria-label={`${p.l} options`} aria-haspopup="menu" onClick={e => p.dd!(e)}>▾</button>}
  </div>
);
/** A ribbon group; `low` marks one that is used least, so it folds first on a narrow window. */
const G = (p: { l: string; low?: boolean; children: JSX.Element }) => <div class="grp" role="group" aria-label={p.l} data-low={p.low ? "1" : undefined}><div class="items">{p.children}</div><div class="cap">{p.l}</div></div>;
const S = (p: { children: JSX.Element }) => <div class="stack">{p.children}</div>;
/** A planned command: it has its place now and says when it arrives (feature catalogue id). */
const N = (p: { i: string; l: string; id: string; big?: boolean }) => { const f = feature(p.id); return <B i={p.i} l={p.l} big={p.big} soon title={`${p.l}: arrives in ${f?.[2]}`} run={() => soon(p.id)} />; };

/** Tell Me / command search (Ctrl+K, Alt+Q). */
export const palette = () => openDialog(() => {
  const [q, setQ] = createSignal(""), [k, setK] = createSignal(0);
  /** Commands, then materials found by name, designation, synonym or use (Enter opens the datasheet). */
  const list = createMemo(() => {
    const s = q().toLowerCase(), words = s.split(/\s+/).filter(Boolean);
    const cmds = ALL_CMDS.filter(c => c[0].toLowerCase().includes(s)).slice(0, words.length ? 8 : 14);
    const mats = !words.length ? [] : db().materials.filter(m => { const hay = `${m.name} ${m.syn.join(" ")} ${Object.entries(m.des).map(([k, v]) => `${k} ${v}`).join(" ")} ${m.uses}`.toLowerCase(); return words.every(w => hay.includes(w)); })
      .slice(0, 8).map(m => [`Material: ${m.name}`, () => { setCur(m.id); openSheet(m.id); }, Object.entries(m.des).slice(0, 2).map(([k, v]) => `${k} ${v}`).join(" · ")] as [string, () => void, string]);
    const gs = !words.length ? [] : goals().filter(g => words.every(w => `${g.name} ${g.index} ${g.group}`.toLowerCase().includes(w)))
      .slice(0, 5).map(g => [`Goal: ${g.name} (${g.index})`, () => { show("charts"); setGoal(g.id); }, g.group] as [string, () => void, string]);
    return [...gs, ...mats, ...cmds].slice(0, 16);
  });
  const go = (i: number) => { const c = list()[i]; if (c) { closeDialog(); setTimeout(() => c[1]()); } };
  let input!: HTMLInputElement;
  onMount(() => input.focus());
  return (
    <div class="ov top" onMouseDown={e => e.target === e.currentTarget && closeDialog()}>
      <div class="pal">
        <input ref={input} placeholder="Tell me what you want to do, or search a material (name, UNS, EN…)" value={q()} onInput={e => { setQ(e.currentTarget.value); setK(0); }}
          onKeyDown={e => { if (e.key === "ArrowDown") { e.preventDefault(); setK(Math.min(list().length - 1, k() + 1)); } else if (e.key === "ArrowUp") { e.preventDefault(); setK(Math.max(0, k() - 1)); } else if (e.key === "Enter") { e.preventDefault(); go(k()); } else if (e.key === "Escape") closeDialog(); }} />
        <div class="pl"><For each={list()}>{(c, i) => <button classList={{ on: i() === k() }} onMouseEnter={() => setK(i())} onClick={() => go(i())}><span>{c[0]}</span>{c[2] && <kbd>{c[2]}</kbd>}</button>}</For></div>
      </div>
    </div>
  );
});

const TAB_TIPS: Record<string, string> = { home: "The open module's commands and pages", select: "Design goal, selection stages, indices and results", chart: "Property charts: axes, tools, what they show, export",
  report: "Compare, the selection report, eco audit and process", view: "Views, zoom and the theme", help: "The guide, Getting Started, hints, the glossary, shortcuts and updates" };
/** The ribbon can be collapsed to its tab names (Ctrl+F1, double-click a tab, or ⌃ at the right) to give the pages
 *  more room on a laptop; a tab clicked then shows the ribbon over the page until you click a command or elsewhere.
 *  Kept between sessions. */
let min0 = false;
try { min0 = localStorage.getItem("ribbon-min") === "1"; } catch { /* no storage */ }
export const [ribbonMin, setRibbonMin] = createSignal(min0);
const [peek, setPeek] = createSignal(false);
export const toggleRibbon = () => { setPeek(false); setRibbonMin(!ribbonMin()); try { localStorage.setItem("ribbon-min", ribbonMin() ? "1" : "0"); } catch { /* no storage */ } };
const tabBtn = (e: Event) => !!(e.target as Element).closest("button:not(.file):not(.ribmin)");
document.addEventListener("mousedown", e => { if (peek() && !(e.target as Element).closest(".ribbon, .tabs, .menu")) setPeek(false); }, true);
export const TitleBar = (p: { update: string | null }) => (
  <header class="top">
    <div class="bar">
      <div class="qat">
        <img src="logo.svg" alt="" class="logo" />
        <button title="Save (Ctrl+S)" aria-label="Save" onClick={() => C.save()}><Icon n="save" /></button>
        <button title="Undo (Ctrl+Z)" aria-label="Undo" disabled={!out()?.undo} onClick={C.undo}><Icon n="undo" /></button>
        <button title="Redo (Ctrl+Y)" aria-label="Redo" disabled={!out()?.redo} onClick={C.redo}><Icon n="redo" /></button>
        <button title="Print (Ctrl+P)" aria-label="Print" onClick={C.print}><Icon n="print" /></button>
      </div>
      <div class="title">{out() ? `${out()!.project.name}${out()!.dirty ? " •" : ""} — Datum Atlas` : "Datum Atlas"}</div>
      <button class="search" onClick={palette} title="Tell me what you want to do (Ctrl+K or Alt+Q)"><Icon n="search" /><span>Tell me what you want to do</span><kbd>Ctrl+K</kbd></button>
      <Show when={p.update}><button class="upd" onClick={() => setBackstage("about")}>Update {p.update} available</button></Show>
      <button class="theme" title="Theme: Auto follows Windows (View › Theme)" onClick={() => setTheme(theme() === "auto" ? "light" : theme() === "light" ? "dark" : "auto")}>Theme · {theme()}</button>
    </div>
    <nav class="tabs" aria-label="Ribbon tabs" onClick={e => { if (ribbonMin() && tabBtn(e)) setPeek(true); }} onDblClick={e => { if (tabBtn(e)) toggleRibbon(); }}>
      <button class="file" title="Home, open, save, print, options and the roadmap (Ctrl+N)" onClick={() => setBackstage("home")}>File</button>
      <For each={([["home", "Home"], ["select", "Select"], ["chart", "Chart"], ["report", "Report"], ["view", "View"], ["help", "Help"]] as [string, string][]).filter(([k]) => k === "view" || k === "help" || moduleOf(view()).tabs.includes(k))}>{([k, l]) => <button classList={{ on: tab() === k }} aria-current={tab() === k ? "true" : undefined} title={`${TAB_TIPS[k]} (F6 moves between the ribbon, the modules and the page)`} onClick={() => setTab(k)}>{l}</button>}</For>
      <Show when={view() === "charts"}><div class="ctxgrp"><small>Chart Tools</small><button classList={{ on: tab() === "format" }} aria-current={tab() === "format" ? "true" : undefined} title="Envelopes, families and the style of the open chart" onClick={() => setTab("format")}>Format</button></div></Show>
      <button class="ribmin" aria-label={ribbonMin() ? "Pin the ribbon" : "Collapse the ribbon"} aria-expanded={!ribbonMin()} title={ribbonMin() ? "Pin the ribbon (Ctrl+F1)" : "Collapse the ribbon to its tab names, for more room (Ctrl+F1)"} onClick={toggleRibbon}><svg viewBox="0 0 12 12" width="12" height="12"><path d={ribbonMin() ? "M2 4.5 6 8.5 10 4.5" : "M2 7.5 6 3.5 10 7.5"} fill="none" stroke="currentColor" stroke-width="1.8" /></svg></button>
    </nav>
  </header>
);

/** Shrinks the ribbon in steps (labels of small buttons, then of big ones) instead of scrolling sideways. */
const fitRibbon = (el: HTMLElement) => {
  // Tighten everything first, then fold groups from the right: small-button labels, then big-button labels.
  const fit = () => {
    const gs = [...el.querySelectorAll<HTMLElement>(":scope > .grp")];
    el.dataset.fit = "0"; gs.forEach(g => delete g.dataset.fit);
    const over = () => el.scrollWidth > el.clientWidth + 1;
    if (!over()) return;
    el.dataset.fit = "1";
    // The least-used groups fold first, then the rest from the right.
    const order = [...gs.filter(g => g.dataset.low).reverse(), ...gs.filter(g => !g.dataset.low).reverse()];
    for (const lvl of ["2", "3"]) for (const g of order) { if (!over()) break; g.dataset.fit = lvl; }
  };
  new ResizeObserver(fit).observe(el);
  new MutationObserver(() => requestAnimationFrame(fit)).observe(el, { childList: true, subtree: false });
};
const PAIRS: [string, string, string][] = [["Modulus – density", "rho", "E"], ["Strength – density", "rho", "sy"], ["Modulus – strength", "sy", "E"], ["Toughness – strength", "sy", "kic"], ["Toughness – modulus", "E", "kic"],
  ["Modulus – price", "price", "E"], ["Strength – price", "price", "sy"], ["Conductivity – expansion", "alpha", "lam"], ["Max temperature – density", "rho", "tmax"], ["CO₂ – price", "price", "co2"], ["Strength – max temperature", "tmax", "sy"]];
const chartMenu = (): Item[] => PAIRS.map(([l, x, y]) => ({ label: l, icon: "atlas", run: () => C.newChart(x, y) }));
const lineMenu = (): Item[] => [[1, "Slope 1 · E/ρ, light stiff tie"], [2, "Slope 2 · E^½/ρ, light stiff beam"], [3, "Slope 3 · E^⅓/ρ, light stiff panel"], [0.5, "Slope ½ · σy²/E, springs"], [-1, "Slope −1"]]
  .map(([n, l]) => ({ label: l as string, icon: "index", run: () => C.line(n as number) }));
const hullMenu = (): Item[] => [["family", "Envelopes around families"], ["class", "Envelopes around classes"], ["none", "No envelopes"]].map(([k, l]) => ({ label: l, on: chart()?.hull === k, run: () => setChart(c => { c.hull = k; }) }));
const goalMenu = (): Item[] => [{ label: "Explore (no goal)", on: !chart()?.goal, run: () => setGoal("") }, "-",
  ...[...new Set(goals().map(g => g.group))].map(gr => ({ label: gr, sub: goals().filter(g => g.group === gr).map(g => ({ label: `${g.name} — ${g.index}`, on: !!chart() && goalId(chart()!) === g.id, run: () => { show("charts"); setGoal(g.id); } })) })),
  "-", { label: "What is a design goal?", icon: "info", run: () => helpCard("goal") }];
const chartsMenu = (): Item[] => P().charts.map(c => ({ label: c.name, on: c.id === chart()?.id, run: () => { setChartId(c.id); show("charts"); } }));
const sels = () => chart()?.sels ?? [];
const mod = () => moduleOf(view()).id;
const name = () => moduleOf(view()).pages.find(x => x[0] === view())?.[2] ?? "";
const FileG = () => <G l="File" low><S><B i="save" l="Save" run={() => C.save()} /><B i="print" l="Print" run={C.print} /><B i="search" l="Tell Me" title="Find a command or a material (Ctrl+K)" run={palette} /></S></G>;
/** A module's Home tab: the open page's commands (big for the first two), then Save, Print and Tell Me. */
const ModHome = () => (
  <>
    <Show when={ACTS[view()]}>{a => <G l={name()}><For each={a()}>{([i, l, sel, t], k) => k() < 2 ? <B big i={i} l={l} title={t} run={() => press(sel, l)} /> : null}</For>
      <Show when={a().length > 2}><S><For each={a().slice(2)}>{([i, l, sel, t]) => <B i={i} l={l} title={t} run={() => press(sel, l)} />}</For></S></Show></G>}</Show>
    <G l="Pages"><For each={moduleOf(view()).pages}>{([v, i, l], k) => <B big={moduleOf(view()).pages.length < 4} i={i} l={`${k() + 1} ${l}`} on={view() === v} title={`${l}: ${step(v)[1] || "open the page"}`} run={() => show(v)} />}</For></G>
    <FileG />
  </>
);
export const Ribbon = () => (
  <section class="ribbon" ref={el => { fitRibbon(el); createEffect(() => { if (peek()) el.style.top = `${document.querySelector(".tabs")?.getBoundingClientRect().bottom ?? 0}px`; }); }} role="toolbar" aria-label="Ribbon" classList={{ min: ribbonMin(), peek: ribbonMin() && peek() }}
    onClick={e => { if (peek() && (e.target as Element).closest("button")) setPeek(false); }}>
    <Show when={tab() === "home" && !["select", "library", "eco", "make"].includes(mod())}><ModHome /></Show>
    <Show when={tab() === "home" && mod() === "eco"}>
      <G l="Eco audit"><B big i="eco" l="Eco Audit" title="Energy and CO₂ through the product's life" run={() => show("eco")} /><B big i="eco" l="Greener Substitutes" title="Materials that do the job of the selected one with less CO₂" run={() => greener(cur())} />
        <S><B i="export" l="To a Spreadsheet" title="Every option, phase and part, as .xlsx" run={() => exportEco("xlsx")} /><B i="export" l="CSV" run={() => exportEco("csv")} /></S></G>
      <G l="Materials"><S><B i="tree" l="Browse" run={() => show("browse")} /><B i="datasheet" l="Datasheet" run={C.sheet} /></S></G><FileG />
    </Show>
    <Show when={tab() === "home" && mod() === "make"}>
      <G l="Process"><B big i="process" l="Process Selection" title="Which processes can make your part, and what it costs" run={() => show("process")} /><B big i="list" l="Processes" title="Every process record" run={() => show("processes")} /><S><B i="bar" l="Cost Model" title="Cost per part against batch size" run={() => show("process")} /></S></G>
      <G l="Materials"><S><B i="tree" l="Browse" run={() => show("browse")} /><B i="datasheet" l="Datasheet" run={C.sheet} /></S></G><FileG />
    </Show>
    <Show when={tab() === "home" && mod() === "select"}>
      <G l="Start"><B big i="setup" l="Setup" title="The requirements: function, constraints, objective" run={() => show("setup")} /><B big i="goal" l="Design Goal" title="Pick what the part must do; the chart, line and limits follow" dd={e => openMenu(e, goalMenu())} /><B big i="atlas" l="Property Chart" run={() => show("charts")} dd={e => openMenu(e, chartsMenu())} /></G>
      <G l="Select"><B big i="filter" l="Add Limit" title="A minimum or maximum value" run={C.addLimit} /><B big i="index" l="Selection Line" run={() => C.line(chart() ? activeLine(chart()!)?.slope ?? 2 : 2)} dd={e => openMenu(e, lineMenu())} /><B big i="results" l="Results" run={() => show("results")} /></G>
      <G l="Materials"><S><B i="tree" l="Browse" run={() => show("browse")} /><B i="datasheet" l="Datasheet" run={C.sheet} /><B i="material" l="Add Material" run={C.addMaterial} /></S></G>
      <G l="Find" low><S><B i="search" l="Find a Material" title="Search by name, designation, synonym or use (Ctrl+K)" run={palette} /><B i="units" l={imperial() ? "Imperial Units" : "SI Units"} title="Switch between SI and imperial units" run={() => setUnits(imperial() ? "si" : "imperial")} /><B i="source" l="Sources" run={() => show("sources")} /></S></G>
      <G l="File" low><S><B i="save" l="Save" run={() => C.save()} /><B i="print" l="Print" run={C.print} /><B i="export" l="Export Chart" run={() => C.exportChart("svg")} /></S></G>
    </Show>
    <Show when={tab() === "select"}>
      <G l="Goal"><B big i="goal" l="Design Goal" dd={e => openMenu(e, goalMenu())} /></G>
      <G l="Stages"><B big i="filter" l="Limit" title="Minimum and maximum values, yes/no and ratings" run={C.addLimit} /><B big i="index" l="Line" title="A selection line of a slope: a performance index" run={() => C.line(2)} dd={e => openMenu(e, lineMenu())} />
        <B big i="box" l="Box" title="Drag a box on the chart" run={() => { show("charts"); setTool("box"); }} on={tool() === "box"} /><B big i="tree" l="Families" title="Leave families or classes out" run={() => show("stages")} /><B big i="poly" l="Shape" title="Click the corners of a shape on the chart; the materials inside pass" run={() => { show("charts"); setTool("poly"); }} on={tool() === "poly"} /><S><B i="index" l="Add Line" title="Another selection line on the chart (two facing lines make a band)" run={C.addLine} /><B i="del" l="Clear Selections" run={C.clearSel} off={!sels().length} /><B i="list" l="All Stages" run={() => show("stages")} /></S></G>
      <G l="Index"><B big i="builder" l="Index Builder" title="Function, constraint and objective give the performance index" run={() => show("index")} /><S><B i="list" l="Index Library" run={() => show("index")} /><B i="fx" l="Formula Property" run={() => editFormulas()} /><B i="setup" l="Design Problems" run={() => show("setup")} /></S></G>
      <G l="Results"><B big i="results" l="Results" run={() => show("results")} /><S><B i="compare" l="Compare" run={() => show("compare")} /><B i="export" l="To a Spreadsheet" title="The ranked results with the reasons, as .xlsx" run={() => exportResults("xlsx")} /><B i="eco" l="Greener Substitutes" title="Materials that do the job of the selected one with less CO₂" run={() => greener(cur())} /></S></G>
    </Show>
    <Show when={tab() === "chart"}>
      <G l="Chart"><B big i="atlas" l="New Chart" run={() => C.newChart()} dd={e => openMenu(e, chartMenu())} /><S><B i="list" l="Open Chart" dd={e => openMenu(e, chartsMenu())} /><B i="del" l="Delete Chart" run={C.delChart} /><B i="bar" l="Bar Chart" on={chart()?.kind === "bar"} run={() => setChart(c => { c.kind = c.kind === "bar" ? "bubble" : "bar"; c.sels = []; c.goal = ""; })} /></S></G>
      <G l="Axes"><S><B i="log" l="Log X" on={!!chart()?.logX} run={() => setChart(c => { c.logX = !c.logX; c.sels = []; })} /><B i="log" l="Log Y" on={!!chart()?.logY} run={() => setChart(c => { c.logY = !c.logY; c.sels = []; })} /><B i="swap" l="Swap Axes" run={() => setChart(c => { [c.x, c.y, c.logX, c.logY] = [c.y, c.x, c.logY, c.logX]; c.sels = []; })} /></S>
        <S><B i="fx" l="Expression Axis" title="Plot a formula of properties on the Y axis" run={() => editFormulas("y")} /><B i="fit" l="Fit" run={C.fit} /></S></G>
      <G l="Tools"><B big i="pan" l="Pan" on={tool() === "pan"} run={() => setTool("pan")} /><B big i="index" l="Line" on={tool() === "line"} run={() => setTool("line")} dd={e => openMenu(e, lineMenu())} /><B big i="box" l="Box" on={tool() === "box"} run={() => setTool("box")} /><B big i="poly" l="Shape" on={tool() === "poly"} run={() => setTool("poly")} /></G>
      <G l="Show"><B big i="hull" l="Envelopes" dd={e => openMenu(e, hullMenu())} /><S><B i="tag" l="Labels" on={!!chart()?.labels} run={() => setChart(c => { c.labels = !c.labels; })} /><B i="index" l="Guide Lines" on={!!chart()?.guides.length} run={() => setChart(c => { c.guides = c.guides.length ? [] : [1, 2, 3]; })} /><B i="tag" l="Best 5 Labels" title="Label the five best materials; labels move apart and can be dragged" on={!!chart()?.best} run={() => setChart(c => { c.best = !c.best; })} /></S></G>
      <G l="Share"><B big i="export" l="Export" run={() => C.exportChart("svg")} dd={e => openMenu(e, [{ label: "SVG vector", icon: "export", run: () => C.exportChart("svg") }, { label: "PNG picture", run: () => C.exportChart("png") }, { label: "PDF (Print › Save as PDF)", icon: "print", run: C.print }])} /><S><B i="copy" l="Copy Picture" title="Paste into a document or a slide" run={copyChart} /><B i="print" l="Print" run={C.print} /></S></G>
    </Show>
    <Show when={tab() === "format"}>
      <G l="Envelopes"><S><For each={[["family", "Families"], ["class", "Classes"], ["none", "None"]]}>{([k, l]) => <B i="hull" l={l} on={chart()?.hull === k} run={() => setChart(c => { c.hull = k; })} />}</For></S></G>
      <G l="Families"><S><B i="eye" l="Show All Families" run={() => setChart(c => { c.hidden = []; })} /><B i="tag" l="Labels" on={!!chart()?.labels} run={() => setChart(c => { c.labels = !c.labels; })} /><B i="index" l="Guide Lines" on={!!chart()?.guides.length} run={() => setChart(c => { c.guides = c.guides.length ? [] : [1, 2, 3]; })} /></S></G>
      <G l="Style"><B big i="style" l="Chart Style" dd={e => openMenu(e, [["classic", "Classic (family colours)"], ["publication", "Publication (finer)"], ["mono", "Mono (greys and dashes, for print)"]].map(([k, l]) => ({ label: l, on: chart()?.style === k, run: () => setChart(c => { c.style = k; }) })))} /><S><B i="style" l="Publication" on={chart()?.style === "publication"} run={() => setChart(c => { c.style = c.style === "publication" ? "classic" : "publication"; })} /><B i="style" l="Monochrome" on={chart()?.style === "mono"} run={() => setChart(c => { c.style = c.style === "mono" ? "classic" : "mono"; })} /></S></G>
    </Show>
    <Show when={tab() === "home" && mod() === "library"}>
      <G l="Materials"><B big i="tree" l="Browse" run={() => show("browse")} /><B big i="datasheet" l="Datasheet" run={C.sheet} /><B big i="material" l="Add Material" run={C.addMaterial} /></G>
      <G l="Databases"><B big i="db" l="Data" run={() => show("data")} /><B big i="source" l="Sources" run={() => show("sources")} /><S><B i="import" l="Import Spreadsheet / CSV" run={importMaterials} /><B i="export" l="Save My Materials" dd={e => openMenu(e, [{ label: "As a database (.datdb), to share", run: () => saveMine("datdb") }, { label: "As a spreadsheet (.xlsx)", run: () => saveMine("xlsx") }, { label: "As CSV", run: () => saveMine("csv") }])} /><B i="db" l="Open Database" run={openDatabase} /></S></G>
      <G l="Properties"><S><B i="fx" l="Formula Property" title="A property of your own: a formula of other properties" run={() => editFormulas()} /><B i="units" l={imperial() ? "Imperial Units" : "SI Units"} run={() => setUnits(imperial() ? "si" : "imperial")} /><N i="image" l="Pictures" id="A10" /></S></G>
      <G l="Find" low><S><B i="search" l="Find a Material" title="Search by name, designation, synonym or use (Ctrl+K)" run={palette} /><B i="save" l="Save" run={() => C.save()} /><B i="print" l="Print" run={C.print} /></S></G>
    </Show>
    <Show when={tab() === "report"}>
      <G l="Compare"><B big i="compare" l="Compare" title="Two to six materials side by side" run={() => show("compare")} /><B big i="radar" l="Radar Chart" run={() => show("compare")} /></G>
      <G l="Report"><B big i="report" l="Selection Report" title="Requirements, stages, charts, shortlist and datasheets in one document" run={() => show("report")} /><S><B i="print" l="Print" run={C.print} /><B i="export" l="Results to a Spreadsheet" run={() => exportResults("xlsx")} /><B i="export" l="Results as CSV" run={() => exportResults("csv")} /></S></G>
      <G l="Eco"><B big i="eco" l="Eco Audit" title="Energy and CO₂ through the product's life" run={() => show("eco")} /><S><B i="bar" l="Eco Charts" title="Each life phase, and options side by side" run={() => show("eco")} /><B i="eco" l="Greener Substitutes" title="Materials that do the job of the selected one with less CO₂" run={() => greener(cur())} /></S></G>
      <G l="Process"><B big i="process" l="Process Selection" title="Which processes can make your part, and what it costs" run={() => show("process")} /><S><B i="list" l="Processes" title="Every process record" run={() => show("processes")} /><B i="bar" l="Cost Model" title="Cost per part against batch size" run={() => show("process")} /></S></G>
    </Show>
    <Show when={tab() === "view"}>
      <G l="Views"><B big i="atlas" l="Chart" run={() => show("charts")} /><B big i="tree" l="Browse" run={() => show("browse")} /><B big i="results" l="Results" run={() => show("results")} /><S><B i="filter" l="Stages" run={() => show("stages")} /><B i="db" l="Data" run={() => show("data")} /><B i="setup" l="Setup" run={() => show("setup")} /></S></G>
      <G l="Zoom" low><S><B i="zin" l="Zoom In" run={() => C.zoom(1.4)} /><B i="zout" l="Zoom Out" run={() => C.zoom(1 / 1.4)} /><B i="fit" l="Fit" run={C.fit} /></S></G>
      <G l="Theme" low><S><For each={[["auto", "Auto (Windows)"], ["light", "Light"], ["dark", "Dark"]]}>{([k, l]) => <B i="style" l={l} on={theme() === k} run={() => setTheme(k)} />}</For></S></G>
    </Show>
    <Show when={tab() === "help"}>
      <G l="Learn"><B big i="manual" l="Guide" title="The Datum Atlas Guide (PDF): every part of the app, step by step" run={() => D.guide()} /><B big i="report" l="Getting Started" title="Getting Started: a short walk-through of the open module, and of every other" run={() => D.gettingStarted()} /><B big i="info" l="Show Hints Again" title="Bring back the hint cards you closed" run={() => { showHintsAgain(); D.toastInfo("The hint cards are back."); }} /><B big i="list" l="Roadmap" title="Everything Datum Atlas will do, and when" run={() => setBackstage("roadmap")} /><B big i="info" l="Glossary" title="Bubble, envelope, index and other terms" run={() => D.glossary()} /><B big i="help" l="What Is This Tool?" title="Every tool explained: click a ? beside a tool, or pick one here" dd={e => openMenu(e, Object.entries(HELP).map(([k, h]) => ({ label: h.t, run: () => helpCard(k) })))} /><B big i="keys" l="Shortcuts" run={() => D.shortcuts()} /><B big i="search" l="Tell Me" run={palette} /></G>
      <G l="Assistant" low><B big i="link" l="Use with an AI Assistant" title="Connect an AI assistant to Datum Atlas through the command line" run={() => D.assistant()} /></G>
      <G l="Datum Atlas on GitHub" low><B big i="github" l="GitHub" title="The project and its code" run={() => call("open_url", { url: GH })} /><B big i="tag" l="Releases" title="Every version and its change log" run={() => call("open_url", { url: `${GH}/releases` })} /><B big i="bug" l="Report an Issue" run={() => call("open_url", { url: `${GH}/issues/new` })} /></G>
      <G l="Python engine" low><B big i="info" l="Engine" title="The built-in Python engine that draws the analysis graphs: its versions" run={() => call<any>("engine").then(e => e?.versions ? D.toastInfo(`Python ${e.versions.python}, numpy ${e.versions.numpy}, matplotlib ${e.versions.matplotlib}.`) : D.toastInfo(`The Python engine is not running: ${e?.error ?? "unknown"}`))} />
        <B big i="upd" l="Restart Engine" title="Stop the Python engine and start a fresh one" run={restartEngine} /></G>
      <G l="Updates" low><B big i="upd" l="Check for Updates" run={() => setBackstage("about")} /></G>
    </Show>
  </section>
);
