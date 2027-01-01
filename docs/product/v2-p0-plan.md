# ShipCrew v2 P0 implementation plan

## Product boundary

ShipCrew sells managed, verifiable work outcomes. The first and only paid-pilot candidate is engineering release QA. Accounting operations and business operations remain synthetic demonstrations and are not purchasable. “AI workforce” describes enabling technology, not the customer promise.

The current application remains a fixture-backed validation environment. Prices, worker earnings, demand, turnaround, and margins are hypotheses until measured in authorized external pilots. No live payment, production access, or autonomous consequential action is enabled.

## P0 outcomes

1. A versioned catalog records disciplines, service templates, acceptance criteria, economics, review policy, and workspace adapter.
2. Worker eligibility is discipline- and template-specific, based on tier, current qualification, and a voluntary availability session.
3. Dispatch is deterministic, policy-versioned, operator-approved, and auditable. Every candidate receives persisted reason codes and a score breakdown.
4. Every required criterion has evidence. A reviewer who is not the submitting worker makes the final quality decision.
5. Buyers can see whether a deliverable received independent review.
6. Existing release-QA intake, execution, revision, acceptance, and simulated-ledger behavior remains operational.

## Incremental delivery

### Implemented in this increment

- Catalog, worker profile, qualification, availability, dispatch, criterion evidence, and independent-review data model.
- Seeded engineering paid-pilot candidate plus accounting and business-operations synthetic demos.
- Pure deterministic eligibility and dispatch policy with reason-code tests.
- Operator dispatch evaluation and persisted candidate decisions.
- Revalidation when a worker accepts an offer.
- Criterion evidence generated with submissions and enforced before reviewer approval.
- Dedicated reviewer role and review queue.
- Catalog, worker milestones, dispatch rationale, and review state surfaced in the UI.

### Next P0 increments

- Replace demo-cookie identities with authenticated users, tenant membership, and server-enforced resource authorization.
- Move durable environments to PostgreSQL with reviewed migrations, backups, restore drills, and an outbox worker.
- Add idempotency keys and concurrency tests to every consequential transition.
- Replace fixture workspaces with isolated, allowlisted runners and signed artifact manifests.
- Integrate payment authorization and payout providers behind test-mode adapters only after approval gates.
- Add operational dashboards, alerts, retention jobs, and deletion workflows.
- Run structured buyer and worker validation without fabricating interviews, demand, or economics.

## Release gates

No external pilot until the threat model’s P0 controls, PostgreSQL durability, tenant isolation, idempotent workflows, audit export, incident runbooks, accessibility checks, and reviewer calibration have passed. Production-facing flags default off.

## Commercial validation

Validate one question at a time: do buyers pay for a bounded release-QA outcome; can qualified workers complete it safely; does independent review produce an accepted result; and does measured contribution margin remain positive after worker, reviewer, compute, support, refund, and payment costs? Simulated records are instrumentation checks, not market evidence.
