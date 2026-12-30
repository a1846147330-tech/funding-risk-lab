# Funding risk beyond expected award: technical report

## Decision formulation
Choose a binary vector x over at most 12 candidate applications. Award j has face value A, user-supplied chance p₀, work time h, fee f, deadline week d and payout month t. Exclude ineligible candidates. Require Σ hx ≤ H, Σ fx ≤ Fcap, Σ_{d≤w} hx ≤ w W for each of four weeks, and Σ x ≤ 1 for each explicitly incompatible group. Cumulative capacity is sufficient for preemptible work available initially and ordered earliest-deadline-first. No assumption about actual institution policies is made.

Let latent regime Z∈{-1,+1} have equal probability. Under an expense stress s and probability haircut r, let p=p₀(1−r). Conditional success probability p_Z=p+Zρ min(p,1−p). Conditional on Z the awards are independent. This construction preserves stressed marginals and induces nonnegative covariance between award indicators; ρ is shared-shock intensity, not pairwise Pearson correlation. It is a transparent stress model rather than a fitted joint distribution.

For subset S and realized binary award outcome ω, cash balance at month m is
B_m = initial funding − Σ_{j∈S} f_j + Σ_{j∈S,t_j≤m} A_j ω_j − Σ_{k≤m} stressed expenses_k.
Expenses assume two equal tuition installments, monthly living costs and other fees in month 1. Award payments occur before bills within the month; application fees are paid initially. L(S,ω)=max(0,−B₀,…,−B₁₂) is peak funding deficit. It identifies temporary liquidity needs, not only year-end funding.

The objective is (1−λ) E[L] + λ CVaR_α(L), where CVaR is the probability-weighted average of the highest α fraction of losses, with partial probability mass at the threshold. This differs from clipping an annual expected award. The full discrete probability is the mixture of two product-Bernoulli distributions; no Monte Carlo sampling is used in the solver.

## Algorithms and engineering
A depth-first subset traversal prunes additions violating budget, time, group or deadline constraints. Every remaining leaf is scored exactly. Enumerating outcome masks for a subset of size k has 2^k outcomes; aggregating across all subsets yields Σ choose(n,k)2^k=3^n before feasibility pruning. Outcome scoring includes O(12+k+12k) work and CVaR sorting adds O(k 2^k) per subset, so uncontrolled candidate counts are unacceptable. Bound n at 12 and require explicit Optimize rather than recomputing every keystroke. All policies use the same feasible domain. Annual proxy optimizes expected annual stressed net aid; ranking is greedy by expected stressed net aid per hour; mean-only exactly minimizes E[L]. No claim of global optimality outside the specified finite model.

The HTML build embeds the engine into the interface; numerical logic is independently importable in Node. It provides monthly curves, a probability-weighted bubble distribution, explicit strategy table, application list ordered by due week, validation and scenario export. The local dataset records each assumption and resulting chosen portfolio. No network access or private user data is required.

## Evaluation
The default synthetic case, 50% risk weight and 10% extreme tail:
| Policy | Expected peak USD | Tail average USD | Risk objective USD |
|---|---:|---:|---:|
| Risk-aware | 9,621 | 12,905 | 11,263 |
| Annual proxy | 10,125 | 12,910 | 11,517.5 |
| Density rank | 10,206 | 12,915 | 11,560.5 |
| Mean-only | 9,621 | 12,905 | 11,263 |
| None | 12,900 | 12,900 | 12,900 |

Risk-aware objective is 297.50 lower than density rank and 254.50 lower than annual proxy; neither is actual money saved. Under these parameters mean-only and risk-aware tie, indicating the risk term does not change every decision. The worst-tail average can exceed no applications because application fees are sunk when awards fail.

240 seeded synthetic candidate sets: exact risk objective improved strictly versus annual proxy in 22 cases (mean difference $18.28), density rank in 53 cases ($81.12), mean-only in 5 cases ($1.21); ties in remaining cases. By construction the optimum cannot score worse than a feasible alternative under the same objective. This is an algorithmic and sensitivity experiment, not statistical evidence of real scholarship benefit. All 240 matched a separate bit-mask feasible-subset search using the same evaluator. Independent NumPy probability-matrix calculation verified default portfolio count and optimal expected peak, tail mean and objective. Additional analytic fixtures verify an exactly solvable single award, tail interpolation, late-payment exposure, correlation, weekly deadlines and exclusive groups. The 25-cell risk-weight/shared-shock grid quantifies scenario sensitivity. The eight-panel figure presents complementary grouped-bar, filled-band, bubble, Gantt, strip, heatmap, waterfall and scaling scatter views, all derived from recorded data. Median-of-three scaling on unconstrained 4/6/8/10/12-candidate inputs measures actual Node runtime, not a theoretical speed claim.

## Limits and next validation
No verified award catalog or calibrated chances, cash-flow dates are monthly approximations, no borrowing/interest/FX/tax, compatibility is input not inferred. Conservative exclusive application groups may exclude otherwise valid options. The shared shock is a stylized dependence model. A full user trial, real browser/mobile verification and a review of official payout eligibility are pending. The methodology and experiments were produced with AI assistance and are subject to the participant's review and honest disclosure. No competition account, public repository, or submission has yet been confirmed.
