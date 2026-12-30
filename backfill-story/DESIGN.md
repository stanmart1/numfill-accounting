# Backfill — The Long Entry

Concept card and design system for `backfill-story`, the scroll-story site for Backfill
0.2.0 (beta): self-hosted bookkeeping and accounting with an immutable double-entry ledger.

## Concept card

```
Idea:        Follow one journal entry from the moment a document arrives to the moment it is
             sealed in a closed period. The story is the entry, and the ledger's rules —
             balanced lines, append-only corrections, closed periods — are the drama.
Metaphor:    The long entry. One ink line draws down the page and becomes a document, a
             pipeline, a journal line, a reversal, and finally a period seal.
Signature:   The line that never breaks. It is drawn by the WebGL field at the hero, taken
             over by each chapter's SVG/GSAP state, and closed by the seal at the lock. The
             correction chapter's reversal and repost is the moment the concept turns:
             nothing is overwritten; a new line is appended.
Emotion:     Quiet, exacting, a little tense. The feeling of watching a bookkeeper who never
             crosses anything out.
Motion verb: draw · balance · append · seal
Screenshot:  The hero: "Every number has a history." over the ink field with the live
             JE-2041 slip balanced DR = CR, or the correction chapter's reversal ledger.
```

The site is organized as a scroll story with an interactive product walkthrough inside
each chapter. Every product visual is live HTML/CSS/SVG/WebGL, labelled "Interactive
walkthrough · synthetic Wavelength Labs sample data". No screenshots from the app are used.

## Art direction system

### Palette (named by role)

| Role | Value | Use |
|---|---|---|
| Ground / ink | `#0e1211` | Page ground, GL field base, primary dark sections |
| Panel ink | `#141b19` / `#1b2421` | Workspace chrome, cards on ink |
| Paper | `#f4f1e8` | Light sections, slips, documents |
| Paper shade | `#e7e1d3` / `#dad2c0` | Raised panels, ledger rows, hover fill on paper |
| Sand | `#ebe4d4` | Alternate light section ground |
| Accent (jade) | `#1f5a45` / bright `#6fc3a2` / solid `#2b765b` | Links, balances, primary actions, the entry line |
| Alert | `#a3382b` / bright `#ea6a57` | Invalid payload, quarantine, closed-period refusal |
| Amber | `#b0782a` / bright `#d7a65a` | Pending states, review confidence |
| Curtain | `#0e1211` with ruled paper panel | Page transitions |

Ink sections read paper-white text; paper and sand sections read ink. All text follows
through `[data-theme]` custom properties so a background change never strands a label.

### Type

- **Switzer** (300–700, woff2, self-hosted) — display and body. Display is
  `clamp(3.05rem, 8.7vw, 8.6rem)`, tight negative tracking, used as image. Body sits at
  16–17 px with 1.55 leading; small UI labels at 12–14 px mono.
- **Spline Sans Mono** (400/500/600, woff2, self-hosted) — rules, dates, IDs, amounts,
  code, and section tags. Amounts are tabular so columns align like a ledger.
- Fluid scale: `--t-display`, `--t-h2` `clamp(2.1rem, 5vw, 4.35rem)`, `--t-h3`, `--t-lead`,
  `--t-body`.

### Grid, rhythm, shape

- Max width 1440 px, fluid gutter `clamp(1.05rem, 3.2vw, 2.75rem)`.
- Section rhythm alternates dark field chapters (`data-bg="field"`, transparent over the GL
  canvas) with solid paper/sand chapters. Every chapter has a distinct layout family:
  - hero: asymmetric split, copy left, tilted JE slip right
  - interlude: centered statement with ruled line
  - 01 document: fan stack of six document cards with jump list; auto-advances
    through featured documents while in view
  - 02 approval: app workspace (invoice desk) beside editorial header; auto-demos
    Submit → Approve → Mark paid → Void → Reset while in view
  - 03 posting: horizontal SVG pipeline with five gates and an invalid-payload switch
  - 04 ledger: two-column ledger explorer + provenance panel; auto-cycles visible
    entries and scrolls the active row into view while in view
  - 05 correction: reverse & repost ledger with before/after comparison
  - 06 lock: closed-period console with fail-closed refusal and forward-post path
  - 07 reports: reconciliation match list + report viewer and bar chart; the report
    viewer pins below the header while scroll steps through its five tabs in either
    direction, then releases after the last tab (falls back to in-flow tabs when the
    panel cannot fit the viewport)
  - 08 review: optional AI extraction review inbox (nothing posts from here)
  - 09 instance: tenant switcher with the same instance, two companies
  - 10 extension: API reference, curl/TS/webhook tabbed terminal, connector scope
- Shape: 2 px radius throughout (`--radius`), hairline rules everywhere, no soft cards.
- Alignment rule: mono labels and amounts right-align to the ledger column; display type
  hangs slightly left so its optical edge matches body copy.

### Motion language

- One easing family: `cubic-bezier(0.16, 1, 0.3, 1)` (out) and
  `cubic-bezier(0.87, 0, 0.13, 1)` (in-out). One clock: GSAP ticker; Lenis smooth scroll;
  ScrollTrigger for scrubbed/entrance states; no separate rAF loops.
- **draw**: SVG paths and rules draw in with `stroke-dashoffset` / scale-x. Used by the
  hero slip line, the posting pipeline, the 404 trace, and section rules.
- **balance**: debit/credit lines settle into balance; numbers count/tabular swap; the
  invoice total updates in place.
- **append**: correction rows slide in below the original (never replacing it); the audit
  trail grows; the reversal/repost pair is added, not edited.
- **seal**: the lock console snaps shut; the period stamp lands; page transitions lift a
  ruled sheet.
- Hover: every primary target answers in the same motion verb — buttons lift 1 px and their
  arrow translates 4 px, cards shift, ledger rows highlight, tabs slide their marker. No
  primary target relies on a color-only hover.
- Page transitions: a ruled ledger sheet sweeps up on leave and lifts away on enter,
  carrying the ink line across routes.
- Reduced motion: no smooth scroll, no GL, no scrub, no pinned scroll stages, no
  auto-demos, no loader theatrics, no reveals waiting on visibility; all content is
  visible and static.

### Idle at rest

**Decision: motion is driven by attention and interaction, never ambient noise.** The GL
field renders on demand (pointer, scroll velocity, resize) and holds its last frame when
nothing is changing. The document fan, invoice desk and ledger explorer auto-demo only
while their chapter is in view, offer explicit Pause/Auto controls, stop when the visitor interacts
manually, and are disabled under reduced motion. Nothing decorative wobbles to fill
silence.

### Composition plan

```
hero           [kicker]                     [JE-2041 slip · tilted]
               H1 Every number has a history.
               sub + CTAs + ⌘K
interlude      centered: one line, one rule
01 document    [fan stack of cards, auto-cycle]  |  [jump list 6 docs + controls]
02 approval    [editorial h2 + facts] / [dark app window: invoice desk, auto-demo]
03 posting     [header + switch] / [full-width SVG pipeline: 5 gates]
04 ledger      [ledger rows, auto-cycle] | [provenance panel]
05 correction  [reverse/repost controls] | [before/after ledger]
06 lock        [closed-period console: refuse / post forward]
07 reports     [reconciliation matches] | [report + bar chart]
08 review      [extraction fields] | [review inbox]
09 instance    [tenant switch: Wavelength Labs / second company]
10 extension   [endpoint list] | [terminal tabs: curl / TS / webhook]
```

### Genericness test

A generic model would build a dark SaaS hero, three feature cards, and a screenshot
gallery. Changed: no screenshots at all; every product state is a live interactive model;
the page is a single continuous entry with chapters that each change layout family; the
404 is a ledger trace with a missing line.

## Stack and structure

- Astro 7 + TypeScript, static output. GSAP 3 (ScrollTrigger, SplitText), Lenis, OGL.
  Dev-only: Playwright, axe-core, `@astrojs/check`.
- `src/engine/` — boots loader, scroll, reveals, cursor, GL field, page transitions;
  `onPage()` scopes everything in `gsap.context` and reverts on navigation.
- `src/story/` — chapter widgets (`home-a.ts`, `home-b.ts`), sandbox playground,
  globals and command palette.
- `src/styles/` — `tokens.css` (palette/themes/type), `engine.css` (shell, loader, reveal
  contract), `story.css` (components).
- `src/data/story.ts` — all copy, sample data, API/report fixtures traced to the app docs.
- Routes: `/` story, `/sandbox` correction playground, 404 "Not in the ledger."
- `public/` holds only fonts, favicon, robots.txt, and the generated OG image.

## Known scope (kept visible in copy)

- Beta 0.2.0; fresh installs only; linux/amd64.
- Connector Contract v1 covers bank accounts and bank transactions only.
- AI extraction is optional and never posts to the ledger; a human sends it to review.
- All walkthrough data is synthetic Wavelength Labs sample data, simulated in the browser.

## QA record

See `.shots/run3/` for the final harness output and `.jury/` for the fresh critic scorecard.
