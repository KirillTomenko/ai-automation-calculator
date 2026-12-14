# Change history

| Version | Change |
|---|---|
| 0.5.0 | Added avoided monthly spending, separate cash impact and combined gross and net benefits. Zero avoided spending preserves v0.4.1 results and exact BigInt arithmetic. |
| 0.4.1 | Explicit signed intervals for all nonzero monetary results below one kopeck, including half-kopeck values. Added the payback precision note and browser regressions. |
| 0.4 | Exact decimal decisions for monthly net, payback and annual effects. Includes bilingual documentation, offline browser tests and refreshed screenshots. |
| 0.3 | Annual Report styling, responsive layout, local branding and numbered sections. |
| 0.2 | First-year labour and financial estimates including implementation costs. |
| 0.1 | Monthly labour and cost estimates, payback, input validation and reset. |
## v0.5.0 · 14 December 2026

All six manual acceptance scenarios passed. The new field defaults to zero on reset. Avoid double counting by excluding labour already valued as released time. Cash payback uses only actual spending reductions net of running costs. Economic payback also values staff capacity. The annual estimate assumes twelve steady months without ramp-up or discounting.

Updated the [worked example](README.md), [method](docs/method.md), screenshots and [offline tests](docs/testing.md). Archived v0.4.1 under `versions/`.
