# Funding Risk Lab (v0.2.2) — entry for GradBuddy prize track

Standalone offline workbench for scholarship application portfolio planning. AI-assisted competition draft, not yet submitted. Open index.html in a desktop browser; all data and logic remain on the device. Example labels, chances and amounts are synthetic.

## Why a new model
v0.1 optimized an annual expected-aid proxy. Two offers with the same expected annual award can have different cash-flow timing and downside risk. v0.2 models month-by-month deficits, uncertain payouts, shared shocks, deadlines and incompatible opportunities. The interface surfaces risk-adjusted rankings rather than treating expected awards as cash.

- Candidate constraints: eligibility, total work hours, weekly cumulative capacity, application fee budget, at-most-one application within a user-defined exclusive group.
- Stochastic cash flow: 12 months; stressed expenses; two equal-probability regimes with correlated award outcomes. User-provided parameters are illustrative, not estimated probabilities.
- Exact optimization: enumerate every feasible application subset and all Bernoulli outcome combinations conditional on regime; integrate the probability distribution without Monte Carlo noise.
- Objective: expected maximum monthly deficit + weighted CVaR (tail average) of the peak deficit, with adjustable risk weight. Reference policies: annual proxy, density ranking, expected-peak-only.
- Product: editable assumptions and candidate constraints, dynamic monthly expected deficit and exact discrete probability bubble chart, ranked comparison, deadline checklist and JSON export. Invalid edits clear stale outputs.

## Reproduce
Download and unpack the full source archive, then run in that extracted directory (Node and Python 3):
    python build.py
    node tests/check.js
    python tests/independent_oracle.py
    node tests/entrypoint.test.js
    node tests/scaling.js
    python figures/render.py
Python packages used in offline validation: numpy, pandas, matplotlib. Application itself has no runtime dependencies. Default example is in experiments/default.json; seeded benchmark and risk grid are CSVs. Node timing is machine-dependent. JS DOM test exercises the embedded entrypoint with a mocked DOM; real Chromium executable is absent in the current environment, so visual browser/mobile/export verification remains outstanding.

See TECHNICAL_REPORT.md (also report/TECHNICAL_REPORT.md in the archive) for equations, measured results and limitations.

## v0.2.2 presentation
Eight-panel evidence plate uses original grouped-bar risk profile, liquidity area bands, exact probability bubbles, earliest-deadline Gantt, benchmark strip distribution, risk heatmap, objective waterfall and runtime scatter. High-resolution PNG (600 dpi) and editable SVG. The app project is independent and is not the official sponsor product.

## Source layout
The standalone index.html contains the complete runnable browser application. The separate engine.js is the optimizer source; the full source archive preserves the original file layout, reproducibility scripts, tests, logs, and figures. This draft was generated with AI assistance; review and truthful disclosure are required before official entry.
