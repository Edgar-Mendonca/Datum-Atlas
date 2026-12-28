// UI tests: the built window (ui/dist) in Chromium, with the real engine behind a mocked Tauri
// bridge (cargo run -p datum-atlas-core --example bridge answers one JSON line per request).
// Run: npm run test:ui   (or: npm run build:ui && cargo build -p datum-atlas-core --example bridge && node tests_ui/run.cjs)
// SHOTS=dir saves a screenshot of each step there.
const { chromium } = require("playwright");
const fs = require("fs"), http = require("http"), path = require("path"), { spawn } = require("child_process"), readline = require("readline");
const root = path.join(__dirname, "../ui/dist");
const types = { ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".html": "text/html" };
const srv = http.createServer((q, r) => {
  const f = path.join(root, q.url === "/" ? "index.html" : decodeURIComponent(q.url.split("?")[0]));
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": types[path.extname(f)] ?? "application/octet-stream" }); r.end(b); });
});
const PAGE_MOD = { Setup: "Select", Charts: "Select", Stages: "Select", Results: "Select", Compare: "Select", Index: "Select", Report: "Select", Browse: "Library", Datasheet: "Library", Data: "Library", Sources: "Library", "Eco audit": "Eco", Eco: "Eco", Process: "Make", Processes: "Make", Structures: "Microstructure", Elements: "Crystal", Lattice: "Crystal", Tensile: "Testing", Hardness: "Testing", Fatigue: "Testing", Creep: "Testing", Images: "Microstructure", Generator: "Microstructure", Maps: "EBSD", Grains: "EBSD", "Pole figures": "EBSD", "Strain maps": "DIC", "By grain": "DIC", "E–pH": "Corrosion", Galvanic: "Corrosion", Kinetics: "Corrosion", Patterns: "Diffraction", Peaks: "Diffraction", Phases: "Diffraction", "Phase ID": "Diffraction" };
/** Opens a page: switches module first when the page is in another module. */
const goTo = async (p, t) => {
  if (t === "Eco") t = "Eco audit";
  if (!(await p.$(`.side .sstep[data-p="${t}"]`))) { await p.click(`.side .smod[data-m="${PAGE_MOD[t]}"]`); await p.waitForTimeout(250); }
  await p.click(`.side .sstep[data-p="${t}"]`);
};
/** Opens a ribbon tab, opening a page of a module that has it first. */
const tabTo = async (p, t) => { if (t === "Data") { await goTo(p, "Browse"); t = "Home"; } if (!(await p.$(`.tabs button:text-is("${t}")`))) await goTo(p, t === "Data" ? "Browse" : "Charts"); await p.click(`.tabs button:text-is("${t}")`); };
let failed = 0;
/** The text of a page's engine graph, once it has drawn (and, if given, once it shows `want`). */
const graphOfP = (p) => async (sel, want = "") => { await p.waitForFunction(([s, w]) => { const g = document.querySelector(`${s} .pgraph .gsvg svg`); return !!g && g.textContent.includes(w); }, [sel, want], { timeout: 60000 }).catch(() => {}); return p.textContent(`${sel} .pgraph .gsvg`).catch(() => ""); };
const check = (name, ok, info = "") => { console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : "  " + info}`); if (!ok) failed++; };

// The engine: requests go in order, answers come back in order.
const exe = path.join(__dirname, "../target/debug/examples/bridge" + (process.platform === "win32" ? ".exe" : ""));
const eng = spawn(exe, [], { stdio: ["pipe", "pipe", "inherit"] }), waiting = [];
readline.createInterface({ input: eng.stdout }).on("line", l => waiting.shift()(JSON.parse(l)));
const ask = (cmd, args) => new Promise(ok => { waiting.push(ok); eng.stdin.write(JSON.stringify({ cmd, args: args ?? {} }) + "\n"); });

(async () => {
  await new Promise(ok => srv.listen(0, ok));
  const url = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const graphOf = graphOfP(p);
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  await p.exposeFunction("__engine", async (cmd, args) => ask(cmd, args));
  await p.addInitScript(() => {
    // Hint cards start closed so the pages keep their layout; the 0.3.29 checks bring them back.
    try { if (!sessionStorage.getItem("hints-set")) { localStorage.setItem("datum-atlas-hints-off", JSON.stringify(["library", "select", "eco", "make", "micro", "crystal", "xrd", "testing", "ebsd", "dic", "corrosion", "heat"])); sessionStorage.setItem("hints-set", "1"); } } catch { }
    const opts = { theme: "light", autosave: 0, beta: false, openLast: false, labels: false, guides: true, dpi: 300, paper: "A4", landscape: true, company: "", logo: "" };
    const fixed = { options: opts, startup_file: null, recovery: null, check_update: null, recent: [], version: "test", copy_text: null, save_file: null, set_options: undefined, export_results: "C:/Selection results.xlsx", export_database: "C:/My materials.datdb", guide: "C:/Users/me/Downloads/Datum Atlas Guide.pdf" };
    const engine = ["state", "apply", "history", "new_project", "templates", "database", "save_material", "delete_material", "goal_list", "databases", "open_database", "close_database", "import_preview", "import_materials", "eco_data", "substitutes", "processes", "microstructure", "elements", "composition", "crystal", "crystal_info", "tensile_read", "tensile_example", "lab_example", "test_material", "image_analyse", "image_example", "image_keep", "image_kept", "synth_generate", "synth_csv", "synth_ebsd", "ipf_key", "ebsd_open", "ebsd_example", "ebsd_draw", "ebsd_grains", "ebsd_figure", "dic_open", "dic_example", "dic_draw", "dic_profile", "dic_link", "dic_link_example", "heat_steel", "heat_temper", "corrosion_info", "pourbaix", "galvanic", "kinetics", "xrd_open", "xrd_example", "xrd_remove", "xrd_analyse", "xrd_plot", "cif_open", "cif_example", "cif_remove", "cif_pattern", "cod_status", "cod_download", "cod_import", "phase_search", "xrd_example_mix", "graph", "graph_export", "engine", "restart_engine", "save", "open"];
    window.__calls = [];
    window.__TAURI__ = { core: { invoke: async (c, a) => {
      window.__calls.push([c, a]);
      if (engine.includes(c)) { const r = await window.__engine(c, a); if ("err" in r) throw r.err; return r.ok; }
      if (c === "set_options") { const r = await window.__engine("state", {}); return r.ok; }
      return c in fixed ? fixed[c] : null;
    } }, event: { listen: async () => () => {} } };
  });
  const shot = async n => { if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, `${n}.png`) }); };
  await p.goto(url);
  await p.waitForTimeout(800);
  await shot("01-home");

  // 1. File › Home: design problems, and opening one shows its chart.
  check("Home lists the design problems", (await p.$$(".home .hsec .tile")).length >= 6);
  await p.getByText("Light, stiff beam", { exact: true }).click();
  await p.waitForTimeout(600);
  check("the backstage closes on a template", !(await p.$(".bs")));
  const nb = await p.$$eval(".cbox ellipse.bub", e => e.length), nh = await p.$$eval(".cbox path.hull", e => new Set(e.map(x => x.getAttribute("fill"))).size);
  check("the chart draws a bubble per material", nb >= 100, String(nb));
  check("every family has its envelope", nh === 7, String(nh));
  check("log ticks are labelled in decades", (await p.textContent(".cbox svg")).includes("1000") && (await p.textContent(".cbox svg")).includes("0.01"));
  check("the line shows its index and value", /E½\/ρ = 0\.00\d+/.test(await p.textContent(".cbox svg")), await p.textContent(".cbox svg"));
  const pass0 = +(await p.textContent(".pcount b"));
  check("the stage panel counts what passes", pass0 > 5 && pass0 < 100, String(pass0));
  await shot("02-beam");

  // 2. Hover shows the ranges; a click shows the material beside the chart.
  const box = await p.$eval(".cbox", e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const bub = await p.$eval('.cbox ellipse.bub[data-id="al-6061-t6"]', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.move(bub.x, bub.y);
  await p.waitForTimeout(200);
  const tip = await p.textContent(".gtip").catch(() => "");
  check("hover shows the material and its ranges", tip.includes("Aluminium") && tip.includes("kg/m³") && tip.includes("GPa"), tip);
  const under = await p.textContent(".gtip b");
  await p.mouse.click(bub.x, bub.y);
  await p.waitForTimeout(200);
  check("a click (even on the selection line) shows its datasheet beside the chart", (await p.textContent(".mcard h3").catch(() => "")) === under, under);
  await p.mouse.dblclick(bub.x, bub.y);
  await p.waitForTimeout(300);
  const sheet = await p.textContent(".sheetpage").catch(() => "");
  check("a double-click opens the full datasheet with references", sheet.includes(under) && sheet.includes("Young's modulus") && sheet.includes("References") && /MIL-HDBK|Tables of Physical/.test(sheet), sheet.slice(0, 200));
  check("missing values show as no data, not zero", sheet.includes("no data"));
  await shot("03-datasheet");
  await goTo(p, "Charts");
  await p.waitForTimeout(300);

  // 3. Dragging the selection line changes the pass count (moving it down lets more through).
  const h = await p.$eval(".cbox circle.selh", e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.move(h.x, h.y); await p.mouse.down(); await p.mouse.move(h.x, h.y + 60, { steps: 6 }); await p.mouse.up();
  await p.waitForTimeout(400);
  const pass1 = +(await p.textContent(".pcount b"));
  check("dragging the index line down lets more materials pass", pass1 > pass0, `${pass0} → ${pass1}`);
  check("the drag is one Select edit", (await p.evaluate(() => window.__calls.filter(c => c[0] === "apply" && c[1].op.Select).length)) === 1);

  // 4. A limit stage; results match the stages and give reasons.
  await goTo(p, "Stages");
  await p.waitForTimeout(200);
  await p.getByText("Add a limit", { exact: true }).first().click();
  await p.waitForTimeout(300);
  check("the goal added its suggested limit, marked", (await p.textContent(".stagespage")).includes("from the goal"));
  await p.locator(".limit input[placeholder=min]").last().fill("150"); await p.keyboard.press("Tab");
  await p.waitForTimeout(300);
  await shot("04-stages");
  await goTo(p, "Results");
  await p.waitForTimeout(300);
  const st = await p.evaluate(async () => { const s = await window.__TAURI__.core.invoke("state"); return { pass: s.results.pass, rows: s.results.rows.filter(r => r.pass).map(r => r.name) }; });
  const listed = await p.$$eval(".tbl.results tbody tr", rs => rs.map(r => r.children[1].querySelector("b").textContent));
  check("the results table lists exactly what passes", JSON.stringify(listed) === JSON.stringify(st.rows), `${listed.length} vs ${st.rows.length}`);
  check("results are ranked with × best", (await p.textContent(".tbl.results thead")).includes("× best") && (await p.textContent(".tbl.results tbody tr td:nth-child(5)")) === "1");
  await p.click(".resultspage .chk input");
  await p.waitForTimeout(200);
  check("failures say why", /Max service temperature .* < 150 °C/.test(await p.textContent(".tbl.results")));
  await shot("05-results");

  // 5. Browse: tree filters the table; selection and Ctrl+C give TSV.
  await goTo(p, "Browse");
  await p.waitForTimeout(300);
  const all = await p.$$eval(".bgrid tbody tr", r => r.length);
  await p.click(".tree button:has-text('Polymers')");
  await p.waitForTimeout(200);
  const poly = await p.$$eval(".bgrid tbody tr", r => r.length);
  check("the family tree filters the table", all >= 100 && poly > 10 && poly < all, `${all} → ${poly}`);
  const c1 = await p.$(".bgrid tbody tr:nth-child(2) td:nth-child(1)"), c2 = await p.$(".bgrid tbody tr:nth-child(4) td:nth-child(5)");
  await c1.click(); await c2.click({ modifiers: ["Shift"] });
  await p.keyboard.press("Control+c");
  await p.waitForTimeout(200);
  const copied = await p.evaluate(() => window.__calls.filter(c => c[0] === "copy_text").pop()?.[1].text ?? "");
  check("Ctrl+C copies the selected cells as TSV with headings", copied.split("\n").length === 4 && copied.split("\n")[0].split("\t").length === 5 && copied.includes("Young's modulus (GPa)"), JSON.stringify(copied.slice(0, 120)));
  check("Sum/Average/Count of the selection", (await p.textContent(".fbar .agg")).includes("Count"));
  await shot("06-browse");

  // 6. Add a material of your own: it needs a source, then appears everywhere.
  await p.click(".btools .btn.pri");
  await p.waitForTimeout(300);
  check("the Add Material window explains what is needed", (await p.textContent(".howto")).includes("Density") && (await p.textContent(".howto")).includes("Where the values come from"));
  await p.fill('.amform input[placeholder^="e.g. Aluminium"]', "Test alloy X");
  await p.fill('.amvals tbody tr:nth-child(1) td:nth-child(2) input', "2750");
  await p.click(".dtabs button:has-text('Mechanical')");
  await p.fill('.amvals tbody tr:nth-child(1) td:nth-child(2) input', "71");
  await p.fill('.amvals tbody tr:nth-child(1) td:nth-child(3) input', "73");
  await p.click(".dlg footer .btn.pri");
  await p.waitForTimeout(300);
  check("saving without a source asks for one", (await p.textContent("#toast").catch(() => "")).includes("come from") && !!(await p.$(".addmat")));
  await p.fill('.amform input[placeholder^="e.g. Supplier"]', "Test report 7");
  await shot("07-addmat");
  await p.click(".dlg footer .btn.pri");
  await p.waitForSelector(".sheetpage h1", { timeout: 8000 }).catch(() => {});
  const h1 = await p.textContent(".sheetpage h1").catch(() => "");
  check("the material is saved and its datasheet opens", h1.startsWith("Test alloy X") && (await p.textContent(".refs")).includes("Test report 7"), h1 + " | " + await p.textContent("#toast").catch(() => ""));
  check("a datasheet has a micrograph slot that says when there is none", (await p.textContent(".micrograph")).includes("No open-licence micrograph"));
  await p.click('.micrograph button:has-text("Typical structure")');
  await p.waitForTimeout(500);
  check("“Typical structure” opens the Microstructure module on that material", (await p.textContent(".side .smod.on")).includes("Micro") && !!(await p.$(".structpage .focus .micro svg")) && (await p.$$(".structpage .scard")).length >= 30);
  check("the sidebar lists the modules and the planned ones with their release", (await p.textContent(".side")).includes("Library") && (await p.textContent(".side .smod.soon")).includes("Heat treatment0.3.35"));
  // Crystal › Elements: the periodic table, an element card, colour by a property, composition.
  await goTo(p, "Elements");
  await p.waitForSelector(".elpage .el");
  check("Crystal › Elements shows the 118 elements on a periodic table", (await p.$$(".elpage .pt .el")).length === 118 && (await p.textContent(".side .smod.on")).includes("Crystal"));
  await p.click('.elpage .el:has(b:text-is("Cu"))');
  const card = await p.textContent(".elcard");
  check("clicking an element opens its card with values, sources and materials", card.includes("Copper") && card.includes("FCC") && card.includes("8,960 kg/m³") && card.includes("Standard atomic weights") && (await p.$$(".elcard .elmats button")).length > 0, card.slice(0, 300));
  await p.fill(".elfind", "Og"); await p.press(".elfind", "Enter");
  check("an unknown value is a gap, never zero", (await p.textContent(".elcard")).includes("Oganesson") && (await p.textContent(".elcard")).includes("No reliable value known"));
  await p.selectOption(".eltools select", "density");
  check("colouring by a property shades the table and marks the gaps", (await p.$$(".elpage .el.gap")).length >= 15 && (await p.textContent(".eltools")).includes("log scale"));
  await p.fill(".compin", "Al2(SO4)3"); await p.press(".compin", "Enter"); await p.waitForTimeout(200);
  check("composition works out a formula's molar mass", (await p.textContent(".compbox")).includes("342.13"), await p.textContent(".compbox"));
  await p.selectOption(".comprow select", "wt"); await p.fill(".compin", "Fe C 0.8"); await p.press(".compin", "Enter"); await p.waitForTimeout(200);
  check("weight percent turns into atom percent, with the balance", (await p.textContent(".compbox")).includes("3.61") && (await p.textContent(".compbox")).includes("99.200"), await p.textContent(".compbox"));
  await p.fill(".compin", "Fe 60 C 30"); await p.press(".compin", "Enter"); await p.waitForTimeout(200);
  check("a composition that does not add up says why", (await p.textContent(".compbox .err").catch(() => "")).includes("not 100"));
  await shot("elements");
  // Crystal › Calculators: from an element's card, a structure, spacings, angles, peaks, projection.
  await p.click('.elpage .el:has(b:text-is("Al"))'); await p.click(".elcard .tocalc"); await p.waitForSelector(".calcpage .cfacts");
  const facts = await p.textContent(".calcpage .cfacts");
  check("an element opens in the calculators with its structure and density", facts.includes("Face-centred cubic") && facts.includes("Atoms per cell4") && /2,69\d kg/.test(facts), facts);
  const pk = await p.$$eval(".calcpage .peaks tbody tr", rs => rs.map(r => r.textContent));
  check("the X-ray pattern of FCC aluminium starts (111), (200) at 38.5° and 44.7°", pk[0].startsWith("(111)8") && pk[0].includes("38.50") && pk[1].startsWith("(200)6") && pk[1].includes("44.7"), pk.slice(0, 2).join(" | "));
  await p.fill(".calcpage .h1 input >> nth=2", "1"); await p.press(".calcpage .h1 input >> nth=2", "Tab"); await p.waitForTimeout(200);
  check("a plane's spacing and the angle between planes", (await p.textContent(".calcpage")).includes("2.3380") && (await p.textContent(".calcpage")).includes("54.736"), await p.textContent(".calcpage .cform"));
  check("the stereographic projection draws the poles", (await p.$$(".calcpage .stereo circle")).length > 20);
  await p.selectOption(".calcpage .csrc", "rocksalt"); await p.waitForTimeout(150);
  await p.fill(".calcpage .ca", "5.64"); await p.press(".calcpage .ca", "Tab"); await p.fill(".calcpage .sp1", "Na"); await p.press(".calcpage .sp1", "Tab"); await p.fill(".calcpage .sp2", "Cl"); await p.press(".calcpage .sp2", "Tab"); await p.waitForTimeout(250);
  await p.waitForFunction(() => (document.querySelector(".calcpage .cdens")?.textContent ?? "").includes("2,16"), null, { timeout: 15000 }).catch(() => {});
  check("a two-element structure (rock salt) works out its density", (await p.textContent(".calcpage .cdens")).includes("2,16"), await p.textContent(".calcpage .cdens"));
  await p.fill(".calcpage .lam", "0"); await p.press(".calcpage .lam", "Tab"); await p.waitForTimeout(200);
  check("a wrong wavelength says why", (await p.textContent(".calcpage .err").catch(() => "")).includes("wavelength"));
  await p.fill(".calcpage .lam", "1.5418"); await p.press(".calcpage .lam", "Tab"); await p.waitForTimeout(150);
  await shot("calculators");
  // Testing › Tensile: import a machine export, results, the example, leaving one out, true curves.
  await goTo(p, "Tensile");
  check("Testing › Tensile starts empty and says how to begin", (await p.textContent(".tenspage .tempty")).includes("Import"));
  await p.click(".tenspage .timport"); await p.waitForSelector(".tenspage .tadd");
  check("an export's heading lines are skipped and its columns guessed", (await p.textContent(".tadd")).includes("after 3 lines of heading") && (await p.$eval(".tadd .txcol", s => s.selectedOptions[0].textContent)) === "Extension (mm)" && (await p.$eval(".tadd .tycol", s => s.selectedOptions[0].textContent)) === "Load (kN)", await p.textContent(".tadd"));
  await p.fill(".tadd .td", "5"); await p.press(".tadd .td", "Tab"); await p.fill(".tadd .tl0", "25"); await p.press(".tadd .tl0", "Tab");
  await p.click(".tadd .tok"); await p.waitForSelector(".tenspage .tres");
  const row = await p.$$eval(".tenspage .tres tbody tr:first-child td", t => t.map(x => x.textContent));
  check("the specimen's results come out of its curve (E 200 GPa, n 0.18)", row[1].startsWith("199.") || row[1].startsWith("200."), row.join(" | "));
  check("…and n is the one the curve was made with", row[7] === "0.180", row.join(" | "));
  await p.click(".tenspage .texample"); await p.waitForFunction(() => document.querySelectorAll(".tenspage .tspec tbody tr").length === 4, null, { timeout: 30000 }).catch(() => {});
  check("the made-up example adds three specimens, named so", (await p.$$(".tenspage .tspec tbody tr")).length === 4 && (await p.$$eval(".tenspage .tspec input:not([type=checkbox])", x => x.map(i => i.value).join())).includes("made-up data"), String((await p.$$(".tenspage .tspec tbody tr")).length));
  const sd0 = await p.textContent(".tenspage .tres tr.stat:nth-of-type(6)");
  await p.click(".tenspage .tspec tbody tr:first-child input[type=checkbox]"); await p.waitForTimeout(300);
  check("leaving a specimen out changes the statistics", (await p.textContent(".tenspage .tres tr.stat:nth-of-type(6)")) !== sd0 && !!(await p.$(".tenspage .tres tr.off")));
  await p.click(".tenspage .ttrue"); await p.waitForTimeout(150);
  check("true stress and strain are drawn by the graph engine (matplotlib)", (await graphOf(".tenspage", "True stress")).includes("True stress"));
  // Hover over the graph: the nearest point's values.
  { const b = await p.$eval(".tenspage .pgraph .gbox", e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }); let shown = false;
    for (let k = 0; k < 40 && !shown; k++) { await p.mouse.move(b[0] + b[2] * (0.15 + k * 0.02), b[1] + b[3] * (0.2 + (k % 8) * 0.08)); shown = !!(await p.$(".tenspage .gtip")); }
    check("hovering a graph shows the nearest point's values", shown); }
  check("graphs can be exported for publication (PNG, SVG, PDF)", (await p.$$(".tenspage .gbar button.lnk")).length === 3);
  await p.click(".tenspage .ttrue");
  await shot("tensile");
  // Testing › Hardness, Fatigue, Creep, and a material of the results.
  await goTo(p, "Hardness");
  await p.fill(".labpage .hname", "Plate A"); await p.fill(".labpage .hvals", "200, 210\n220"); await p.click(".labpage .hadd"); await p.waitForTimeout(250);
  const hr = await p.$$eval(".labpage .hres tbody tr:first-child td", t => t.map(x => x.textContent));
  check("hardness readings give their mean, spread, interval and Tabor's estimate", hr[3] === "210.0" && hr[4] === "10.0" && hr[6] === "185.2 to 234.8" && hr[9] === "686", hr.join(" | "));
  await goTo(p, "Fatigue");
  await p.fill(".labpage .fvals", "500 512\n400 4768\n300 84668\n150 10000000 r"); await p.click(".labpage .fadd"); await p.waitForTimeout(250);
  const ft = await p.textContent(".labpage .fres");
  check("an S–N fit gives Basquin's constants and the strength at 10^7 cycles", ft.includes("1,000") && ft.includes("-0.1000") && ft.includes("186 MPa") && (await graphOf(".labpage", "Cycles to failure")).includes("Cycles to failure"), ft);
  await goTo(p, "Creep");
  await p.click(".labpage .labex"); await p.waitForTimeout(300);
  await p.waitForFunction(() => /rupture at .* h: \d+ MPa/.test(document.querySelector(".labpage .cres2")?.textContent ?? ""), null, { timeout: 30000 }).catch(() => {});
  const ct = await p.textContent(".labpage .cres2");
  check("the made-up example gives a Larson–Miller fit and a stress to rupture", ct.includes("C = 20.0") && /rupture at 600 °C in 1\.00 × 10⁵ h: \d+ MPa/.test(ct), ct);
  await p.fill(".labpage .lmpc", "0"); await p.press(".labpage .lmpc", "Tab"); await p.waitForTimeout(250);
  check("C can be found from the tests", (await p.textContent(".labpage .cres2")).includes("(found: the best fit)"));
  await shot("creep");
  await p.click(".labpage .mkmat"); await p.waitForSelector(".addmat");
  const src = await p.inputValue('.amform input[placeholder^="e.g. Supplier"]');
  check("the results become a material of your own, with the tests as its source", src.includes("Tests in the project") && (await p.inputValue(".addmat input >> nth=0")).includes("(tested)"), src);
  await p.fill('.amvals tbody tr:nth-child(1) td:nth-child(2) input', "7850");
  await p.click(".dlg footer .btn.pri"); await p.waitForTimeout(400);
  check("…and it is saved with its values", (await p.textContent(".sheetpage h1").catch(() => "")).includes("(tested)"), await p.textContent("#toast").catch(() => "") + " / " + (await p.textContent(".dlg").catch(() => "")).slice(0, 400));
  if (await p.$(".dlg")) { await p.keyboard.press("Escape"); await p.waitForTimeout(200); }
  /** Waits until the page has stopped measuring and stays stopped (an example loads, then measures). */
  const idle = async () => { let quiet = 0; for (let k = 0; k < 300 && quiet < 4; k++) { await p.waitForTimeout(150); quiet = (await p.$(".imgpage .ibusy")) ? 0 : quiet + 1; } };
  // Microstructure › Images: the made-up image, its particles, a manual threshold, the bright phase.
  await goTo(p, "Images");
  check("Image analysis starts empty and says how to begin", (await p.textContent(".imgpage .tempty")).includes("Open a micrograph"));
  await p.click(".imgpage .iex"); await p.waitForSelector(".imgpage .ires"); await idle();
  const icount = +(await p.textContent(".imgpage .icount"));
  check("the made-up image's particles are found and measured in µm", icount >= 50 && icount <= 60 && (await p.textContent(".imgpage .iecd")).includes("µm") && (await graphOf(".imgpage", "Equivalent diameter")).includes("Equivalent diameter"), String(icount));
  const f0 = await p.textContent(".imgpage .ifrac");
  await p.click(".imgpage .iauto"); await p.fill(".imgpage .ithr", "20"); await p.dispatchEvent(".imgpage .ithr", "input"); await idle();
  check("a hand-set threshold changes the area fraction", (await p.textContent(".imgpage .ifrac")) !== f0, f0 + " → " + await p.textContent(".imgpage .ifrac"));
  await p.click(".imgpage .iauto"); await idle();
  await p.fill(".imgpage .iscale", "0"); await p.press(".imgpage .iscale", "Tab"); await idle();
  check("without a scale the sizes are in pixels and a note says so", (await p.textContent(".imgpage .iecd")).includes("px") && (await p.textContent(".imgpage")).includes("Not calibrated"));
  await p.fill(".imgpage .iscale", "0.5"); await p.press(".imgpage .iscale", "Tab"); await idle();
  await shot("images");
  await p.selectOption(".imgpage .imode", "grains"); await idle(); await p.click(".imgpage .iex"); await p.waitForFunction(() => document.querySelector(".imgpage .ibottom")?.value === "0", null, { timeout: 20000 }); await idle();
  check("grain size by intercept and by area, with G", +(await p.textContent(".imgpage .igg")) > 5 && (await p.textContent(".imgpage .igl")).includes("µm"), await p.textContent(".imgpage .igrain"));
  await p.selectOption(".imgpage .imode", "nodularity"); await idle(); await p.click(".imgpage .iex"); await idle();
  await p.waitForFunction(() => /\d/.test(document.querySelector(".imgpage .inoda")?.textContent ?? ""), null, { timeout: 20000 }).catch(() => {});
  const nod = parseFloat(await p.textContent(".imgpage .inoda"));
  check("graphite nodularity tells nodules from flakes", nod > 40 && nod < 95, String(nod));
  await p.selectOption(".imgpage .imode", "coating"); await idle(); await p.click(".imgpage .iex"); await idle();
  const cm = parseFloat(await p.textContent(".imgpage .icm"));
  check("coating thickness of the made-up layer (about 60 µm)", cm > 50 && cm < 70, String(cm));
  await p.selectOption(".imgpage .imode", "particles");
  // Microstructure › Generator: a map made to order, measured back, and sent to image analysis.
  const sidle = async () => { let quiet = 0; for (let k = 0; k < 300 && quiet < 4; k++) { await p.waitForTimeout(150); quiet = (await p.$(".synthpage .sbusy")) ? 0 : quiet + 1; } };
  await goTo(p, "Generator"); await sidle();
  const secd = parseFloat(await p.textContent(".synthpage .secd"));
  check("the generator makes a map of about the asked grain size (25 µm)", secd > 18 && secd < 29 && +(await p.textContent(".synthpage .sgrains")) > 100, String(secd));
  await p.fill(".synthpage .saspect", "4"); await p.dispatchEvent(".synthpage .saspect", "input"); await sidle();
  check("elongated grains measure elongated", parseFloat(await p.textContent(".synthpage .sasp")) > 3, await p.textContent(".synthpage .sasp"));
  await p.fill(".synthpage .sphase", "0.4"); await p.dispatchEvent(".synthpage .sphase", "input"); await sidle();
  const sp2 = parseFloat(await p.textContent(".synthpage .sp2"));
  check("a second phase of the asked fraction (40 %)", sp2 > 35 && sp2 < 50, String(sp2));
  await p.fill(".synthpage .saspect", "1"); await p.dispatchEvent(".synthpage .saspect", "input"); await p.fill(".synthpage .sphase", "0"); await p.dispatchEvent(".synthpage .sphase", "input"); await sidle();
  await shot("generator");
  await p.selectOption(".synthpage .stexture", "cube"); await sidle();
  check("a Cube texture comes back: most grains within 15°, many low-angle boundaries", parseFloat(await p.textContent(".synthpage .stex")) > 80 && parseFloat(await p.textContent(".synthpage .slow")) > 40, await p.textContent(".synthpage .sres"));
  await p.selectOption(".synthpage .scolour", "ipf"); await p.waitForTimeout(400);
  check("the map can be coloured by orientation, with the IPF key", (await p.$$(".synthpage .ipfkey rect")).length > 100);
  await shot("texture");
  await p.selectOption(".synthpage .stexture", "random"); await sidle();
  const mis = parseFloat(await p.textContent(".synthpage .smis"));
  check("random grains have the random mean misorientation (about 40.7°)", mis > 37 && mis < 44, String(mis));
  await p.selectOption(".synthpage .scrystal", "hex"); await p.selectOption(".synthpage .stexture", "basal"); await sidle();
  check("a hexagonal basal texture", parseFloat(await p.textContent(".synthpage .stex")) > 80);
  await p.selectOption(".synthpage .scrystal", "cubic"); await p.selectOption(".synthpage .scolour", "grains"); await sidle();
  await p.click(".synthpage .stoimg"); await p.waitForSelector(".imgpage .igrain"); await idle();
  check("the map opens in image analysis, calibrated, measuring grain size", (await p.inputValue(".imgpage .iscale")) === "1" && parseFloat(await p.textContent(".imgpage .igl")) > 8, await p.textContent(".imgpage .igrain"));
  // EBSD › Maps: an .ang export with two grains and a strip not indexed; the made-up map.
  const eidle = async () => { let quiet = 0; for (let k = 0; k < 300 && quiet < 4; k++) { await p.waitForTimeout(150); quiet = (await p.$(".ebsdpage .ebusy")) ? 0 : quiet + 1; } };
  await goTo(p, "Maps");
  check("EBSD starts empty and says what it opens", (await p.textContent(".ebsdpage .tempty")).includes(".ang"));
  await p.click(".ebsdpage .eopen"); await p.waitForSelector(".ebsdpage .esum"); await eidle();
  check("an .ang export opens: grid, step, phase and indexed share", (await p.textContent(".ebsdpage h2")).includes("40 × 30 points, step 0.500") && (await p.textContent(".ebsdpage .ephases")).includes("Ferrite") && (await p.textContent(".ebsdpage .eidx")).includes("96.7"), await p.textContent(".ebsdpage .esum"));
  const px = async (x, y) => p.$eval(".ebsdpage canvas", (c, [x, y]) => Array.from(c.getContext("2d").getImageData(x, y, 1, 1).data.slice(0, 3)), [x, y]);
  check("Cube shows red and Goss green on the orientation map; unindexed points black", JSON.stringify(await px(5, 5)) === "[255,0,0]" && JSON.stringify(await px(30, 5)) === "[0,255,0]" && JSON.stringify(await px(5, 29)) === "[0,0,0]", JSON.stringify([await px(5, 5), await px(30, 5), await px(5, 29)]));
  await p.selectOption(".ebsdpage .ekind", "quality"); await eidle();
  check("the image quality map", JSON.stringify(await px(5, 5)) !== "[255,0,0]");
  await p.click(".ebsdpage .eex"); await eidle();
  check("the made-up map has two phases", (await p.$$(".ebsdpage .ephases tbody tr")).length === 2);
  await p.selectOption(".ebsdpage .ekind", "ipf"); await eidle();
  await shot("ebsd");
  const gidle = async () => { let quiet = 0; for (let k = 0; k < 300 && quiet < 4; k++) { await p.waitForTimeout(150); quiet = (await p.$(".ebsdpage .gbusy")) ? 0 : quiet + 1; } };
  await goTo(p, "Grains"); await gidle();
  const gn = +(await p.textContent(".ebsdpage .ggrains"));
  check("EBSD grains are found from the orientations, with their size", gn > 80 && parseFloat(await p.textContent(".ebsdpage .gecd")) > 8 && parseFloat(await p.textContent(".ebsdpage .ghigh")) > 70, String(gn));
  await p.fill(".ebsdpage .gtol", "30"); await p.press(".ebsdpage .gtol", "Tab"); await gidle();
  check("a wider tolerance joins grains", +(await p.textContent(".ebsdpage .ggrains")) < gn);
  await p.fill(".ebsdpage .gtol", "10"); await p.press(".ebsdpage .gtol", "Tab");
  await p.selectOption(".ebsdpage .gkind", "schmid"); await gidle();
  const sf = parseFloat(await p.textContent(".ebsdpage .gsf"));
  check("Schmid factors (between 0.27 and 0.5)", sf > 0.3 && sf < 0.5, String(sf));
  await p.selectOption(".ebsdpage .gkind", "boundaries"); await gidle();
  await shot("ebsdgrains");
  const pidle = async () => { let quiet = 0; for (let k = 0; k < 300 && quiet < 4; k++) { await p.waitForTimeout(150); quiet = (await p.$(".pfpage .pfbusy")) ? 0 : quiet + 1; } };
  await goTo(p, "Pole figures"); await pidle();
  const mx = await p.$$eval(".pfpage .pfmax", b => b.map(x => parseFloat(x.textContent)));
  check("pole figures of the three plane families, the half-Goss map clearly textured", mx.length === 3 && mx.every(v => v > 3), JSON.stringify(mx));
  check("inverse pole figures of X, Y and Z", (await p.$$(".pfpage .pf")).length === 6 && (await p.$$(".pfpage .pf circle[fill^='rgb']")).length > 100);
  await shot("polefig");
  // DIC › Strain maps: a field with εxx 1 % and εyy −0.5 %; a profile; the made-up field.
  const didle = async () => { let quiet = 0; for (let k = 0; k < 300 && quiet < 4; k++) { await p.waitForTimeout(150); quiet = (await p.$(".dicpage .dbusy")) ? 0 : quiet + 1; } };
  await goTo(p, "Strain maps");
  check("DIC starts empty and says what it opens", (await p.textContent(".dicpage .tempty")).includes("x, y, u and v"));
  await p.click(".dicpage .dopen"); await p.waitForSelector(".dicpage .dstats"); await didle();
  check("a displacement field gives its strains (εxx 1 %, εyy −0.5 %)", (await p.textContent(".dicpage .dexx")) === "1.000 %" && (await p.textContent(".dicpage .deyy")) === "-0.500 %" && (await p.textContent(".dicpage .dexy")) === "0.000 %", await p.textContent(".dicpage .dstats"));
  await p.click(".dicpage .dex"); await didle();
  const db = await p.$eval(".dicpage .dov", c => { const r = c.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
  await p.mouse.click(db[0] + db[2] * 0.1, db[1] + db[3] * 0.5); await p.mouse.click(db[0] + db[2] * 0.9, db[1] + db[3] * 0.5); await p.waitForTimeout(500);
  check("two clicks draw a profile along the line", (await graphOf(".dicpage", "Distance along the line")).includes("Distance along the line"));
  await shot("dic");
  // DIC › By grain: the made-up map and field; strain follows the Schmid factor.
  const lidle = async () => { let quiet = 0; for (let k = 0; k < 300 && quiet < 4; k++) { await p.waitForTimeout(150); quiet = (await p.$(".dicpage .lbusy")) ? 0 : quiet + 1; } };
  await goTo(p, "By grain"); await p.click(".dicpage .lex"); await p.waitForSelector(".dicpage .lgtab"); await lidle();
  await p.waitForFunction(() => parseFloat(document.querySelector(".dicpage .lr")?.textContent ?? "0") > 0.6, null, { timeout: 30000 }).catch(() => {});
  const lr = parseFloat(await p.textContent(".dicpage .lr"));
  check("strain by grain: grains listed, strain follows the Schmid factor (r > 0.6)", +(await p.textContent(".dicpage .lgrains")) > 50 && lr > 0.6, String(lr));
  check("slip traces and the strain–Schmid plot are drawn", (await graphOf(".dicpage", "Schmid factor")).includes("Schmid factor"));
  await shot("bygrain");
  // 0.3.20: the research work is kept in the project, with each page's settings.
  const rs = () => p.evaluate(async () => (await window.__TAURI__.core.invoke("state")).project.research);
  let r20 = await rs();
  check("the picture, the EBSD map and the DIC field are kept in the project (the window gets no pixels)", !!r20.image?.id && !!r20.ebsd?.id && !!r20.dic?.id && r20.ebsd.data === "" && r20.image.info.name.includes("Generated map") && r20.dic.settings?.link?.key === undefined, JSON.stringify(r20).slice(0, 400));
  await goTo(p, "Maps"); await eidle(); await p.selectOption(".ebsdpage .ekind", "phase"); await p.waitForTimeout(900); await eidle();
  r20 = await rs();
  check("a page's settings are kept with its work", r20.ebsd.settings?.maps?.kind === "phase", JSON.stringify(r20.ebsd.settings));
  await p.evaluate(async () => await window.__TAURI__.core.invoke("save", { asNew: false }));
  await p.click(".ebsdpage .eforget"); await p.waitForSelector(".ebsdpage .tempty");
  check("Remove from the project takes the map out", !(await rs()).ebsd);
  await p.click(".tabs .file"); await p.click(".bs aside button:has-text('Open')"); await p.waitForTimeout(500);
  await goTo(p, "Maps"); await p.waitForSelector(".ebsdpage .esum"); await eidle();
  check("opening the saved project brings the map back, shown as it was left", (await p.inputValue(".ebsdpage .ekind")) === "phase" && (await p.textContent(".ebsdpage .ekey")).includes("not indexed"));
  await goTo(p, "Images"); await p.waitForSelector(".imgpage .igrain"); await idle();
  check("…and the picture, still calibrated and measuring grain size", (await p.inputValue(".imgpage .iscale")) === "1" && (await p.inputValue(".imgpage .imode")) === "grains" && parseFloat(await p.textContent(".imgpage .igl")) > 8);
  await goTo(p, "By grain"); await p.waitForSelector(".dicpage .lgtab"); await lidle();
  await p.waitForFunction(() => parseFloat(document.querySelector(".dicpage .lr")?.textContent ?? "0") > 0.6, null, { timeout: 30000 }).catch(() => {});
  check("…and the DIC field over the map", parseFloat(await p.textContent(".dicpage .lr")) > 0.6);
  // 0.3.21 Corrosion: an E–pH diagram from the NBS data, a galvanic couple, kinetics.
  await goTo(p, "E–pH"); await p.waitForFunction(() => document.querySelectorAll(".corrpage .pbreg tbody tr").length > 3, null, { timeout: 20000 });
  const fereg = await p.textContent(".corrpage .pbreg");
  check("the iron E–pH diagram has Fe, Fe²⁺ and the oxides", fereg.includes("Fe²⁺") && fereg.includes("immunity") && fereg.includes("passivity") && fereg.includes("corrosion") && fereg.includes("Fe₂O₃"), fereg);
  await p.selectOption(".corrpage .pbmetal", "zn"); await p.waitForFunction(() => document.querySelector(".corrpage .pbreg")?.textContent.includes("Zn²⁺"), null, { timeout: 20000 }).catch(() => {});
  check("zinc is amphoteric: Zn²⁺ in acid, a zincate in alkali", (await p.textContent(".corrpage .pbreg")).includes("ZnO₂²⁻") || (await p.textContent(".corrpage .pbreg")).includes("HZnO₂⁻"));
  await shot("pourbaix");
  await goTo(p, "Galvanic");
  const gset = async (row, name, lo, hi) => { await p.fill(`.corrpage .${row} .gname`, name); await p.press(`.corrpage .${row} .gname`, "Tab"); await p.fill(`.corrpage .${row} .gmin`, lo); await p.press(`.corrpage .${row} .gmin`, "Tab"); await p.fill(`.corrpage .${row} .gmax`, hi); await p.press(`.corrpage .${row} .gmax`, "Tab"); };
  await gset("ga", "Zinc", "-1.03", "-0.98"); await gset("gb", "Copper", "-0.36", "-0.28");
  await p.fill(".corrpage .garea", "10"); await p.press(".corrpage .garea", "Tab"); await p.waitForSelector(".corrpage .gres"); await p.waitForFunction(() => document.querySelector(".corrpage .gde")?.textContent === "0.685 V" && document.querySelector(".corrpage section.panel")?.textContent.includes("small anode"), null, { timeout: 10000 }).catch(() => {});
  check("a galvanic couple: zinc corrodes, 0.685 V, severe, the area warning", (await p.textContent(".corrpage .ganode")) === "Zinc" && (await p.textContent(".corrpage .gde")) === "0.685 V" && (await p.textContent(".corrpage .grisk")).startsWith("Severe") && (await p.textContent(".corrpage section.panel")).includes("concentrates the attack on the small anode"), await p.textContent(".corrpage section.panel"));
  await goTo(p, "Kinetics"); await p.click(".corrpage .kex"); await p.waitForSelector(".corrpage .kbest");
  check("made-up oxidation data fit the parabolic law best", (await p.textContent(".corrpage .kbest")).includes("Parabolic"), await p.textContent(".corrpage .kfits"));
  for (const [c, v] of [["kw", "0.1"], ["ka", "10"], ["kr", "7.87"], ["kh", "8760"]]) { await p.fill(`.corrpage .${c}`, v); await p.press(`.corrpage .${c}`, "Tab"); }
  await p.waitForFunction(() => document.querySelector(".corrpage .kallow")?.textContent.includes("mm"), null, { timeout: 10000 }).catch(() => {});
  check("rate from mass loss (0.0127 mm/year) and the allowance over 20 years", (await p.textContent(".corrpage .krate")).startsWith("0.0127") && (await p.textContent(".corrpage .kallow")) === "0.25 mm", (await p.textContent(".corrpage .krate")) + " / " + (await p.textContent(".corrpage .kallow")));
  check("the kinetics graph is drawn", (await graphOf(".corrpage", "Mass change")).includes("Mass change"));
  await p.waitForTimeout(800);
  check("the corrosion inputs are kept in the project", await p.evaluate(async () => (await window.__TAURI__.core.invoke("state")).project.ui.corrosion?.galv?.a?.name === "Zinc"));
  await shot("kinetics");
  // 0.3.23 Diffraction: open a pattern and the made-up example, peaks, size and strain.
  const xidle = async () => { let quiet = 0; for (let k = 0; k < 300 && quiet < 4; k++) { await p.waitForTimeout(150); quiet = (await p.$(".xrdpage .xbusy")) ? 0 : quiet + 1; } };
  await goTo(p, "Patterns");
  check("Diffraction starts empty and says what it opens", (await p.textContent(".xrdpage .tempty")).includes(".xrdml"));
  await p.click(".xrdpage .xopen"); await p.waitForSelector(".xrdpage .xlist"); await p.click(".xrdpage .xex"); await p.waitForFunction(() => document.querySelectorAll(".xrdpage .xlist tbody tr").length === 2, null, { timeout: 20000 }).catch(() => {});
  check("two patterns kept in the project, listed with their range", (await p.$$(".xrdpage .xlist tbody tr")).length === 2 && (await p.textContent(".xrdpage .xlist")).includes("pattern.xy") && (await p.textContent(".xrdpage .xlist")).includes("20.00–60.00°"));
  check("the patterns are overlaid in one graph", (await graphOf(".xrdpage", "2θ")).includes("2θ"));
  await shot("xrd-patterns");
  await goTo(p, "Peaks"); await xidle();
  await p.click(".xrdpage .xstrip"); await xidle();
  await p.waitForFunction(() => /^3 found/.test(document.querySelector(".xrdpage .xcount")?.textContent ?? ""), null, { timeout: 20000 }).catch(() => {});
  const xp = await p.$$eval(".xrdpage .xpeaks tbody tr td:nth-child(2)", e => e.map(x => parseFloat(x.textContent)));
  check("the three silicon lines are found where they are (28.44°, 47.30°, 56.12°)", xp.length === 3 && Math.abs(xp[0] - 28.443) < 0.02 && Math.abs(xp[1] - 47.303) < 0.02 && Math.abs(xp[2] - 56.123) < 0.02, JSON.stringify(xp));
  await p.selectOption(".xrdpage .xsel", "1"); await p.click(".xrdpage .xstrip"); await xidle();
  await p.waitForFunction(() => parseFloat(document.querySelector(".xrdpage .xwhd")?.textContent ?? "0") > 0, null, { timeout: 20000 }).catch(() => {});
  await p.waitForFunction(() => (document.querySelector(".xrdpage .pgraph .gsvg svg")?.textContent ?? "").includes("120"), null, { timeout: 60000 }).catch(() => {});
  check("the graph follows the chosen pattern (the example runs to 140°), and the list shows its name", (await p.textContent(".xrdpage .pgraph .gsvg")).includes("120") && (await p.$eval(".xrdpage .xsel", e => e.options[e.selectedIndex].text)).includes("Example"));
  const whd = parseFloat(await p.textContent(".xrdpage .xwhd")), whe = parseFloat(await p.textContent(".xrdpage .xwhe"));
  check("Williamson–Hall finds the example's 40 nm and 0.1 % strain (roughly)", whd > 25 && whd < 60 && whe > 0.05 && whe < 0.2, whd + " nm, " + whe + " %");
  await p.waitForFunction(() => [...document.querySelectorAll(".xrdpage .pgraph .gsvg svg")].some(g => g.textContent.includes("sin")), null, { timeout: 60000 }).catch(() => {});
  check("the Williamson–Hall plot is drawn", await p.$$eval(".xrdpage .pgraph .gsvg", e => e.some(g => g.textContent.includes("sin"))));
  await p.click(".xrdpage .xcsv"); await p.waitForTimeout(200);
  check("the peaks go to a CSV file", await p.evaluate(() => window.__calls.some(c => c[0] === "save_file" && String(c[1].data).startsWith("2θ (°),d (Å)"))));
  await p.waitForTimeout(700);
  check("the peak settings are kept with the patterns", await p.evaluate(async () => (await window.__TAURI__.core.invoke("state")).project.research.xrd?.settings?.peaks?.sel === 1));
  await shot("xrd-peaks");
  // 0.3.24 Structures: a CIF (rutile) and the example (rock salt), calculated patterns, over a measured pattern.
  const cidle = async () => { let quiet = 0; for (let k = 0; k < 300 && quiet < 4; k++) { await p.waitForTimeout(150); quiet = (await p.$(".xrdpage .cbusy")) ? 0 : quiet + 1; } };
  await goTo(p, "Phases");
  check("Phases starts empty and points to the open database", (await p.textContent(".xrdpage .tempty")).includes("Crystallography Open Database"));
  await p.click(".xrdpage .copen"); await p.waitForSelector(".xrdpage .clist"); await cidle();
  const clist = await p.textContent(".xrdpage .clist");
  check("a CIF is read: rutile, its space group, cell, 6 atoms in the cell, density 4.25", clist.includes("Rutile") && clist.includes("P 42/m n m") && clist.includes("4.5937") && clist.includes("Z = 2") && clist.includes("4.248"), clist.slice(0, 300));
  await p.waitForFunction(() => document.querySelectorAll(".xrdpage .cpeaks tbody tr").length > 5, null, { timeout: 20000 }).catch(() => {});
  const first = await p.$$eval(".xrdpage .cpeaks tbody tr", rows => rows.map(r => [...r.querySelectorAll("td")].map(t => t.textContent)));
  const strongest = first.reduce((a, b) => parseFloat(b[4]) > parseFloat(a[4]) ? b : a);
  check("rutile's strongest line is (110) at 27.44° with Cu Kα", strongest[0] === "1 1 0" && Math.abs(parseFloat(strongest[3]) - 27.44) < 0.05, JSON.stringify(strongest));
  check("the calculated pattern is drawn", (await graphOf(".xrdpage", "Intensity")).includes("Intensity"));
  await p.click(".xrdpage .cex"); await cidle();
  await p.waitForFunction(() => (document.querySelector(".xrdpage .cpeaks tbody tr td")?.textContent ?? "") === "1 1 1", null, { timeout: 20000 }).catch(() => {});
  const salt = await p.$$eval(".xrdpage .cpeaks tbody tr", rows => rows.map(r => [...r.querySelectorAll("td")].map(t => t.textContent)));
  check("rock salt: (200) strongest with multiplicity 6, (111) weak, no (100)", salt.find(r => r[0] === "2 0 0")?.[1] === "6" && parseFloat(salt.find(r => r[0] === "2 0 0")[4]) === 100 && parseFloat(salt.find(r => r[0] === "1 1 1")[4]) < 30 && !salt.some(r => r[0] === "1 0 0"), JSON.stringify(salt.slice(0, 4)));
  await p.selectOption(".xrdpage .cover", "1"); await cidle();
  await p.waitForFunction(() => (document.querySelector(".xrdpage .pgraph .gsvg svg")?.textContent ?? "").includes("calculated"), null, { timeout: 60000 }).catch(() => {});
  check("calculated patterns laid over a measured one", (await p.textContent(".xrdpage .pgraph .gsvg")).includes("(calculated)"));
  await p.click(".xrdpage .ccsv"); await p.waitForTimeout(200);
  check("the lines go to a CSV file", await p.evaluate(() => window.__calls.some(c => c[0] === "save_file" && String(c[1].data).startsWith("h,k,l,Multiplicity"))));
  await shot("xrd-structures");
  // 0.3.25 Phase ID: the reference pack (the test pack: the COD files in tests_ui/cod), the example mixture, search, accept, fractions.
  const qidle = async () => { let quiet = 0; for (let k = 0; k < 300 && quiet < 4; k++) { await p.waitForTimeout(150); quiet = (await p.$(".xrdpage .pbusy")) ? 0 : quiet + 1; } };
  await goTo(p, "Phase ID"); await p.waitForTimeout(400);
  check("Phase ID asks for the reference pack first", !!(await p.$(".xrdpage .pdl")) && (await p.textContent(".xrdpage .pack")).includes("public domain"));
  await p.click(".xrdpage .pdl"); await p.waitForSelector(".xrdpage .ppack", { timeout: 30000 });
  check("the pack is ready and says how many structures it holds", (await p.textContent(".xrdpage .ppack")).includes("12 inorganic structures"));
  await p.click(".xrdpage .pex"); await qidle();
  await p.waitForFunction(() => document.querySelectorAll(".xrdpage .phits tbody tr").length > 1, null, { timeout: 30000 }).catch(() => {});
  const hits = await p.$$eval(".xrdpage .phits tbody tr", rows => rows.map(r => r.querySelectorAll("td")[4].textContent));
  check("the example mixture's top two candidates are corundum and quartz", hits.slice(0, 2).includes("1000017") && hits.slice(0, 2).includes("2300370"), JSON.stringify(hits));
  await p.fill(".xrdpage .pmust", "Si"); await p.press(".xrdpage .pmust", "Tab"); await qidle();
  await p.waitForFunction(() => [...document.querySelectorAll(".xrdpage .phits tbody tr td:nth-child(3)")].every(t => t.textContent.includes("Si")), null, { timeout: 20000 }).catch(() => {});
  check("the element filter keeps only phases with silicon, quartz first", await p.$$eval(".xrdpage .phits tbody tr", rows => rows.length > 0 && rows.every(r => r.querySelectorAll("td")[2].textContent.includes("Si")) && rows[0].querySelectorAll("td")[4].textContent === "2300370"));
  await p.fill(".xrdpage .pmust", ""); await p.press(".xrdpage .pmust", "Tab"); await qidle();
  await p.waitForFunction(() => document.querySelectorAll(".xrdpage .phits tbody tr").length > 1, null, { timeout: 20000 }).catch(() => {});
  await p.click(".xrdpage .phits tbody tr:nth-child(1) .pacc"); await qidle();
  await p.waitForFunction(() => document.querySelectorAll(".xrdpage .pfrac tbody tr").length === 1, null, { timeout: 20000 }).catch(() => {});
  await p.click(".xrdpage .phits tbody tr:nth-child(1) .pacc"); await qidle();
  await p.waitForFunction(() => document.querySelectorAll(".xrdpage .pfrac tbody tr").length === 2, null, { timeout: 20000 }).catch(() => {});
  const fr = await p.$$eval(".xrdpage .pfrac tbody tr", rows => rows.map(r => [r.textContent, parseFloat(r.querySelectorAll("td")[1].textContent)]));
  const wc = fr.find(r => r[0].includes("1000017"))?.[1], wq = fr.find(r => r[0].includes("2300370"))?.[1];
  check("both accepted, with weight fractions near 60 and 40 %", Math.abs(wc - 60) < 10 && Math.abs(wq - 40) < 10, JSON.stringify(fr));
  check("the accepted phases' lines are drawn over the pattern", (await graphOf(".xrdpage", "Corundum")).includes("Corundum"));
  await p.waitForTimeout(700);
  check("the accepted phases are kept with the project", await p.evaluate(async () => (await window.__TAURI__.core.invoke("state")).project.research.xrd?.settings?.phaseid?.chosen?.length === 2));
  await shot("xrd-phaseid");
  await goTo(p, "Browse");
  check("each module shows only its steps, and its own Home tab", !(await p.$('.side .sstep[data-p="Charts"]')) && !(await p.$('.tabs button:text-is("Chart")')) && !!(await p.$('.ribbon .grp .cap:text-is("Databases")')));
  await goTo(p, "Charts");
  await p.waitForTimeout(300);
  check("your material is on the chart", !!(await p.$('.cbox ellipse.bub[data-id="u-1"]')));

  // 6b. 0.1.1: design goals, units, bar charts, search, Sources, "?" help, Home tiles.
  await goTo(p, "Charts");
  await p.waitForTimeout(300);
  check("the goal list has 25 goals and Explore", (await p.$$eval(".goalpick select option", o => o.length)) === 26);
  const state = () => p.evaluate(async () => await window.__TAURI__.core.invoke("state"));

  // Selections: two-chart goals, several lines and bands, keys, shapes, pass-through, weighted ranking.
  await p.selectOption(".goalpick select", "beam-stiff-strong");
  await p.waitForTimeout(500);
  let s0 = await state();
  check("a two-constraint goal adds its second chart with its own line", s0.project.charts.length === 2 && s0.project.charts[1].goal === "beam-stiff-strong/2" && s0.project.charts[1].sels.length === 1 && (await p.textContent(".ctabs")).includes("Strength of the light beam"));
  await p.click('.cbar button:has-text("+ Line")');
  await p.waitForTimeout(400);
  check("+ Line adds a second line, drawn with its own handle and index", (await p.$$eval(".cbox circle.selh", e => e.length)) === 2 && (await p.$$eval(".selchips .chip", e => e.length)) === 2);
  const before = (await state()).results.stages.find(x => x.kind === "chart").pass;
  await p.click('.cbar .seg button:has-text("Below")');
  await p.waitForTimeout(400);
  s0 = await state();
  check("two facing lines keep a band (fewer pass)", s0.project.charts[0].sels[1].Line.above === false && s0.results.stages.find(x => x.kind === "chart").pass <= before);
  check("the chips mark the line that ranks", (await p.textContent(".selchips")).includes("ranks") && (await p.textContent(".selchips")).includes("rank by it"));
  const y0 = s0.project.charts[0].sels[1].Line.y;
  await p.focus(".cbox");
  await p.keyboard.press("ArrowUp");
  await p.waitForTimeout(300);
  check("the arrow keys move the active line", (await state()).project.charts[0].sels[1].Line.y > y0);
  p.once("dialog", d => d.accept("0.004"));
  await p.click('.cbar button:has-text("Pass through")');
  await p.waitForTimeout(400);
  const lv = (await state()).results.lines.find(l => l.chart === s0.project.charts[0].id && l.k === 1);
  check("Pass through… places the line at the index value typed", lv && Math.abs(lv.value - 0.004) < 1e-9, JSON.stringify(lv));
  await p.focus(".cbox");
  await p.keyboard.press("Delete");
  await p.waitForTimeout(300);
  check("Delete removes the active selection", (await state()).project.charts[0].sels.length === 1);
  await p.click('.cbar .tools button:has-text("Shape")');
  const cb = await p.$eval(".cbox", e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  for (const [fx, fy] of [[0.55, 0.15], [0.95, 0.15], [0.95, 0.6]]) { await p.mouse.click(cb.x + cb.w * fx, cb.y + cb.h * fy); await p.waitForTimeout(80); }
  await p.keyboard.press("Enter");
  await p.waitForTimeout(400);
  s0 = await state();
  check("the Shape tool adds a polygon; materials outside fail with a reason", s0.project.charts[0].sels.some(x => x.Poly && x.Poly.pts.length === 3) && (await p.$$eval(".cbox path.selpoly", e => e.length)) === 1
    && s0.results.rows.some(r => !r.pass && r.reasons.some(x => x.includes("outside the shape"))));
  await shot("12-selections");
  await p.click('.cbar .tools button:has-text("Pan")');
  await goTo(p, "Stages");
  await p.waitForTimeout(200);
  await p.getByText("By weighted properties").click();
  await p.waitForTimeout(400);
  check("weighted ranking ranks by the weighted properties", (await state()).results.indexName.startsWith("Weighted: 50 % Density (low), 50 % Price (low)") && (await p.textContent(".stagespage")).includes("lower is better"));
  await p.getByText("By the index of a selection line").click();
  await p.waitForTimeout(300);
  await goTo(p, "Charts");
  await p.waitForTimeout(300);

  // Indices and formulas: the builder finds an index, plotting it makes a chart; a library index adds its formula; Expression Axis plots a formula.
  await goTo(p, "Index");
  await p.waitForTimeout(300);
  await p.selectOption(".bsteps label:nth-child(1) select", "Thin-walled pressure vessel");
  await p.waitForTimeout(200);
  const cards = await p.textContent(".icards");
  check("the index builder finds the indices for a function", cards.includes("Light pressure vessel") && cards.includes("Pressure vessel that leaks before it breaks"), cards.slice(0, 200));
  const nCharts = (await state()).project.charts.length;
  await p.locator(".icard", { hasText: "Light pressure vessel" }).getByText("Plot on a new chart").click();
  await p.waitForTimeout(600);
  s0 = await state();
  const last = s0.project.charts[s0.project.charts.length - 1];
  check("Plot on a new chart adds a chart with the index line", s0.project.charts.length === nCharts + 1 && last.x === "rho" && last.y === "sy" && last.sels.length === 1 && (await p.textContent(".cbox svg")).includes("σy/ρ ="));
  await goTo(p, "Index");
  await p.waitForTimeout(300);
  await p.fill(".indexpage input", "light spring");
  await p.waitForTimeout(200);
  await p.locator(".indexpage tr.link", { hasText: "Light spring" }).getByText("Plot").click();
  await p.waitForTimeout(600);
  s0 = await state();
  check("a library index adds the formula property it needs", s0.project.formulas.some(f => f.name === "Elastic energy per volume" && f.expr === "[sy]^2/[E]") && (await p.textContent(".cbox svg")).includes("Elastic energy per volume") && /\(Elastic energy per volume\)\/ρ|Elastic energy per volume\/ρ/.test(await p.textContent(".cbox svg")));
  await p.click('.ribbon button:has-text("Chart")').catch(() => {});
  await tabTo(p, "Chart").catch(() => {});
  await p.waitForTimeout(200);
  await p.getByText("Expression Axis").click();
  await p.waitForTimeout(300);
  await p.fill('.dlg .field:has-text("Name") input', "Stiff beam index");
  await p.fill('.dlg .field:has-text("Formula") input', "[E]^0.5/[rho]");
  await p.click('.dlg footer .btn.pri');
  await p.waitForTimeout(600);
  s0 = await state();
  const open1 = s0.project.charts.find(c => c.y === "f:Stiff beam index");
  check("Expression Axis saves the formula and plots it on the Y axis", !!open1 && (await p.textContent(".cbox svg")).includes("Stiff beam index"));
  check("the axis list shows the formula plotted", (await p.$eval(".axpick select", e => e.selectedOptions[0].textContent)) === "Stiff beam index");
  await p.getByText("Expression Axis").click();
  await p.waitForTimeout(300);
  await p.fill('.dlg .field:has-text("Name") input', "Broken");
  await p.fill('.dlg .field:has-text("Formula") input', "[E]^0.5/[nothing]");
  await p.click('.dlg footer .btn.pri');
  await p.waitForTimeout(400);
  check("a formula that names an unknown property is refused with a reason", (await p.textContent("#toast").catch(() => "")).includes("[nothing]") && !!(await p.$(".dlg")));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  await shot("13-index");

  // Compare, export, best labels, styles, charts side by side, label dragging, the report.
  await goTo(p, "Results");
  await p.waitForTimeout(300);
  const k3 = Math.min(3, (await state()).results.pass);
  await p.getByText("Compare the best three").click();
  await p.waitForTimeout(500);
  s0 = await state();
  check("Compare the best three fills Compare from the results", k3 >= 2 && s0.project.compare.length === k3 && s0.compare.ids.length === k3 && (await p.$$eval(".tbl.cmp thead th", e => e.length)) === k3 + 2, String(k3));
  check("Compare marks the highest and lowest in each row", (await p.$$eval(".tbl.cmp td.hi", e => e.length)) > 5 && (await p.$$eval(".tbl.cmp td.lo", e => e.length)) > 5);
  await p.fill('.comparepage input[placeholder^="Add a material"]', "7075");
  await p.waitForTimeout(200);
  await p.click('.cfound button');
  await p.waitForTimeout(400);
  check("a material is added to Compare by name", (await state()).project.compare.includes("al-7075-t6"));
  check("the radar draws an outline per material", (await p.$$eval(".comparepage svg.radar polygon[fill-opacity]", e => e.length)) === k3 + 1);
  await shot("14-compare");
  await goTo(p, "Results");
  await p.waitForTimeout(200);
  await p.click('.ptools button:has-text("To a spreadsheet")');
  await p.waitForTimeout(300);
  check("To a spreadsheet saves the results as .xlsx", (await p.evaluate(() => window.__calls.some(c => c[0] === "export_results" && c[1].fmt === "xlsx"))) && (await p.textContent("#toast").catch(() => "")).includes("results.xlsx"));
  await goTo(p, "Charts");
  await p.waitForTimeout(300);
  await p.click('.cbar button:has-text("Best 5")');
  await p.waitForTimeout(400);
  const labs = await p.$$eval(".cbox text.mlab", e => e.map(x => x.textContent));
  const want = Math.min(5, (await state()).results.pass);
  check("Best 5 labels the five best by rank", labs.length === want && labs[0].startsWith("1 · "), JSON.stringify(labs));
  const lab = await p.$eval(".cbox text.mlab", e => { const r = e.getBoundingClientRect(); return { x: r.left + 6, y: r.top + r.height / 2, id: e.getAttribute("data-id") }; });
  await p.mouse.move(lab.x, lab.y); await p.mouse.down(); await p.mouse.move(lab.x + 60, lab.y + 40, { steps: 5 }); await p.mouse.up();
  await p.waitForTimeout(400);
  const mv = (await state()).project.charts.map(c => c.moved?.[lab.id]).find(Boolean);
  check("a dragged label keeps its place", !!mv && Math.abs(mv[0]) > 30 && Math.abs(mv[1]) > 20, JSON.stringify(mv));
  await p.selectOption('.cbar select[title="Chart style"]', "mono");
  await p.waitForTimeout(400);
  check("the mono style draws envelopes in greys with dashes", (await p.$$eval(".cbox path.hull", e => e.filter(x => x.getAttribute("stroke-dasharray")).length)) > 0);
  await p.selectOption('.cbar select[title="Chart style"]', "classic");
  await p.click('.cbar .seg button[title="4 charts at once"]');
  await p.waitForTimeout(600);
  check("four charts at once, side by side", (await p.$$eval(".board.cgrid .cbox", e => e.length)) === 4);
  await shot("15-grid");
  await p.click('.cbar .seg button[title="1 chart at once"]');
  await p.waitForTimeout(300);
  await goTo(p, "Report");
  await p.waitForTimeout(500);
  const rep = await p.textContent(".report");
  const nch = (await state()).project.charts.length;
  check("the report holds the requirements, stages, charts, shortlist, comparison and datasheets", ["1 · Requirements", "2 · Selection stages", "3 · Property charts", "4 · Shortlist", "5 · Comparison", "8 · Datasheets of the candidates", "Sources"].every(h => rep.includes(h)) && (await p.$$eval(".report figure.rfig", e => e.length)) === nch);
  await shot("16-report");

  // Your own data: import from a CSV with the columns guessed, open another database and close it.
  await goTo(p, "Data");
  await p.waitForTimeout(300);
  await p.click('.datapage button:has-text("Import from a spreadsheet or CSV")');
  await p.waitForSelector(".imptable", { timeout: 5000 });
  const sel = await p.$$eval(".imptable thead select", e => e.map(x => x.value));
  check("the import guesses each column, with imperial units converted", JSON.stringify(sel) === JSON.stringify(["name", "family", "rho", "E", "sy|imperial", "recyclable", "source"]), JSON.stringify(sel));
  await shot("17-import");
  await p.click(".dlg footer .btn.pri");
  await p.waitForTimeout(800);
  let dbx = await p.evaluate(async () => await window.__TAURI__.core.invoke("database"));
  const ia = dbx.materials.find(m => m.name === "Imported alloy A");
  check("imported rows join your own materials; a bad cell is left out and reported", !!ia && ia.user && Math.abs(ia.props.sy[0] - 275.79) < 0.1 && ia.props.rho[1] === 2710
    && dbx.materials.some(m => m.name === "Imported resin B" && !m.props.sy) && (await p.textContent("#toast").catch(() => "")).includes("abc"));
  await p.click('.datapage button:has-text("Open a database")');
  await p.waitForTimeout(800);
  dbx = await p.evaluate(async () => await window.__TAURI__.core.invoke("database"));
  check("an opened database adds its materials, marked with its name", dbx.materials.some(m => m.name === "Team alloy T" && m.origin === "Team data") && (await p.textContent(".datapage")).includes("Team data"));
  await p.click('.datapage tr:has-text("Team data") button:has-text("Close")');
  await p.waitForTimeout(800);
  dbx = await p.evaluate(async () => await window.__TAURI__.core.invoke("database"));
  check("closing it takes its materials away again", !dbx.materials.some(m => m.name === "Team alloy T"));
  await goTo(p, "Charts");
  await p.waitForTimeout(300);
  await p.selectOption(".goalpick select", "beam-cheap");
  await p.waitForTimeout(500);
  let svg = await p.textContent(".cbox svg");
  check("a cost goal plots price per volume and draws its index", svg.includes("Price per volume") && /E½\/\(Cₘρ\) = /.test(svg), svg.slice(-160));
  check("the goal adds its limit, marked", (await p.textContent(".spanel")).includes("Cheap, stiff beam") && (await p.evaluate(async () => (await window.__TAURI__.core.invoke("state")).project.stages.limits.some(l => l.goal && l.prop === "kic"))));
  await p.click('.cbar button:has-text("Why")');
  await p.waitForTimeout(200);
  check("the goal explains its function, constraint and index", /Function.*Constraint.*Objective/s.test(await p.textContent(".dlg")));
  await shot("09-goal");
  await p.keyboard.press("Escape");
  await p.click('.status .mode:has-text("SI units")');
  await p.waitForTimeout(300);
  svg = await p.textContent(".cbox svg");
  check("imperial units relabel the axes", svg.includes("10⁶ psi") && svg.includes("USD/ft³"), svg.slice(-160));
  await p.click('.status .mode:has-text("Imperial units")');
  await p.waitForTimeout(200);
  await p.click('.cbar .seg button:has-text("Bars")');
  await p.waitForTimeout(400);
  const bars = await p.$$eval(".cbox rect.bub", r => r.map(x => +x.getAttribute("width")));
  check("a bar chart draws a narrow bar per material, from its own view (not the bubble chart's zoom)", bars.length >= 100 && Math.max(...bars) < 30, `${bars.length} bars, widest ${Math.max(...bars)}`);
  check("the bar chart is named after its property", (await p.textContent(".ctabs button.on")).includes("Young's modulus") && !(await p.textContent(".ctabs button.on")).includes(" vs "));
  await shot("10-bars");
  await p.click('.cbar .seg button:has-text("Bubbles")');
  await p.waitForTimeout(300);
  await p.keyboard.press("Control+k");
  await p.keyboard.type("A97075");
  await p.waitForTimeout(200);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  check("Tell Me finds a material by its UNS number", (await p.textContent(".sheetpage h1").catch(() => "")).includes("7075"));
  await p.keyboard.press("Control+k"); await p.keyboard.type("N06625"); await p.waitForTimeout(200); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  check("checked values carry a ✓ and cite the producer's datasheet", (await p.locator(".sheetpage .qlev.q2").count()) === 5 && (await p.textContent(".sheetpage")).includes("Alloy 625 (UNS N06625) product data"), String(await p.locator(".sheetpage .qlev.q2").count()));
  await goTo(p, "Sources");
  await p.waitForTimeout(200);
  await p.click(".sources tbody tr.link >> nth=2");
  await p.waitForTimeout(200);
  check("a source lists the materials that cite it", (await p.textContent(".cites").catch(() => "")).length > 20);
  await shot("11-sources");
  await p.click(".sourcespage h1 .help");
  await p.waitForTimeout(200);
  check("a ? opens what the tool is for", (await p.textContent(".helpcard").catch(() => "")).includes("open and public"));
  await p.keyboard.press("Escape");
  await p.click(".tabs .file");
  await p.waitForTimeout(300);
  const order = await p.$$eval(".home .start b, .home .hsec .hhead h2, .home .mtile b, .home .hsec .tile b", b => b.map(x => x.childNodes[0].textContent.trim()));
  check("Home: start, then a tile per module, then the design problems", order.indexOf("New selection") < order.indexOf("Library") && order.indexOf("Corrosion") < order.indexOf("Light, stiff beam"), JSON.stringify(order));
  await p.click(".bs aside .back");
  await p.waitForTimeout(200);

  // 7. Ribbon fits without scrolling; planned commands explain when they arrive.
  for (const w of [1280, 1600]) {
    await p.setViewportSize({ width: w, height: 900 });
    for (const t of ["Home", "Select", "Chart", "Data", "Report", "View", "Help"]) {
      await tabTo(p, t);
      await p.waitForTimeout(80);
      const over = await p.$eval(".ribbon", e => e.scrollWidth - e.clientWidth);
      if (over > 1) check(`ribbon ${t} fits at ${w}px`, false, `${over}px over`);
    }
    for (const t of ["Tensile", "Images", "Generator", "Patterns", "Phase ID", "Maps", "Strain maps", "Eco audit", "Process", "Browse"]) {
      await goTo(p, t); await p.waitForTimeout(80);
      const over = await p.$eval(".ribbon", e => e.scrollWidth - e.clientWidth);
      if (over > 1) check(`ribbon Home of ${t} fits at ${w}px`, false, `${over}px over`);
    }
  }
  check("every ribbon tab, and each module's Home, fits at 1280 and 1600 px", true);
  await p.setViewportSize({ width: 1440, height: 900 });
  // Eco audit: start one, a part, its phases; a lighter copy and where it breaks even; greener substitutes.
  await tabTo(p, "Report");
  await p.click('.ribbon button[title^="Energy and CO₂"]');
  await p.waitForTimeout(200);
  check("Eco Audit opens the eco page", !!(await p.$(".ecopage")));
  await p.click('.ecopage button:has-text("Start an audit")');
  await p.waitForTimeout(300);
  await p.click('.ecopage button:has-text("+ Part")');
  await p.waitForTimeout(300);
  const prow = '.ecoparts tbody tr:last-child';
  await p.selectOption(`${prow} td:nth-child(2) select`, "steel-1020");
  await p.waitForTimeout(250);
  await p.fill(`${prow} td:nth-child(3) input`, "10"); await p.press(`${prow} td:nth-child(3) input`, "Tab");
  await p.waitForTimeout(250);
  const kpi = await p.textContent(".ecokpi");
  check("the audit totals CO₂ and energy as ranges", /\d/.test(kpi) && kpi.includes("kg CO₂") && kpi.includes("–"), kpi);
  check("each life phase has its bar", (await p.$$eval(".ecocharts > div:first-child svg rect", e => e.length)) === 5);
  check("the largest phase is named with what helps", (await p.textContent(".ecodom")).includes("Material"));
  await p.click('.ecopage label:has-text("Carried in a vehicle") input');
  await p.waitForTimeout(250);
  const useNum = '.ecopage .panel:has(h2:has-text("Use")) input[type=number]';
  await p.fill(useNum, "20000"); await p.press(useNum, "Tab");
  await p.waitForTimeout(250);
  await p.click('.otabs button:has-text("Copy")');
  await p.waitForTimeout(300);
  await p.selectOption(`${prow} td:nth-child(2) select`, "al-6061-t6");
  await p.waitForTimeout(250);
  await p.fill(`${prow} td:nth-child(3) input`, "5"); await p.press(`${prow} td:nth-child(3) input`, "Tab");
  await p.waitForTimeout(300);
  const side = await p.textContent(".ecopage").catch(() => "");
  check("two options break even after some years", /breaks even after [\d.]+ years/.test(side), side.slice(-400));
  check("the break-even chart draws a line per option", (await p.$$eval(".ecogrid svg line[stroke^='#']", e => e.length)) >= 2);
  await shot("10-eco");
  await p.click('.ecoparts button.lnk:has-text("greener?")');
  await p.waitForTimeout(400);
  const gd = await p.textContent(".dlg").catch(() => "");
  check("greener substitutes say their basis", gd.includes("Greener substitutes") && gd.includes("Basis"), gd.slice(0, 300));
  await p.keyboard.press("Escape");
  // Process selection: a cast aluminium part; reasons for the others; the cost chart; records.
  check("Eco's Home tab has its own commands", !!(await p.$('.ribbon button[title^="Every option, phase and part"]')) && !(await p.$('.ribbon button:has-text("Design Goal")')));
  await goTo(p, "Processes");
  await p.click('.ribbon button[title^="Which processes can make"]');
  await p.waitForTimeout(300);
  check("Process Selection opens its page", !!(await p.$(".procpage")));
  await p.selectOption(".procpage .panel:first-child select", "al-a356-t6");
  await p.waitForTimeout(250);
  await p.selectOption(".procpage select.pshape", "3d-hollow");
  await p.waitForTimeout(250);
  const why = await p.textContent(".proctable");
  check("processes that cannot make the part say why", why.includes("does not work") && why.includes("cannot make"), why.slice(0, 300));
  check("the cost chart draws a curve per process", (await p.$$eval(".procpage svg polyline", e => e.length)) >= 2);
  check("the cheapest process is named by batch size", /Cheapest:.+ parts/.test(await p.textContent(".procpage")));
  check("joins and finishes are listed", (await p.textContent(".procpage")).includes("Anodising"));
  await shot("11-process");
  await p.click('.ribbon button[title="Every process record"]');
  await p.waitForTimeout(250);
  check("the process list shows every record", (await p.$$(".page table.tbl tbody tr")).length >= 50);
  await p.click('.page button.lnk:has-text("Die casting")');
  await p.waitForTimeout(200);
  check("a process record opens", (await p.textContent(".dlg")).includes("Economic batch"));
  await p.keyboard.press("Escape");
  await goTo(p, "Report");
  await p.waitForTimeout(300);
  const rep2 = await p.textContent(".report");
  check("the report adds the eco audit and the manufacture", rep2.includes("6 · Eco audit") && rep2.includes("7 · Manufacture") && rep2.includes("Investment casting"), rep2.slice(0, 200));

  // 8. Every view prints; the chart prints as a vector page.
  for (const [v, want] of [["Charts", ".ppage svg.chartsvg"], ["Datasheet", ".pflow .sheetpage"], ["Results", ".pflow .ptable"]]) {
    await goTo(p, v);
    await p.waitForTimeout(200);
    await p.keyboard.press("Control+p");
    await p.waitForTimeout(400);
    check(`${v} has a print preview`, !!(await p.$(`.pprev ${want}`)), v);
    if (v === "Charts") await shot("08-print");
    await p.click(".bs aside .back");
    await p.waitForTimeout(200);
  }

  // 9. Help, glossary, Options; no script errors.
  await p.click('.tabs button:has-text("Help")');
  await p.click('.ribbon button[title^="Bubble, envelope"]');
  await p.fill(".dlg input.find", "index");
  check("the glossary finds terms", (await p.textContent(".gloss")).includes("Performance index"));
  await p.keyboard.press("Escape");
  await p.click('.ribbon button[title^="The Datum Atlas Guide"]');
  await p.waitForTimeout(200);
  check("Help › Guide offers the PDF", (await p.textContent(".dlg")).includes("Datum Atlas Guide (PDF)"));
  await p.click(".dlg .guidecard");
  await p.waitForTimeout(300);
  check("the guide is downloaded, checked and opened", (await p.textContent("#toast").catch(() => "")).includes("Datum Atlas Guide.pdf") && !(await p.$(".dlg")));
  await p.click('.ribbon button[title^="Connect an AI assistant"]');
  await p.waitForTimeout(200);
  const ad = await p.textContent(".dlg");
  check("Help shows how to connect an AI assistant", ad.includes("datum-atlas-cli-") && ad.includes('"mcp"') && ad.includes("mcpServers"), ad.slice(0, 200));
  await p.click('.dlg button:has-text("Copy the settings")');
  await p.waitForTimeout(150);
  check("the assistant settings can be copied", (await p.evaluate(() => window.__calls.filter(c => c[0] === "copy_text").pop()?.[1]?.text ?? "")).includes('"args": [\n        "mcp"'));
  await p.keyboard.press("Escape");
  await p.click(".tabs .file"); await p.click(".bs aside button:has-text('Options')");
  await p.waitForTimeout(200);
  const rows = await p.$$eval(".opt", os => os.map(o => Math.abs(o.children[1].getBoundingClientRect().left - os[0].children[1].getBoundingClientRect().left)));
  check("Options controls line up", rows.length > 6 && Math.max(...rows) < 2, JSON.stringify(rows));
  // 0.3.26 Home in sections: start actions, modules by area, templates, examples with chips, recent; the File bar fits short windows.
  const openHome = async () => { await p.keyboard.press("Escape"); if (!(await p.$(".bs"))) { await p.click(".tabs .file"); await p.waitForTimeout(300); } await p.click('.bs aside button:has-text("Home")'); await p.waitForTimeout(250); };
  await openHome();
  check("Home in sections: Modules, Templates, Examples, Recent", (await p.$$eval(".home .hsec .hhead h2", h => h.map(x => x.textContent))).join("|") === "Modules|Templates|Examples|Recent");
  check("three ways to start, New selection first", (await p.$$eval(".home .start b", b => b.map(x => x.textContent))).join("|") === "New selection|Open…|Import materials…");
  const areas = await p.$$eval(".home .area", a => a.map(x => [x.querySelector("h3").textContent, [...x.querySelectorAll(".mtile b")].map(b => b.childNodes[0].textContent.trim())]));
  const allMods = ["Library", "Select", "Eco", "Make", "Testing", "Microstructure", "Corrosion", "Crystal", "Diffraction", "EBSD", "DIC"];
  check("modules in three areas, each module once, Heat treatment shown as planned", areas.length === 3 && areas.flatMap(a => a[1]).filter(n => n !== "Heat treatment").sort().join() === [...allMods].sort().join() && (await p.textContent(".home .mtile.soon")).includes("Heat treatment"), JSON.stringify(areas));
  await p.click('.home .mtile:has(b:text-is("Diffraction"))'); await p.waitForTimeout(300);
  check("a module tile opens that module's first page", !(await p.$(".bs")) && (await p.textContent(".side .smod.on")).includes("Diffraction") && !!(await p.$('.side .sstep.on[data-p="Patterns"]')));
  await openHome();
  check("Recent says what will appear there when empty", (await p.textContent(".home .hsec:last-child")).includes("Projects you open or save appear here"));
  for (const [chip, n] of [["Research", 5], ["Lab and test data", 4], ["All", 9]]) { await p.click(`.home .chips button:text-is("${chip}")`); await p.waitForTimeout(100); check(`Examples: the ${chip} chip shows ${n}`, (await p.$$(".home .mtiles.ex .mtile")).length === n); }
  const exNames = await p.$$eval(".home .mtiles.ex .mtile b", b => b.map(x => x.textContent));
  for (const name of exNames) {
    await openHome(); await p.click(`.home .mtiles.ex .mtile:has(b:text-is("${name}"))`);
    await p.waitForFunction(() => !document.querySelector(".bs") && !document.querySelector(".tempty"), null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(400);
    const bad = await p.evaluate(() => [!!document.querySelector(".bs"), !!document.querySelector(".tempty"), document.body.innerText.includes("could not be opened")]);
    check(`the example “${name}” opens its page with its data`, bad.every(x => !x), JSON.stringify(bad));
  }
  await p.setViewportSize({ width: 1280, height: 720 }); await openHome();
  check("the File page bar fits a 720-pixel window without scrolling", await p.$eval(".bs aside", a => a.scrollHeight <= a.clientHeight + 1 && a.querySelector("button:last-child").getBoundingClientRect().bottom <= innerHeight));
  check("at 1280×720 the start actions and all modules are on screen", await p.$$eval(".home .start, .home .areas .mtile", t => t.every(x => x.getBoundingClientRect().bottom <= innerHeight)));
  await shot("home-0326");
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.click(".home .start.pri");
  await p.waitForFunction(() => !document.querySelector(".bs") && document.querySelectorAll(".cbox ellipse.bub, .cbox rect.bar").length >= 100, null, { timeout: 10000 }).catch(() => {});
  const ns = await p.evaluate(() => [!!document.querySelector(".bs"), document.querySelectorAll(".cbox ellipse.bub, .cbox rect.bar").length, document.querySelector(".side .sstep.on")?.dataset.p]);
  check("New selection opens a blank selection on its chart", !ns[0] && ns[1] >= 100 && ns[2] === "Charts", JSON.stringify(ns));

  // 0.3.27 Find your way: every module in the sidebar by area, the open module's pages as numbered
  // steps that say what is missing, Next, each module's own Home tab, the sidebar folded to icons.
  const sideList = await p.$$eval(".side .sarea, .side .smod", es => es.map(e => e.classList.contains("sarea") ? "#" + e.textContent : (e.dataset.m ?? e.querySelector("span").textContent)));
  check("the sidebar: three areas with every module once", sideList.join() === "#Choose materials,Library,Select,Eco,Make,#Lab and test data,Testing,Microstructure,Corrosion,Heat treatment,#Research,Crystal,Diffraction,EBSD,DIC", sideList.join());
  const steps = await p.$$eval(".side .sstep", es => es.map(e => [e.querySelector("b").textContent, e.dataset.p, e.className.replace("sstep", "").trim(), e.title]));
  check("Select's pages are steps 1 to 7 in the order of work", steps.map(x => x[0] + x[1]).join() === "1Setup,2Charts,3Stages,4Results,5Compare,6Index,7Report", JSON.stringify(steps));
  check("a step done is marked, and one waiting says what it needs", steps[1][2].includes("done") && steps[3][2].includes("wait") && steps[3][3].includes("Add a selection stage first"), JSON.stringify(steps));
  await goTo(p, "Patterns"); await p.waitForTimeout(200);
  const wait = await p.$eval('.side .sstep[data-p="Peaks"]', e => [e.className, e.title]);
  check("Diffraction: Peaks waits for a pattern and says so", wait[0].includes("wait") && wait[1].includes("Open a pattern first"), JSON.stringify(wait));
  check("Next names the next step that can be done now", (await p.textContent(".side .snext")).includes("3. Phases"), await p.textContent(".side .snext").catch(() => ""));
  check("Diffraction's Home tab has its own commands and none of Select's", !!(await p.$('.ribbon button[title^="A measured X-ray pattern"]')) && !(await p.$('.ribbon button:has-text("Design Goal")')) && !(await p.$('.tabs button:text-is("Select")')));
  await p.click('.ribbon .grp:has(.cap:text-is("Pages")) button:has-text("Peaks")'); await p.waitForTimeout(200);
  await p.click('.ribbon button[title^="The peaks found"]'); await p.waitForTimeout(200);
  check("a ribbon command the page cannot run yet says what is missing", (await p.textContent("#toast")).includes("Open a pattern first"), await p.textContent("#toast").catch(() => ""));
  await goTo(p, "Patterns");
  await p.click('.ribbon button[title^="A made-up pattern"]'); await p.waitForSelector(".xrdpage .pgraph", { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(400);
  const after = await p.$$eval(".side .sstep", es => es.map(e => e.dataset.p + ":" + e.className.replace("sstep", "").trim()));
  check("the ribbon's Example opens the pattern; Patterns is done and Peaks no longer waits", after[0].includes("done") && !after[1].includes("wait"), JSON.stringify(after));
  await p.click(".side .snext"); await p.waitForTimeout(200);
  check("Next opens that step", (await p.$eval(".side .sstep.on", e => e.dataset.p)) === "Peaks");
  await p.click(".side .sslim"); await p.waitForTimeout(150);
  check("« folds the sidebar to icons, and » brings the names back", (await p.$eval(".side", e => e.getBoundingClientRect().width)) < 60 && !(await p.isVisible(".side .smod.on span")));
  await p.click(".side .sslim"); await p.waitForTimeout(150);
  await p.setViewportSize({ width: 1280, height: 720 });
  const hidden = [];
  for (const m of ["Library", "Select", "Eco", "Make", "Testing", "Microstructure", "Corrosion", "Crystal", "Diffraction", "EBSD", "DIC"]) {
    await p.click(`.side .smod[data-m="${m}"]`); await p.waitForTimeout(150);
    const ok = await p.$eval(".side", s => { const r = s.getBoundingClientRect(), l = [...s.querySelectorAll(".ssteps .sstep")].pop().getBoundingClientRect(), t = s.querySelector(".smod.on").getBoundingClientRect(); return t.top >= r.top - 1 && l.bottom <= r.bottom + 1; });
    if (!ok) hidden.push(m);
  }
  check("at 1280×720 every module's steps are in sight when it opens", !hidden.length, hidden.join());
  // 0.3.28 Icons: one of its own for each module and page, every one in the sprite, fills that follow the theme.
  const icons = [];
  for (const m of ["Library", "Select", "Eco", "Make", "Testing", "Microstructure", "Corrosion", "Crystal", "Diffraction", "EBSD", "DIC"]) {
    await p.click(`.side .smod[data-m="${m}"]`); await p.waitForTimeout(80);
    icons.push(...await p.$$eval(".side .smod.on use, .side .sstep use", us => us.map(u => u.getAttribute("href"))));
  }
  const dup = icons.filter((x, i) => icons.indexOf(x) !== i);
  check("every module and page has an icon of its own", icons.length === 11 + 35 && !dup.length, `${icons.length} icons, repeated: ${dup.join()}`);
  const lost = await p.evaluate(() => [...new Set([...document.querySelectorAll("use")].map(u => u.getAttribute("href")))].filter(h => !document.querySelector(h)));
  check("every icon in the window is drawn", !lost.length, lost.join());
  const fills = await p.evaluate(() => { const g = () => getComputedStyle(document.documentElement).getPropertyValue("--ic-b").trim(), t = document.documentElement.dataset.theme, l = (document.documentElement.dataset.theme = "light", g()), d = (document.documentElement.dataset.theme = "dark", g()); document.documentElement.dataset.theme = t; return [l, d, document.querySelectorAll("symbol [style*='--ic-']").length]; });
  check("the icons' fills follow the theme (light and dark)", fills[0].toUpperCase() === "#CFE0FA" && fills[1].toUpperCase() === "#1D3A5E" && fills[2] > 150, JSON.stringify(fills));
  // 0.3.29 Guidance: hint cards, the card of a page that waits, the status line in words, Getting Started per module.
  await goTo(p, "Results"); await p.waitForTimeout(200);
  const waitc = await p.textContent(".waitcard").catch(() => "");
  check("a page that waits says what it needs and offers the step", waitc.includes("Add a selection stage first") && waitc.includes("Go to 3. Stages"), waitc);
  await p.click(".waitcard .wgo"); await p.waitForTimeout(200);
  check("…and its button opens that step", (await p.$eval(".side .sstep.on", e => e.dataset.p)) === "Stages" && !(await p.$(".waitcard")));
  const stl = await p.textContent(".status");
  check("the status line says, in words, where the open module stands", stl.includes("Select") && stl.includes("No design goal") && stl.includes("0 stages"), stl);
  check("hint cards start closed here (Don't show again kept)", !(await p.$(".hintcard")));
  await tabTo(p, "Help"); await p.click('.ribbon button[title^="Bring back the hint cards"]'); await p.waitForTimeout(200);
  await goTo(p, "Patterns"); await p.waitForTimeout(200);
  const hintc = await p.textContent(".hintcard").catch(() => "");
  check("Help › Show Hints Again brings the module's hint: what it is for and its first step", hintc.includes("Diffraction") && hintc.includes("Open a measured X-ray pattern") && !!(await p.$(".hintcard button:has-text(\"Open a Pattern\")")), hintc);
  await p.click(".hintcard .x"); await p.waitForTimeout(150);
  check("× closes the hint", !(await p.$(".hintcard")));
  await goTo(p, "Tensile"); await p.waitForTimeout(150);
  await p.click(".hintcard .hoff"); await p.waitForTimeout(150);
  check("Don't show again closes it for good", !(await p.$(".hintcard")) && (await p.evaluate(() => localStorage.getItem("datum-atlas-hints-off"))).includes("testing"));
  await goTo(p, "Maps"); await p.waitForTimeout(150);
  await p.click('.hintcard button:has-text("Getting Started for EBSD")'); await p.waitForSelector(".gs");
  const gsl = await p.$$eval(".gswalk li b", b => b.map(x => x.textContent));
  check("Getting Started opens on the open module with its steps", (await p.textContent(".gswalk h3")).includes("EBSD") && gsl.join() === "Maps,Grains,Pole figures", gsl.join());
  await p.click('.gsmods button[data-m="Corrosion"]'); await p.waitForTimeout(100);
  await p.click('.gswalk li:has(b:text-is("Galvanic")) button'); await p.waitForTimeout(250);
  check("a walk-through step opens its page", !(await p.$(".gs")) && (await p.$eval(".side .sstep.on", e => e.dataset.p)) === "Galvanic");
  await goTo(p, "Patterns"); await p.waitForTimeout(150);
  check("the status line counts the module's work", /\d+ patterns?/.test(await p.textContent(".status")), await p.textContent(".status"));
  await p.evaluate(() => localStorage.setItem("datum-atlas-hints-off", JSON.stringify(["library", "select", "eco", "make", "micro", "crystal", "xrd", "testing", "ebsd", "dic", "corrosion", "heat"])));
  await goTo(p, "Tensile"); await p.waitForTimeout(200);
  await shot("side-0327");
  await p.setViewportSize({ width: 1440, height: 900 });

  // 0.3.31 Trust 1: one range rule for every stage, the values used by level, a level on each value.
  await goTo(p, "Stages"); await p.waitForTimeout(250);
  await p.click('button:has-text("Add a limit")'); await p.waitForTimeout(300);
  const passNow = async () => +(/(\d+) of \d+ materials pass now/.exec(await p.textContent(".page"))?.[1] ?? NaN);
  const q0 = await passNow();
  check("the range rule and the values used are set once for every stage", !!(await p.$(".srules .srule")) && !!(await p.$(".srules .squal")));
  await p.selectOption(".srules .squal", "verified"); await p.waitForTimeout(400);
  const q1 = await passNow();
  check("with verified values only, the others are gaps and fewer pass", q1 < q0, `${q1} of ${q0}`);
  await p.selectOption(".srules .squal", "all"); await p.waitForTimeout(400);
  check("back to all values", (await passNow()) === q0);
  await p.click('.page button.x[title="Remove this limit"] >> nth=-1'); await p.waitForTimeout(300);
  await goTo(p, "Datasheet"); await p.waitForTimeout(250);
  const levs = await p.$$eval(".dsheet .qlev", e => [...new Set(e.map(x => x.className))]);
  check("the datasheet shows each value's level", levs.length >= 2, levs.join());
  await goTo(p, "Sources"); await p.waitForTimeout(250);
  check("Sources counts the values at each level", (await p.$$(".qcount .qlev")).length === 3 && /typical \d+/.test(await p.textContent(".qcount")));

  // 0.3.32 Trust 2: by grain, each grain's coverage and spread; the stretch is called a rough alignment.
  await goTo(p, "By grain"); await p.waitForTimeout(400);
  if (!(await p.$(".lgtab"))) { await p.click(".lex"); }
  await p.waitForSelector(".lgtab", { timeout: 60000 }).catch(() => {});
  const lgh = await p.textContent(".lgtab thead").catch(() => "");
  check("by grain shows each grain's coverage and orientation spread", lgh.includes("Covered") && lgh.includes("Spread"), lgh);
  check("stretching the field over the map is called a rough alignment", (await p.textContent(".page")).includes("rough alignment"));
  await goTo(p, "Strain maps"); await p.waitForTimeout(300);
  check("strain maps say they are small strains", (await p.textContent(".page")).includes("small (infinitesimal)"));

  // 0.3.33 Trust 3: fracture found or marked on the tensile page.
  await goTo(p, "Tensile"); await p.waitForTimeout(300);
  if (!(await p.$(".tspec .tfrac"))) { await p.click(".texample"); await p.waitForTimeout(800); }
  check("each specimen has a place to mark its fracture", (await p.$$(".tspec .tfrac")).length >= 1);
  check("the examples' fractures are found from the curve", !(await p.textContent(".tres")).includes("no fracture found"));
  await p.fill(".tspec .tfrac >> nth=0", "15"); await p.press(".tspec .tfrac >> nth=0", "Tab"); await p.waitForTimeout(600);
  check("a fracture you mark is used and said", (await p.textContent(".tres")).includes("fracture marked"));
  await p.fill(".tspec .tfrac >> nth=0", ""); await p.press(".tspec .tfrac >> nth=0", "Tab"); await p.waitForTimeout(600);

  // 0.3.34 Trust 4: a damaged project opens with a note of what was mended.
  await p.keyboard.press("Control+s"); await p.waitForTimeout(600);
  const bridgeFile = path.join(require("os").tmpdir(), "datum-atlas-bridge.datlas");
  const saved = JSON.parse(fs.readFileSync(bridgeFile, "utf8"));
  saved.stages.limits.push({ prop: "no-such-property", min: 1 });
  fs.writeFileSync(bridgeFile, JSON.stringify(saved));
  await p.keyboard.press("Control+o"); await p.waitForTimeout(900);
  const mended = await p.textContent(".dlg").catch(() => "");
  check("a mended project says what was mended when it opens", mended.includes("Opened with notes") && mended.includes("limits"), mended.slice(0, 200));
  await p.keyboard.press("Escape"); await p.waitForTimeout(200);

  // 0.3.30 Access: the ribbon collapses (Ctrl+F1, double-click a tab, ⌃), shortcuts in tooltips, names for every
  // button, F6 between the regions, visible focus, the least-used groups fold first, every page fits a laptop screen.
  await goTo(p, "Charts"); await p.waitForTimeout(200);
  const ch0 = await p.$eval(".content", e => e.clientHeight);
  await p.keyboard.press("Control+F1"); await p.waitForTimeout(200);
  check("Ctrl+F1 collapses the ribbon and gives the page its room", !(await p.isVisible(".ribbon")) && (await p.$eval(".content", e => e.clientHeight)) > ch0 + 60);
  await p.click('.tabs button:text-is("Chart")'); await p.waitForTimeout(200);
  const pkr = await p.$eval(".ribbon", e => ({ pos: getComputedStyle(e).position, vis: e.offsetHeight > 0 }));
  check("a tab clicked shows the ribbon over the page", pkr.vis && pkr.pos === "fixed" && (await p.$eval(".content", e => e.clientHeight)) > ch0 + 60);
  await p.click('.ribbon button[aria-label="Log X"]'); await p.waitForTimeout(150);
  check("a command run hides it again", !(await p.isVisible(".ribbon")));
  await p.click('.tabs button:text-is("Chart")'); await p.waitForTimeout(100); await p.click('.ribbon button[aria-label="Log X"]'); await p.waitForTimeout(100);
  await p.click(".tabs .ribmin"); await p.waitForTimeout(150);
  check("⌃ pins it back, and it is remembered", (await p.isVisible(".ribbon")) && (await p.evaluate(() => localStorage.getItem("ribbon-min"))) === "0");
  await p.dblclick('.tabs button:text-is("Chart")'); await p.waitForTimeout(150);
  check("double-clicking a tab collapses it", !(await p.isVisible(".ribbon")) && (await p.evaluate(() => localStorage.getItem("ribbon-min"))) === "1");
  await p.keyboard.press("Control+F1"); await p.waitForTimeout(150);
  check("Ctrl+F1 pins it again", await p.isVisible(".ribbon"));
  await p.click('.tabs button:text-is("Home")'); await p.waitForTimeout(100);
  const tips = await p.evaluate(() => [...document.querySelectorAll(".ribbon button")].map(b => [b.getAttribute("aria-label"), b.title]));
  check("ribbon tooltips name the shortcut", ["Save", "Print", "Find a Material"].every(l => tips.some(([a, t]) => a === l && /\(Ctrl\+[SPK]\)/.test(t))), JSON.stringify(tips.filter(([a]) => ["Save", "Print", "Find a Material"].includes(a))));
  check("each tab says what it holds", (await p.$$eval(".tabs button:not(.ribmin)", bs => bs.every(b => b.title.length > 10))));
  const noname = [];
  for (const t of await p.$$eval(".tabs button:not(.file):not(.ribmin)", bs => bs.map(b => b.textContent.trim()))) {
    await p.click(`.tabs button:text-is("${t}")`); await p.waitForTimeout(80);
    noname.push(...await p.$$eval(".qat button, .tabs button, .ribbon button, .side button", bs => bs.filter(b => !(b.getAttribute("aria-label") || b.textContent.trim())).map(b => b.className || b.title)));
  }
  check("every button of the ribbon, tabs and sidebar has a name for a screen reader", !noname.length, [...new Set(noname)].join());
  check("the open page is marked current in the sidebar", (await p.$eval('.side .sstep[aria-current="page"]', e => e.dataset.p)) === "Charts");
  await p.click('.tabs button:text-is("Home")');
  await p.evaluate(() => document.activeElement?.blur()); await p.click(".status", { position: { x: 600, y: 5 } });
  const where = async () => p.evaluate(() => [".tabs", ".ribbon", ".side", ".content"].find(r => document.activeElement?.closest(r)) ?? document.activeElement?.tagName);
  const walk = [];
  for (let k = 0; k < 4; k++) { await p.keyboard.press("F6"); walk.push(await where()); }
  await p.keyboard.press("Shift+F6"); walk.push(await where());
  check("F6 moves between the tabs, the ribbon, the modules and the page (Shift+F6 back)", walk.join() === ".tabs,.ribbon,.side,.content,.side", walk.join());
  await p.keyboard.press("Shift+F6"); await p.keyboard.press("Shift+F6");
  check("F6 lands on the open tab", await p.evaluate(() => document.activeElement?.classList.contains("on") && !!document.activeElement.closest(".tabs")));
  const ring = await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2; });
  check("the keyboard focus is outlined", ring);
  await p.keyboard.press("Tab"); await p.keyboard.press("Enter"); await p.waitForTimeout(150);
  await p.keyboard.press("Escape"); await p.waitForTimeout(100);
  check("the shortcut list names Ctrl+F1 and F6", await (async () => { await p.keyboard.press("F1"); await p.waitForTimeout(150); const t = await p.textContent(".keys"); await p.keyboard.press("Escape"); return t.includes("Ctrl+F1") && t.includes("F6"); })());
  await p.setViewportSize({ width: 1100, height: 720 });
  const folds = [];
  for (const t of ["Home", "Help", "View"]) {
    await p.click(`.tabs button:text-is("${t}")`); await p.waitForTimeout(200);
    folds.push(await p.$$eval(".ribbon > .grp", gs => { const lv = g => +(g.dataset.fit ?? 0), lo = gs.filter(g => g.dataset.low).map(lv), hi = gs.filter(g => !g.dataset.low).map(lv); return !hi.some(h => lo.some(l => l < h)); }));
  }
  check("the least-used groups fold first on a narrow window", folds.every(Boolean), folds.join());
  const laptop = [];
  for (const [w, h] of [[1366, 768], [1280, 720]]) {
    await p.setViewportSize({ width: w, height: h });
    for (const v of Object.keys(PAGE_MOD).filter(k => !["Eco", "Data", "Process"].includes(k))) {
      await goTo(p, v); await p.waitForTimeout(120);
      const r = await p.evaluate(() => {
        const out = [], c = document.querySelector(".content");
        if (c.scrollWidth > c.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth) out.push("scrolls sideways");
        for (const e of document.querySelectorAll(".side span, .tabs button, .ribbon .cap, .ribbon .rb span, .content h1, .content h2, .content h3, .content th"))
          if (e.offsetParent && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).fontSize !== "0px") out.push(`"${e.textContent.trim().slice(0, 30)}" cut`);
        return out;
      });
      if (r.length) laptop.push(`${w}×${h} ${v}: ${r.join(", ")}`);
    }
  }
  check("every page fits 1366×768 and 1280×720: nothing scrolls sideways, no name is cut", !laptop.length, laptop.join(" | "));
  await p.setViewportSize({ width: 1440, height: 900 });

  // No commercial product names anywhere in the window (FAMILY §13): every page, ribbon tab,
  // dialog and ? card, with tooltips. Formats the app reads or writes (.xlsx, CSV, SVG…) are fine.
  const PRODUCTS = /\b(Excel|Microsoft|PowerPoint|Word document|MS Office|MS Project|Granta|EduPack|CES Selector|Ansys|MatWeb|Total ?Materia|MakeItFrom|Matmatch|MaterialHub|AZoM|Wikipedia|Knovel|SpringerMaterials|SolidWorks|AutoCAD|CATIA|MATLAB|Google Sheets|LibreOffice|Apple Numbers|Siemens|Altair|OriginPro|Tableau|Power BI)\b/;
  const texts = [];
  const grab = async () => texts.push(await p.evaluate(() => document.body.innerText + " " + [...document.querySelectorAll("[title],[placeholder]")].map(e => (e.getAttribute("title") ?? "") + " " + (e.getAttribute("placeholder") ?? "")).join(" ")));
  await p.keyboard.press("Escape"); await p.waitForTimeout(150);
  if (await p.$(".bs")) { await p.click(".bs aside .back"); await p.waitForTimeout(150); }
  for (const v of Object.keys(PAGE_MOD).filter(k => k !== "Eco")) { await goTo(p, v); await p.waitForTimeout(150); await grab(); }
  for (const t of await p.$$eval(".tabs button:not(.file)", bs => bs.map(b => b.textContent.trim()).filter(Boolean))) { await p.click(`.tabs button:has-text("${t}")`); await p.waitForTimeout(100); await grab(); }
  await p.click('.tabs button:has-text("Help")');
  for (const t of ["The Datum Atlas Guide", "Getting Started", "Bubble, envelope", "Connect an AI assistant", "Every tool explained"]) {
    await p.click(`.ribbon button[title^="${t}"]`); await p.waitForTimeout(200); await grab();
    if (t === "Every tool explained") {
      const n = await p.$$eval(".menu button", b => b.length);
      for (let k = 0; k < n; k++) { if (k) { await p.click('.ribbon button[title^="Every tool explained"]'); await p.waitForTimeout(100); } await p.click(`.menu button >> nth=${k}`); await p.waitForTimeout(100); await grab(); await p.keyboard.press("Escape"); }
    } else await p.keyboard.press("Escape");
  }
  for (const b of ["Home", "Roadmap", "Options", "Updates", "Export", "Print"]) { await p.click(".tabs .file"); await p.waitForTimeout(100); const btn = await p.$(`.bs aside button:has-text("${b}")`); if (btn) { await btn.click(); await p.waitForTimeout(200); await grab(); } await p.keyboard.press("Escape"); await p.waitForTimeout(100); }
  const hit = texts.join("\n").match(PRODUCTS);
  check(`no commercial product names in the window (${texts.length} views read)`, !hit && texts.length > 40, hit ? hit[0] + " in: " + texts.find(t => PRODUCTS.test(t)).match(new RegExp(".{0,60}" + hit[0] + ".{0,60}"))[0] : String(texts.length));
  check("no script errors", errors.length === 0, errors.join(" | "));

  await b.close(); srv.close(); eng.kill();
  console.log(failed ? `${failed} failed` : "all passed");
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); eng.kill(); process.exit(1); });
