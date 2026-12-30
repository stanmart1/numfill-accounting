# Backfill Story Site — Build Plan

New standalone site at `backfill-accounting/backfill-story/` (the existing `backfill-3d-site/` stays untouched).
Concept name: **The Long Entry** — a scroll-told story that follows one financial entry from paper to proof.

---

## 1. Brief

- **Subject:** Backfill 0.2.0 (beta), self-hosted bookkeeping and accounting with an immutable, bitemporal double-entry ledger.
- **Audience:** small-company owners, bookkeepers/accountants, developers evaluating a self-hosted accounting foundation.
- **Job:** tell the story of what Backfill offers, chapter by chapter, as the visitor scrolls; send them to the repo / local quickstart.
- **Truth rules:** all copy comes from the existing site content (`backfill-3d-site/src/data/site.ts`) and parent docs (`README.md`, `docs/ARCHITECTURE.md`, `docs/*`). **No screenshot images are used at all.** Product UI is rebuilt in-browser as live, interactive or animated HTML/CSS/SVG/WebGL walkthroughs using synthetic Wavelength Labs sample data, labelled as interactive illustrations. No invented clients, metrics, awards, testimonials. Honest scope stays visible (beta, fresh installs only, linux/amd64, Connector Contract v1 = bank accounts + bank transactions, no silent AI posting).
- **New, not a reskin:** distinct concept, palette structure, layouts, interactions and code from the old "Bitemporal Strata" site. No visual assets are copied from the old site; only the licensed Switzer font files are reused.

---

## 2. Tools & skills audit (what I checked)

| Tool / skill | What it gives | Use in this build |
|---|---|---|
| **`awwwards` skill** + `references/` (concepts, art-direction, typography, layout, motion, webgl, patterns, engine, astro, content, quality) | Full concept → art direction → build → QA method; Playwright `shoot.mjs` / `audit.mjs` / `serve.mjs`; rubric | **Primary methodology and QA harness** |
| **`design-taste-frontend`** | Anti-slop house rules (one section per screen, equal edges, real visuals, no captions under images, motion rules) + browser gate | **Guardrail** during composition and final check |
| **`impeccable`, `frontend-design`, `web-design-engineer`, `ui-ux-design-pro`** | Design critique, polish, craft references | Reference only; not run as separate workflows |
| **`jury`** | Blind scoring rubric + scorecard format | Final scorecard + fresh blind critic subagent |
| **`remotion` skills + `remotion` MCP** (`init_remotion_project`, `render_video`, `render_still`, …) | Programmatic React video / stills | **Optional:** animated social/OG clip or teaser; not core site |
| **`blender` / `blender-to-web`** | Headless 3D asset generation → Three.js | Evaluated, **not used**: concept is 2D line/ink + DOM; adds weight for little gain |
| **`elevenlabs` / `f5-tts` / `whisperx`** (MCP + skills) | Voiceover, speech, captions | Evaluated, **not used**: site is read, not narrated; keeps payload lean |
| **`shader-extract`**, **`clone-site`**, **`remix-site`** | Replicate existing sites | Not applicable: new original concept |
| **`rea` browser/screenshot tools**, **`vidiq`**, **`vibe-trading`** | REA is for reverse-engineering; vidiq for YouTube; trading skills irrelevant | Not used |
| **Local Playwright + axe-core** (already in existing project) | Real browser QA | Used via the `awwwards` scripts |
| **`opencode` tools** (`worktree`, MCP resources) | Session/worktree management | Not needed |

**Stack chosen:** Astro 7 (static, animation-heavy showcase — per `awwwards` stack table: scroll story → Astro) + TypeScript + GSAP 3 (`ScrollTrigger`, `SplitText`) + Lenis + **OGL** (lightweight WebGL for the signature line field; upgrade to Three.js only if 3D is needed) + vanilla TS interactive islands (no framework runtime). Same dev tooling: Playwright, axe-core. Fonts: Switzer (reuse licensed woff2) + one mono for ledger data/code. **All visuals are code:** no image, screenshot or video assets are shipped in `public/`.

---

## 3. Concept — three territories, scored 1–5

| # | Territory | One-line idea | Signature moment | Scores (O / F / Fe / P, lower P better) |
|---|---|---|---|---|
| **A. The Long Entry** | **Chosen** | A single ink line draws down the whole site: it is the document, the pipeline, the journal entry, the reversal, the lock. | Scroll to "Correction": the line splits into original + reversal + repost; click **Reverse & repost** and Dr/Cr bars rebalance while the original stays visible. Later, a seal presses down and locks the period. | **5 / 5 / 5 / 1** |
| B. Two Clocks | Valid time vs recorded time — drag both timelines and watch corrections branch forward | Dual-axis scrubber with branching timeline | 4 / 5 / 4 / 2 |
| C. The Reactor Press | Every document is pressed through an atomic reactor; invalid payloads fall into Quarantine | Document travels an assembly line through gates | 4 / 4 / 5 / 1 |

**Pick: A — The Long Entry.** Reason: it uses accounting's own material (ruled ledger paper, red reversal ink, the single posting line), carries every Backfill differentiator in order (documents → reactor → policy → ledger → reverse-and-repost → period lock → reports → self-hosting), and turns the most abstract feature into the most physical interaction.
**Motion verb:** draw · balance · append · seal.
**Emotion:** calm, exact, lucid — "the books are alive with consequence."
**Signature frame:** dark ink stage, one green ledger line splitting into Dr = Cr, original line in grey, red reversal appended, green repost above it, all still visible together.

---

## 4. Art direction (new system)

**Palette by role**
- `ink` `#0e1211` — dark stage / deep sections
- `paper` `#f4f1e8` — warm ledger paper sections
- `paper-2` `#e7e1d3` — raised paper panels
- `ink-muted` `#4e5a54` — secondary on paper
- `paper-muted` `#a7b3ac` — secondary on ink
- `line` `rgb(16 20 19 / 0.2)` — hairlines
- `accent` `#1f5a45` — ledger green, balance / credit / locks
- `red-ink` `#a3382b` — reversals and stamps only, never decoration

Sections alternate dark "system" chapters (pipeline, correction, self-hosting, API) and warm "paper" chapters (documents, reports, quickstart). All text/ground pairs pass AA; text color follows one global variable per section theme.

**Type**
- **Switzer** — display + body (reused licensed files from the existing site, weights 400/500/600/700).
- **Mono** (one Google font, e.g. Spline Sans Mono or IBM Plex Mono) — ledger codes, amounts, code blocks, metadata.
- Fluid scale; display tracking negative; tabular numerals for all ledger figures; real punctuation; no em/en dashes in visible copy.

**Grid & rhythm**
- 12 columns desktop, 4 columns phone, outer margin = gutter.
- Every chapter is its own screen (or 2-screen pinned stage), one dominant artifact, varied layout families: pinned split stage / full-bleed diagram / horizontal ruled index / interactive table / comparison panes / tabs / terminal. No repeated eyebrow + giant heading template.
- Long inventories (20 document types, 20 reports, 9 security items, 8 API items, FAQ) live behind expandable drawers or driftable indexes so the story stays readable.

**Shape:** 2px radius on panels/buttons; ruled paper hairlines as the structural motif.
**Idle:** the line breathes at rest (slow dash drift + pointer-reactive near the hero); documented in `DESIGN.md`; reduced motion removes it cleanly.
**Motion:** one GSAP ticker + Lenis; `expo.out` / `power3.out`; ScrollTrigger pins for scrollytelling; `transform` / `opacity` / `clip-path` / `stroke-dashoffset` only.

**Genericness test:** a generic model would ship stacked feature cards and a gradient blob. This site is a ruled-ledger narrative with a single drawn line that physically becomes the entry, splits on correction and seals on close — only possible because of Backfill's actual immutable ledger model.

---

## 5. Story architecture — scroll chapters

Home page (`/`) is the full scroll story. Each row = one chapter, its source copy, layout, interaction and animation.

| # | Chapter | Story beat (copy source) | Layout family | Interaction | Animation |
|---|---|---|---|---|---|
| 0 | **Loader** | Short ledger-paper curtain with "Backfill" + ruled line draw | Full-screen overlay ≤ 1.4 s | Skip on click/key; none needed | Line draws → panel wipe ("backfill sweep") into hero |
| 1 | **Hero** | "Every number has a history." Sub: self-hosted bookkeeping, immutable double-entry ledger, PostgreSQL you run yourself. (`site`, `hero`) | Full-viewport dark stage; type left, live WebGL line field right/behind; vertical chapter rail | Pointer parallax on line field; CTAs "Follow an entry" + "Try locally"; ⌘K hint | Loader-curtain into SplitText headline; ink line draws and splits into Dr/Cr; subtle idle drift |
| 2 | **01 · The document** | What you record: invoices, expenses, vendor bills, payments, credits, receipts, transfers, deposits, journal entries, quotes, orders, recurring, customers/vendors, items, chart of accounts, dimensions. (`documents`, `speedClaims`) | Paper chapter: left copy, right fanned document stack; ruled index below | Hover/tap a document card to bring it forward; "All 20 document types" drawer | Scroll-scrubs the fan/stack; cards rise, settle, rotate; numbers roll; paper-shadow moves |
| 3 | **02 · The approval** | Fast workspace + invoice lifecycle. "Built for speed & clarity": LiveView, dark/light, ⌘K, inline line editors, saved views, keyboard nav. (`speedClaims`, `invoiceLifecycle`) | Dark split: a **live animated invoice workspace** built in DOM left; copy + lifecycle stepper right | **Animated invoice desk + lifecycle widget:** edit line items inline, toggle dark/light, open the working ⌘K palette, then click `submit` / `approve` / `reject` / `void` / `mark_paid` and watch status + ledger consequence animate (DELETE → void + tombstone + reversals) | Scroll-parallax tilt on the live app frame; status chips morph; keycaps press; totals recalculate per keystroke; row stagger |
| 4 | **03 · The posting** | Reactor-gated GL posting: document → validation → canonical version → policy run → journal entry → balanced lines; invalid payloads → Quarantine. (`ledger` 1, 3, 4, 6, `statement`) | Full-bleed dark pinned stage; horizontal pipeline path across viewport, sticky chapter caption left | Scroll-scrubs the token through the reactor gate; hover/tap each gate to read what it keeps (payload, version, policy, entry, lines) | Document token travels the drawn path; gate stamps; journal entry unfolds; Dr/Cr bars balance; invalid branch shunts to a "Quarantine" chute |
| 5 | **04 · The ledger** | Append-only ledger explorer: balanced entries, locked periods; drill from an account to journal lines to canonical version + policy run. (`ledger` 2, 5, 6, 7, 8) | Paper chapter: full-width **live ledger explorer** rebuilt in HTML/CSS (tabs: Ledger / Account registers / Reconciliation), provenance drawer | **Ledger explorer demo:** click a posted journal line → provenance side panel (canonical version → policy run → actor/executor/idempotency); filter chips; search; toggle "show reversals" | Rows stagger in; Dr/Cr columns highlight; provenance chain draws between nodes; panel slides; figures roll with tabular numerals |
| 6 | **05 · The correction** ⭐ | "Mistakes are recorded, not erased." Mistakes: edits create new canonical versions; corrections append reversal + repost with line-level provenance. (`ledger[1]`, `statement`) | Dark pinned stage, centered artifact, three-line legend below | **Signature interaction:** choose "Correct the amount" → press **Reverse & repost** (or scroll-scrub); compare toggle "What others do (rewrite in place)" vs "What Backfill does" (original crossed out vs original kept) | Original line draws; red reversal appends below; green repost appends above; Dr = Cr bars rebalance; ghost "rewritten" variant is struck through then discarded |
| 7 | **06 · The lock** | Period-close locks: settings, posting-period checks, planner closed-period invariants, forward-date rules; corrections are forward-only. (`ledger[4]`) | Paper chapter, centered seal/calendar visual | **Try to edit a closed month** → blocked with reason; then **Post a forward-dated correction** → allowed and linked back; month picker | Heavy seal stamp presses and inks the closed month; ledger lines below dim and lock; forward arrow draws to the open period |
| 8 | **07 · The reconciliation & reports** | Banking: accounts, matching (invoice/bill/rule/transfer/credit-card), rules, reconciliation, Stripe Financial Connections (optional), Mercury, connector SDK, CSV/XLSX. Reports: trial balance, P&L, balance sheet, cash flow, aging, tax, 1099, revenue, dimensions, CSV/PDF. (`banking`, `reports`) | Split-screen chapter: live bank feed + ledger match table; below, a **live report workspace** with animated SVG charts (P&L, balance sheet, cash flow, aging) | **Match interaction:** click a suggested bank match → confirm → line connects and reconciles; **Report tabs** with same-cutoff date toggle and drill-down rows | Connection lines draw between matched rows; reconciled state stamps; report tabs cross-fade; bars and waterfall draw in; figures count with tabular numerals |
| 9 | **08 · The review (optional AI)** | Optional Anthropic extraction into a review inbox; assistant per company with finance read; nothing posts silently; ANTHROPIC_API_KEY optional. (`ai`) | Paper chapter, split: animated receipt card + scan stage left, live review-inbox right | **AI review demo:** click "Extract" → scan line reveals fields + confidence → edit fields → "Confirm to inbox" vs "Reject"; toggle "AI off" shows manual path | Scanner beam sweeps the receipt; extracted fields stagger in; cards move to inbox; ledger-posting gate stays locked until confirm |
| 10 | **09 · The instance** | Truly self-hosted: one release image, PostgreSQL 18, two persistent volumes, keys with backups, single origin; auth, TOTP MFA, offline owner recovery, multi-company RLS, roles, AES-GCM vault, audit, CSP/headers, health/ready; honest scope. (`selfHosting`, `security`, `honestScope`) | Dark chapter: an "instance" diagram (app node + PostgreSQL + volumes + keys + boundary ring); security list as expandable ruled index | **Company switcher** shows tenant isolation (company A data only, boundary highlight); toggle lock/keys; platform + release notes; expand all 9 security items | Diagram assembles layer by layer; boundary ring draws around the selected company; audit log lines stream; honest-scope list reveals |
| 11 | **10 · The extension** | Compile-time OpenAPI 3.1, `/docs/api`, bearer `bf_live_` tokens, scopes (`finance:read`, `finance:write`, `reports:read`, `extensions:deploy`), idempotency, pagination, webhooks, `@backfill-io/api-client`, Connector SDK contract v1 (supported vs out of scope), Oban queues/cron, stack. (`api`, `connectorScope`, `stack`, `obanQueues`, `obanCron`) | Dark terminal chapter: code panel left (tabs curl / TypeScript / webhook), API facts + connector scope right | **Request simulator:** pick an endpoint → send → typed response with status, `Idempotency-Key`, scopes; copy buttons; connector scope checker (pick a capability → in contract / out of scope) | Typewriter request/response; JSON keys highlight; copy feedback; supported/out-of-scope columns slide in |
| 12 | **11 · Run it** | Quickstart (checkout demo vs managed release), 3 steps, synthetic Wavelength Labs, demo disabled in production, FAQ, honest scope, repo links. (`quickstartCheckoutSafe`, `quickstartRelease`, `faq`, `site`) | Paper finale: install tabs with copy buttons + numbered line steps; FAQ accordion; giant wordmark footer over ruled ledger lines | **Install tabs** (checkout / release), copy-to-clipboard, **FAQ** `<details>` accordion; footer links (repo, docs, architecture, security) | Step line draws as steps reveal; copy confirmation; wordmark rises; ruled lines settle |
| — | **404** | "Not in the ledger." Missing-line visual (one ruled line absent from a stack), links home + docs | Centered type + ruled lines | Link hover/focus | Line draws around the gap |
| — | **`/sandbox` (inner page)** | "The Correction Playground": deeper interactive ledger lab — post a sample entry, correct it (reverse & repost), close a period, inspect the audit trail | Own page composition, not a copy of home | Full interactive: create entry → post → correct → lock → inspect provenance; reset | Same line/split/seal animations; history grows append-only |

---

## 6. Project structure

```
backfill-accounting/backfill-story/
├─ PLAN.md
├─ DESIGN.md                 (concept card, art direction, copy/assumptions, QA targets)
├─ package.json              (astro, gsap, lenis, ogl; dev: playwright, axe-core, sharp?)
├─ astro.config.mjs          (site URL, sitemap)
├─ public/
│  ├─ fonts/                 (switzer woff2 + mono woff2)
│  ├─ og.png, favicon*, robots.txt
├─ src/
│  ├─ data/story.ts          (all visible copy, typed, sourced from site.ts + docs)
│  ├─ layouts/Base.astro     (meta, theme flags, skip link, curated markup)
│  ├─ components/            (SiteHeader, SiteFooter, ChapterShell, LedgerTable, …)
│  ├─ pages/index.astro      (scroll story)
│  ├─ pages/sandbox.astro    (interactive inner page)
│  ├─ pages/404.astro
│  ├─ engine/                (one GSAP ticker, Lenis, ScrollTrigger, SplitText, transitions, loader, cursor)
│  ├─ story/                 (driver, chapter modules, widgets, WebGL line field)
│  └─ styles/                (tokens.css, engine.css, story.css)
└─ .jury/                    (scorecard + screenshots + audit output)
```

---

## 7. Animation & interaction tech

- **One clock:** GSAP ticker drives Lenis, all ScrollTriggers, WebGL render and time-based idle motion. No separate rAF loops or scroll listeners.
- **Single driver:** `src/story/driver.ts` owns scroll progress, active chapter and pointer coordinates; maps them to the WebGL line field, chapter visuals and rail state so everything agrees.
- **WebGL (OGL):** one lightweight fixed canvas for the signature ink-line field (hero + chapter transitions): thick-to-thin anti-aliased lines, dash flow, splits, inverse colors per section, paused offscreen / hidden; pixel ratio capped; reduced-motion & no-GL show the static SVG/CSS diagram instead. Lazy-imported after first paint to protect LCP.
- **DOM/SVG motion:** SplitText headline reveals, clip-path section wipes, SVG stroke-dashoffset path drawing for pipeline/correction/lock/reconciliation lines, counters with tabular numerals, hover/active states in the "draw" vocabulary.
- **Widgets (vanilla TS, hydrated on `astro:page-load`):** invoice lifecycle stepper, ⌘K palette, ledger explorer + provenance panel, correction comparator, lock/stamp, reconciliation matcher, report tabs, AI review inbox, instance/company switcher, API request simulator, install tabs + copy, FAQ details. All keyboard operable, real buttons/links, ARIA live for state changes.
- **Continuity:** loader→hero curtain, sticky scroll stages, anchor navigation with the chapter rail, Astro ClientRouter page transitions to `/sandbox` (shared curtain), scroll restoration.
- **Reduced motion:** no Lenis, no GL, no scrub, no loader theatrics; all chapters static with complete text and static diagrams. No hidden text.

### Live product assets (no screenshots)

Every product visual is rebuilt as a live, stateful component with its own animation, not an image:

| Asset | Where | What moves / responds |
|---|---|---|
| Animated invoice desk | Ch. 02 | Inline line-item editing recalculates totals; dark/light switch; status chips; document card flips |
| ⌘K command palette | Global + Ch. 02 | Working search/quick-jump overlay with keyboard navigation and a press animation on launch |
| Posting pipeline | Ch. 03 | SVG/WebGL document token travels through reactor → canonical version → policy run → journal; invalid payload branches to Quarantine |
| Ledger explorer | Ch. 04 | Rows stagger in, filter/search, Dr/Cr highlight, provenance chain draws to a side panel, reversal toggle |
| Correction stage | Ch. 05 | Original line draws, red reversal appends, green repost appends, Dr=Cr bars rebalance; rewrite-in-place comparison |
| Period lock | Ch. 06 | Calendar/month strip marks, seal stamp presses, locked rows dim, forward-only arrow draws |
| Reconciliation matcher | Ch. 07 | Bank rows and ledger rows connect with drawn lines; confirm stamps reconciled state |
| Report workspace | Ch. 07 | Tabbed trial balance / P&L / balance sheet / cash flow / aging; SVG bars and waterfall draw in, figures count |
| AI review inbox | Ch. 08 | Receipt scan beam, extracted fields stagger in, cards move from inbox to confirmed; posting gate stays locked until confirmed |
| Instance diagram | Ch. 09 | App node, PostgreSQL, volumes, keys and boundary ring assemble; company switcher re-draws the tenant boundary |
| API terminal | Ch. 10 | Typed request/response, endpoint tabs, scope badges, copy feedback |
| Quickstart terminal | Ch. 11 | Install tabs (checkout / release), copy feedback, step line draws with progress |

---

## 8. Content sourcing map (no invented claims)

- Copy: `backfill-3d-site/src/data/site.ts` (site, hero, statement, speedClaims, documents, ledger, banking, reports, ai, security, api, invoiceLifecycle, selfHosting, quickstart*, connectorScope, faq, honestScope, stack, repoLayout, obanQueues, obanCron) + parent `README.md` / `docs/ARCHITECTURE.md` for sequencing words only.
- **No screenshot assets:** `public/product/*` and `screenshotNote` are not copied or referenced. Every product visual is a live, interactive or animated in-browser component built from HTML/CSS/SVG/WebGL, labelled "Interactive walkthrough · synthetic Wavelength Labs sample data" (an interactive illustration of the app UI, not a captured screen).
- Synthetic examples in interactive demos (invoice desk, ledger explorer, correction, reconciliation, reports, inbox, API response) use synthetic Wavelength Labs sample data; no invented performance numbers, client names or testimonials.
- Quickstart code kept verbatim from `quickstartCheckoutSafe` / `quickstartRelease`.

---

## 9. QA plan (after build)

1. `npm run build`, serve `dist` with `serve.mjs` (port 4405).
2. `shoot.mjs http://127.0.0.1:4405/ --crawl --nav` → read every desktop, mobile, reduced-motion, keyboard, hover and transition frame.
3. `audit.mjs` → 0 FAIL / 0 WARN target.
4. Fix pass on any finding; re-shoot.
5. Launch a **fresh blind critic subagent** with only the rubric (`quality-bar.md`), screenshots and audit output (never `DESIGN.md`/code/opinion); write `.jury/<host>/scorecard.md`.
6. Loop until all targets pass and every critic score ≥ 8: zero console errors, no overflow, no hidden reduced-motion text, focus visible everywhere, mobile LCP < 2.5 s, CLS < 0.05, smooth FPS, idle motion on (documented), no placeholder content.
7. Optional: Remotion render of a 15 s OG/teaser clip from the same visual system; not a dependency for shipping.

---

## 10. Assumptions / decisions to confirm

- New project directory: `backfill-accounting/backfill-story/`; old site untouched.
- Reuse the licensed Switzer font files from the existing site; no image or screenshot assets from the old site. Add one mono font.
- Product visuals are interactive/animated reconstructions, not screenshots; optional Remotion clips are not required.
- No backend: all "live" interactions are front-end simulations of documented app behavior, labelled as such where sample data appears.
- Production canonical URL: assume `https://backfill.io` unless told otherwise (configurable in `astro.config.mjs` and `site.ts`); no deployment in this pass.
- Inner page `/sandbox` included as the interactive depth page; 404 included.
- Not using audio/voiceover or Blender assets in v1; Remotion only optional.
