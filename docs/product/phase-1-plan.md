# ShipCrew Phase 1 plan

Status: implementation in progress; external-pilot gates remain proposed and unmet
Last updated: January 1, 2027

## Objective

Turn the existing Next.js clickable demo into a trustworthy internal vertical slice for one bounded release-QA/bug-reproduction workflow. Preserve the current modular-monolith direction: one Next.js App Router application, server actions/server-rendered routes, Prisma, and explicit domain modules. Do not introduce microservices or the founding specification's suggested .NET service merely for architectural symmetry.

The slice remains free to access and uses simulated fixed-price work economics. It must not charge, pay, contact external systems, run arbitrary code, or expose customer data. All production and external-provider paths default off.

## Current foundation

`apps/shipcrew` now has a public landing page, demo-role-gated buyer/worker/admin pages, client-excluding review detail, fixed-principal scoped client/developer queries, a release-QA intake, buyer and operator approvals, qualification and voluntary availability, expiring offers with decline/revoke, conditional transactional offer acceptance, a persisted workspace/report, DB-backed text artifacts, a deterministic mock copilot and review, human approval/rejection, buyer acceptance/revision, simulated payout/ledger records, audit/analytics events, domain tests, and Playwright happy-path/mobile tests.

These are internal fixture controls, not production controls. The role cookie is browser-controlled and there is no real authentication, organization membership, or tenant model. SQLite and the Vercel `/tmp` copy are demo-only. The workspace is not provisioned, artifacts are database text rather than signed object storage, review checks are note/checklist heuristics, and there is no arbitrary runner, upload pipeline, payment provider, webhook, outbox, dispute flow, production telemetry, or independent security review.

## Implementation status at this checkpoint

| Gate | Current evidence | Remaining before exit |
| --- | --- | --- |
| 0 — truth and safety | UI labels simulated money/checks; role/action guards; explicit transitions and unit tests; demo role switch disabled in production unless `SHIPCREW_DEMO_MODE=true` | Complete safe-default flag matrix, authenticated policy inventory, and recorded review evidence |
| 1 — domain and persistence | Offer/workspace/artifact/revision/ledger/audit/analytics models; conditional acceptance transaction; idempotent ledger keys | Organizations/memberships, versioned orders, unique assignment constraints, minor-unit money, outbox, PostgreSQL and concurrency/isolation tests |
| 2 — intake and dispatch | QA intake, authorization confirmation, buyer/operator approval, qualified online supply, expiring offer, decline/revoke | Structured risk/clarification, manual dispatch, expiry processing, reassignment, no-supply/duplicate/expiry browser coverage |
| 3 — workspace and evidence | Persisted report/save-resume, checklist, static controlled fixture, DB text artifact, deterministic copilot | Provisioner/runner interface, validated storage, artifact ACL/version/hash, failure/retry/cleanup and malicious-path tests |
| 4 — review and economics | Heuristic checks, human gate, buyer evidence view, acceptance/revision, append-style simulated ledger | Real fixture checks, independent reviewer identity, dispute, complete revision E2E, outbox/idempotent command processing |
| 5 — quality and internal release | Domain tests and Playwright happy-path/mobile smoke tests | Integration/auth/concurrency/a11y/adversarial suites, observability, runbooks, recorded full command evidence |
| 6 — external pilot | No gate evidence | All controls below, legal/operational review, independent security review, and explicit authorization |

## Architecture approach

Keep a modular monolith and split code by domain inside ShipCrew:

- identity/organizations and development-session adapter
- intake/catalog and quote policy
- marketplace/availability/offers/assignment
- workspace/artifacts and `WorkspaceProvisioner` boundary
- delivery/review/revision/dispute
- simulated ledger
- audit/outbox/analytics

Server actions should become thin adapters over typed application services. Domain services own authorization, validation, transitions, and transactions. Prisma repositories may remain in-process. UI reads use scoped query services. Background side effects use a transactional outbox with an in-process development worker initially. The mock AI and fixture workspace remain providers behind typed interfaces.

## Gates and work packages

### Gate 0 — truth and safety baseline

- Align UI copy with the [PRD truth table](prd.md): free demo; simulated amounts, checks, users, work, earnings, and payouts.
- Add environment flags whose safe defaults disable external AI, arbitrary targets, outbound workspaces, public role switching, and real payments.
- Inventory every route/action and define role, tenant, assignment, and state policy.
- Establish explicit supported state machines and transition tests.

Exit: a reviewer cannot reasonably mistake demo records for transactions or evidence, and unsafe capabilities are absent/off.

### Gate 1 — domain and persistence

- Introduce organization, membership, work-order/criteria versions, qualification, availability session, offer, assignment, workspace, artifact metadata, review/revision, simulated ledger, audit, and outbox concepts.
- Store money as integer minor units with currency and distinguish customer amount, worker amount, costs, and contribution.
- Make assignment acceptance transactional with unique constraints/idempotency.
- Keep SQLite for local demo while developing migrations.
- **Migrate to PostgreSQL before any external pilot.** Use reviewed migrations, seed isolation, indexes, backup/restore exercise, and migration rollback procedure. No external pilot runs on SQLite or ephemeral Vercel `/tmp`.

Exit: concurrency and authorization integration tests prove isolation, valid transitions, idempotency, and at-most-one assignment; PostgreSQL is the tested pilot datastore.

### Gate 2 — bounded intake and dispatch

- Replace generic demo intake on the pilot path with one release-QA template.
- Require authorized target/fixture, explicit exclusions, acceptance criteria, risk questions, and clarification.
- Generate a typed fixture-assisted scope draft; apply deterministic simulated pricing; require buyer and operator approval.
- Add worker qualification, explicit online/offline sessions, compatible expiring offers, decline/revoke, and manual operator dispatch.

Exit: buyer-to-accepted-assignment E2E passes, including missing context, no supply, expired offer, decline, duplicate accept, and offline behavior.

### Gate 3 — controlled workspace and evidence

- Implement `WorkspaceProvisioner`/runner interfaces with only a controlled local fixture provider.
- Add persisted structured QA report, issue reproduction fields, acceptance checklist, save/resume, artifact metadata and validated local development storage.
- Add a task-scoped deterministic mock copilot with schema validation, citations to permitted task resources, redaction, limits, and action audit.
- Add provisioning/loading/failure/retry, escalation, cancellation, and cleanup paths.
- Do not add arbitrary URLs, shell, repository installs, production credentials, unrestricted network, or an open proxy.

Exit: a worker can create, save, resume, validate, and submit a complete fixture report; unauthorized artifacts and malicious paths fail tests.

### Gate 4 — review, delivery, and simulated economics

- Run deterministic fixture checks and show their source; treat current note heuristics only as demo behavior, not quality verification.
- Add independent reviewer decision, reasoned revision request, resubmission, buyer evidence view, acceptance, and dispute.
- Record append-only simulated quote/adjustment/payout events. Never mark them as real payment or escrow.
- Add immutable audit events and idempotent outbox processing.

Exit: happy path and revision path pass browser E2E; duplicate processing produces no duplicate assignment, delivery, or ledger event.

### Gate 5 — quality and internal release

- Unit-test domain policies and pricing; integration-test PostgreSQL transactions, scoped access, uploads, state transitions, and outbox; browser-test buyer/worker/operator/reviewer flows.
- Verify keyboard navigation, focus, status announcements, errors, 200% zoom, reduced motion, narrow/mobile layouts, and long content.
- Add structured logs/trace IDs, rate/size/time limits, health signals, privacy-minimized analytics, retention/deletion behavior, and incident/runbook documentation.
- Record exact build, lint, typecheck, test, accessibility, restore, and adversarial-test results.

Exit: all Phase 1 [acceptance criteria](prd.md#acceptance-criteria-for-phase-1) pass for an internal fixture demo.

### Gate 6 — external pilot readiness (separate authorization)

No external pilot until:

- PostgreSQL, real authentication, organization onboarding, and assignment ACLs are independently reviewed.
- A hardened isolated browser/runner provider has deny-by-default egress, ephemeral scoped credentials, quotas/timeouts, read-only bases, output scanning, clean teardown, threat model, and adversarial tests.
- Monitoring, incident response, support, consent, data deletion, and reviewer operations are exercised.
- Legal/labor/tax/privacy/IP/payment/accounting requirements are reviewed by qualified advisers.
- Payment provider remains test mode until a separate live-money approval.
- Real buyer evidence supports the chosen service and pilot terms.
- An independent security review has no unresolved launch-blocking findings.

Exit: a named owner records each gate's evidence and explicitly authorizes a limited pilot. Shipping code or deploying a demo does not satisfy this gate.

## Delivery order

Implement thin vertical increments: scoped policy → domain transaction → route/action → UI states → tests → instrumentation. Keep current seeded journeys available as labeled demo fixtures while adding the narrower QA pilot fixture. Avoid speculative subscriptions, catalog expansion, native apps, arbitrary execution, or service extraction.

## Stage metrics

Engineering gates use test and operational evidence, not seed data. Business gates use only real consented observations recorded in [validation](../business/validation.md). Do not count fixture jobs, simulated dollars, or seeded pass rates.

## Related documents

[Thesis](thesis.md) · [PRD](prd.md) · [Walkthrough](walkthrough.md) · [Business model](../business/model.md) · [Validation](../business/validation.md)
