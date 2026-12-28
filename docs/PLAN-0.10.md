# PLAN-0.10: Trust first (the deep audit of 0.3.30)

Written 2026-12-28, before any work. **Answered the same day (§7).** Feedback → diagnosis → proposal → questions (FAMILY §10). Nothing here is built until the questions are answered.

## 1. Feedback

The user ran a deep audit of Atlas at commit 411bf4d (0.3.30 plus the unreleased heat-treatment work). It reviewed the code, the data, the tests and CI, and wrote a development strategy. It scored Atlas about 51/100 against its long-term goal: a traceable chain from composition and processing, through microstructure and tests, to material models and engineering decisions.

The verdict: most modules are real and the software is sound, but the score is held down by four things:
- **data trust**;
- **results that can be silently wrong or ambiguous**;
- **no shared record** of material, condition, specimen and experiment;
- **no model or failure workflows yet**.

## 2. What was checked here

Before planning, the most serious findings were read against the code. Each matches the audit:
- **A01:** 30 of 6,094 stored values are marked checked. The README says 73; the count fell in the 0.3.22 data clean-up and the text was never updated.
- **A03:** the EBSD reader uses a separate y step to place points, but keeps only one step. A 2 × 1 µm grid then counts each point as 4 µm², not 2.
- **A07:** a passing material with no value for a weighted property is told "not ranked", yet it still gets a rank number.
- **A09:** greener substitutes assumes a larger index is always better, and recognises a minimum-mass index by the symbol ρ in its name.

The other findings are taken as stated until each is reproduced by a test, which is the first step of every fix.

## 3. The findings, grouped

### A. Results that can mislead (fix first)

| Group | Findings | What goes wrong |
|---|---|---|
| Selection | A07, A08 | Rank given without an index. Chart stages judge the middle of a range while limits judge the whole range, and the report does not say which. |
| Eco | A02, A09 | A missing factor counts as nothing, so an incomplete option can look greener. Substitutes assume that higher is better. |
| EBSD | A03, A04, A23, A26 | Non-square steps, an unknown crystal symmetry treated as cubic, an empty KAM shown as 0, a parser that can shift columns. |
| DIC | A10, A11, A12 | Grid spacing sensitive to noise. Coverage counts u but not v. Small strain only, not labelled. One pixel stands for a grain's orientation. |
| Testing | A13, A14 | Fracture found by a rule of thumb. Fatigue runouts are ignored. The creep constant is fitted without a check. |
| Diffraction | A15, A16 | A CIF with no symmetry operations falls back to P1. Phase fractions are normalised over the quantified phases only. |
| Heat treatment (unreleased) | A05, A18 | Unconfirmed formulas, and inputs kept in one global signal across projects. |

### B. Data truth

- A01: generate every count from the data in CI; correct the README and MEMORY.
- Data quality levels, from the audit:
  - **Q0** illustrative;
  - **Q1** sourced;
  - **Q2** verified against the source;
  - **Q3** measured, with traceable tests;
  - **Q4** approved for a named project.

  Show the level on each value, and add a filter for "verified only".
- 90 % of values are typical textbook ranges or estimates. The honest step is to label them so. Checking all 6,094 is not possible. Instead, build a small curated pack of about 50 grades and conditions, checked value by value.

### C. Project safety

- A06: an opened database's materials get ids by the order the databases were opened in. Closing or reordering databases can point an old project at different data. Fix: a stable database id and revision, and the used records frozen in the project.
- A17: a damaged project is repaired silently, and there are no size limits on research items in a file. Fix: a repair report, and checked sizes.
- A19: the updater checks the installer's checksum, but the checksum comes from the same release. Fix: a signed manifest, refusing the installer when the signature is missing or wrong.
- A25: CI's macOS job fails. Being fixed: CI runs on Linux and Windows only.

### D. Foundation (bigger structural work)

- A material record with **conditions, batches and specimens**. Tests, images, maps and fields link to a specimen.
- **Several images, EBSD maps and DIC fields per project** (A27); today there is one of each.
- A project file v2 that keeps the exact data it used, migrating v1 files without loss.

### E. New capability (the audit's long-term strategy)

- **The research flagship:** EBSD and DIC registered with point pairs, with the residuals shown. Then a grain inspector, slip-trace candidates and finite strain (PLAN-0.6 §1–2 already holds these).
- **Lab campaigns:** confirmed test events (yield, necking, fracture), censored fatigue fits, Charpy, fracture toughness, and split-Hopkinson bar (SHPB) signals.
- **Material cards:** elastic, plastic and rate-dependent model parameters fitted from tests, exported to Datum Mesh with their validity range.
- **Integrity:** a failure-investigation workspace with evidence, hypotheses and calculations within their valid range. No automatic verdicts.
- **Phase diagrams:** use the open thermodynamics library in Python (already agreed in PLAN-0.9 §8). Each database's rights are checked first.

## 4. Where this plan agrees and differs with the audit

- **Agree:** quality before growth. The next releases fix what can mislead before any new module ships.
- **Agree:** heat treatment stays gated. What is verified (the transformation temperatures, the tempering parameter) may ship, labelled. The rest waits for its papers (the research request is out).
- **Differ:** the audit proposes regrouping the window into new workspaces. PLAN-0.8 has just finished five releases of window work. Regrouping again now would cost users their bearings. Suggested: keep the current modules and add the project explorer (materials, specimens, assets) with the foundation in 0.4.0.
- **Differ, in timing only:** the new file format and the material record are large. They come after the fixes, not before, so that every release in between is a working app.

## 5. Proposed stages

| Release | Scope | Size |
|---|---|---|
| **0.3.31 Trust 1: selection and eco** | A07, A08, A09, A02; generated data counts and corrected README (A01); quality level shown per value (Q0/Q1/Q2 from what we have); CI on Linux and Windows | M |
| **0.3.32 Trust 2: EBSD and DIC** | A03, A04, A10, A11 (labels), A12, A23, A26; tests with rectangular grids, unknown symmetry and noisy grids | M |
| **0.3.33 Trust 3: testing and diffraction** | A13, A14, A15, A16 | M |
| **0.3.34 Trust 4: project safety** | A06, A17, A18, A19 (signed update manifest) | M |
| **0.3.35 Heat treatment 1** | The verified parts only, once the research is back | S |
| **0.4.0 Foundation** | Material, condition, batch and specimen; many assets per project; project file v2 with migration; a curated pack of 50 conditions | L |
| 0.4.x | EBSD–DIC registration and the grain inspector (the flagship) | L |
| 0.5.x | Lab campaigns and test events; SHPB | L |
| 0.6.x | Material cards and Datum Mesh; Integrity | L |
| later | Phase diagrams with the thermodynamics library; CCT/TTT; welding | L |

Every fix starts with a failing test that shows the problem, then the fix, then the test passing.

## 6. Questions for the user

1. **Trust first:** pause new features and spend the next four releases on the fixes in §5? (Recommended.)
2. **Heat treatment:** ship only the verified parts once the research is back (0.3.35, recommended), or hide the module until all of it is verified?
3. **Data quality levels:** show a level (illustrative, sourced, verified) on every value, with a "verified only" filter? (Recommended.) And correct the README to the real count of 30 checked values?
4. **Window:** keep the current modules and add a project explorer with the foundation (recommended), or regroup into new workspaces as the audit proposes?
5. **After the foundation, which first:** the EBSD–DIC flagship, lab campaigns with SHPB, material cards for Datum Mesh, or failure investigation?
6. **Updates:** sign the release manifest with a key kept as a GitHub secret, so the app refuses an installer that does not match (recommended)?

## 7. Answers (2026-12-28)

1–5: agreed as recommended. After the foundation: EBSD–DIC first, then lab campaigns, material models for Datum Mesh, failure investigation.

6: deferred. Every Datum app (Plan, Plot, Mesh, Flow, Atlas) checks only the installer's SHA-256 from the same release. Signing the release manifest is to be decided once in the family hub and done in all apps together, not in Atlas alone.

The roadmap is in MEMORY §3 and `docs/site.json`.
