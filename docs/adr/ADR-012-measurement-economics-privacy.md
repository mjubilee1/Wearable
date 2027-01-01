# Title

Measurement, economics, and privacy

## Status

Proposed

## Date

2027-01-01

## Context

ShipCrew must learn whether bounded jobs produce useful outcomes at sustainable cost. Raw activity, terminal surveillance, or indiscriminate prompt and artifact retention would create privacy risk without necessarily answering that question. Simulated prices and ledger entries are not proof of real unit economics.

## Decision

Define a minimal event and metric catalog tied to explicit product questions. Measure funnel completion, scope changes, cycle time, reproduction success, review outcomes, remediation, client acceptance, compute and reviewer cost, and simulated contribution margin. Separate operational events from analytics, minimize identifiers and payloads, apply retention limits and access controls, and report aggregates only when cohorts are sufficiently large. Document metric definitions and exclusions.

## Alternatives

- **Collect everything for future analysis:** rejected because speculative data collection increases privacy and security exposure.
- **No measurement:** rejected because quality and economics decisions would rely on anecdotes.
- **Developer activity surveillance:** rejected because keystrokes, screenshots, or continuous terminal capture are disproportionate proxies for outcomes.
- **Revenue or gross margin alone:** rejected because test-mode amounts and unmeasured quality cannot establish sustainable economics.

## Consequences

- **Benefits:** decision-focused learning, lower data exposure, explainable economics, and clearer quality tradeoffs.
- **Costs and risks:** minimization limits later analysis; small samples create uncertainty; event instrumentation and cost allocation can be wrong or incomplete.

## Security

Do not place secrets, source content, raw prompts, or unrestricted terminal output in analytics. Apply tenant separation, least-privilege access, encryption, deletion, and audit controls. Privacy and security review are required before external instrumentation; none is claimed complete here.

## Validation

Planned validation includes an event-schema review, synthetic end-to-end traces, metric reconciliation against workflow and test ledger records, retention and deletion tests, access tests, missing-data checks, and user-facing privacy review. Initial economics remain hypotheses until representative completed jobs exist.

## Revisit trigger

Revisit when real payments begin, metric definitions drive compensation or assignment, cohort sizes support stronger inference, new analytics vendors are proposed, or legal and privacy requirements change.
