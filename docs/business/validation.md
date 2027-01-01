# ShipCrew validation plan and evidence ledger

Status: empty evidence ledger; no results recorded
Last updated: January 1, 2027

## Evidence policy

This document contains no claimed interviews, customers, pipeline, pilots, assignments, revenue, payments, conversion, testimonials, or performance results. Seeded users/jobs and simulated amounts in the clickable demo are excluded from evidence.

Record only traceable, consented observations. Separate what a participant did recently from opinions about a hypothetical product. Redact personal/confidential data, link to an access-controlled source, identify sample and method limitations, and preserve disconfirming evidence. Never convert a target, plan, synthetic usability session, verbal compliment, letter of intent, or demo click into revenue or validated demand.

## Hypothesis register

| ID | Hypothesis | Falsification signal | Decision threshold | Status |
| --- | --- | --- | --- | --- |
| H1 | Small software teams have recurring bounded release-QA work whose coordination cost is material. | Recent examples are rare or handled satisfactorily at low cost. | Define after first five discovery sessions. | Untested |
| H2 | Buyers will pay a fixed price for a verified outcome. | Interest disappears when asked for a concrete paid commitment. | Three independently contracted paid pilots before scaling. | Untested |
| H3 | One task contract can be scoped and accepted consistently. | High clarification, dispute, or out-of-scope rate. | Set after dry runs; revise from observed distribution. | Untested |
| H4 | Qualified early-career workers can deliver with fair effective pay. | Quality requires excessive unpaid time or senior intervention. | Set pay floor and quality target before paid pilot with advisers. | Untested |
| H5 | Independent review and rework fit viable contribution. | Majority of tasks are contribution-negative after all direct costs. | Positive contribution on majority at graduation gate. | Untested |
| H6 | Buyers repeat after a successful delivery. | Buyers do not bring a second suitable task. | At least two repeat buyers among pilot graduation targets. | Untested |
| H7 | Controlled access can support the work safely. | Required access cannot be isolated or serious incidents remain unresolved. | Zero unresolved serious safety/privacy incidents. | Untested |

Thresholds labeled “define” are intentionally unset; choose them before viewing outcome data to reduce hindsight bias.

## Empty evidence ledger

Add one row per evidence item. The blank row is a template, not a result.

| Evidence ID/date | Hypothesis | Participant/sample | Method and recent behavior examined | Verifiable observation | Source/consent | Limitations/bias | Confidence | Decision/owner/date |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| _TBD_ | _H#_ | _TBD_ | _TBD_ | _TBD_ | _Restricted link + consent basis_ | _TBD_ | _Low/medium/high_ | _TBD_ |

## Empty experiment log

| Experiment ID | Pre-registered question | Sample/recruiting | Procedure | Primary measure | Guardrail | Stop rule | Planned decision | Status/results |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| _TBD_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | Planned; no results |

## Planned experiments

### E1 — buyer problem discovery

- Recruit 10–15 technical founders, engineering managers, or small-team technical owners without implying they are customers.
- Ask for the last two relevant QA/reproduction tasks: trigger, delay, labor, handoffs, current alternative, failure cost, access constraints, budget authority, and outcome.
- Primary output: coded recent-behavior evidence supporting or weakening H1; no product pitch until the behavior section ends.
- Guardrail: do not record confidential system details; compensate research participation separately if offered.

### E2 — worker constraints and fairness discovery

- Recruit 10 prospective workers representative of the intended qualification band.
- Review recent work-seeking behavior, skill evidence, availability, access/safety boundaries, revision burden, desired support, payment timing, and minimum acceptable effective compensation.
- Primary output: constraints for task design and a pre-pilot fair-pay policy; no guaranteed-work claim.

### E3 — task-contract dry runs

- Use synthetic fixtures only. Have operators independently scope the same release-QA requests and reviewers independently score the resulting evidence.
- Measure clarification count, scope agreement, criterion agreement, review agreement, completion time, and failure modes.
- Gate: define acceptable agreement and escalation thresholds before scoring the final validation set.
- This tests process consistency, not willingness to pay or production security.

### E4 — buyer usability and comprehension

- Give prospective buyers a synthetic intake-to-quote task.
- Measure task completion, time, errors, questions, and whether participants correctly identify scope, exclusions, simulated price, revision policy, and that no payment occurred.
- Stop and correct copy if users mistake demo acceptance for a charge or real service order.

### E5 — worker usability and comprehension

- Use a fixture offer and controlled workspace.
- Measure completion, errors, escalation, evidence quality, and comprehension of voluntary acceptance, simulated compensation, scope, data policy, and mock AI/checks.
- Include keyboard-only and assistive-technology participants where feasible; do not infer accessibility from non-disabled participants.

### E6 — paid concierge pilots

- Begin only after technical, legal, labor, privacy, security, payment, support, and accounting gates are explicitly passed.
- Sell three manually approved release-QA pilots before automating dispatch or recruiting at scale.
- Use real contracts and payment rails approved for the arrangement; do not represent provider authorization as escrow unless legally and technically true.
- Measure full buyer/worker/operator/reviewer effort, accepted delivery, revisions, incidents, costs, contribution, effective pay, and repeat intent/behavior.

### E7 — repeatability cohort

- After three safe pilots, continue toward 10–20 assignments in the same task category.
- Evaluate on-time accepted delivery, first-review pass, revision/dispute, fair effective pay, contribution, repeat purchase, and incident rate.
- Do not pool unlike task types to manufacture favorable averages.

## Decision log template

| Date | Gate | Evidence IDs considered | Decision | Rationale including contrary evidence | Owner | Revisit trigger |
| --- | --- | --- | --- | --- | --- | --- |
| _TBD_ | _TBD_ | _TBD_ | _Proceed/pivot/pause/stop_ | _TBD_ | _TBD_ | _TBD_ |

## Metrics handling

- Use denominators and raw counts; small samples do not justify broad percentages.
- Mark missing data and protocol deviations.
- Track GMV, recognized revenue, cash, payouts, direct cost, and contribution separately.
- Exclude free research, discounts, founder labor, synthetic work, and demo records from paid-demand claims; still include attributable labor/cost when analyzing economics.
- Publish no participant quote without permission and context.

## Related documents

[Business model](model.md) · [Thesis](../product/thesis.md) · [PRD](../product/prd.md) · [Phase 1 plan](../product/phase-1-plan.md)
