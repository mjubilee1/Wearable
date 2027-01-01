# ShipCrew product requirements

Status: target requirements with current-demo truth called out
Last updated: January 1, 2027

## Product definition

ShipCrew is a proposed managed-outcomes service for bounded software work. Phase 1 targets release QA and bug reproduction: a buyer submits an authorized fixture or staging target, an operator confirms scope, a qualified worker performs structured work, review verifies evidence, and the buyer receives a deliverable.

The current app is a free clickable demo. All quotes, prices, margins, developer pay, payouts, AI operations, review checks, users, companies, and jobs are fictional or simulated. It does not charge or pay anyone.

## Personas

- **Buyer — technical owner:** needs a bounded result without recruiting or managing a contractor; must provide authorized resources and approve scope.
- **Worker — task-qualified early-career practitioner:** wants transparent, voluntary assignments, useful support, fair compensation, and verified experience.
- **Operator/scoper:** validates authorization, safety, suitability, scope, quote, supply, and exceptions.
- **Independent reviewer:** evaluates evidence against explicit criteria and can request in-scope revision.
- **Support/risk administrator:** handles access, disputes, cancellation, privacy requests, and audit review.

## Scope

### Phase 1 target

- Development-only role switching and seeded scenarios.
- Buyer intake, structured draft, clarification, editable quote, and explicit approval.
- Operator scope/safety approval and manual dispatch.
- Worker qualification, availability, offer, decline/expiry/revoke, and atomic acceptance.
- Controlled fixture workspace, persisted notes/evidence, deterministic fixture checks, mock copilot, submission, review, revision, delivery, and buyer acceptance.
- Simulated quote/ledger/payout events that cannot move money.
- Assignment-scoped artifacts and audit events.
- Empty, loading, failure, canceled, expired, disputed, and no-supply paths.
- Event instrumentation sufficient to measure a consented pilot later.

### Non-goals

- Real payments, payouts, escrow, invoices, tax handling, KYC, or revenue recognition.
- Production deployment, live customer onboarding, or public role switching.
- Arbitrary customer URLs, repositories, commands, credentials, or unrestricted network.
- Open bidding, worker scraping, guaranteed work or income, opaque ranking, surveillance, or automatic penalties.
- Unbounded feature development, regulated professional work, production changes, auto-merge, or auto-deploy.
- AI-only scope, review, or delivery approval.
- Subscriptions, “unlimited” work, additional service verticals, or a native mobile app.

## User journeys

### Buyer

1. Start an intake and provide desired outcome, current tools, authorized target, deadline, and acceptance context.
2. Receive a clearly labeled AI/mock-assisted draft. Resolve missing information rather than allowing invented assumptions.
3. Edit and approve scope, exclusions, criteria, price simulation, and delivery range.
4. Track Submitted → Needs clarification/Scoped → Queued → Assigned → In progress → In review → Delivered/Changes required.
5. Review evidence and notes; accept, request an in-scope revision, or open a dispute.

### Worker

1. View qualification and data/pay terms; explicitly start an availability session.
2. Receive only compatible, operator-approved offers with summary, requirements, simulated compensation, effort range, deadline, and expiry.
3. Decline without penalty or atomically accept.
4. Enter a controlled workspace, follow scope and checklist, save evidence, use the labeled mock copilot, and escalate blockers.
5. Validate and submit; respond to revision requests; see simulated ledger status separately from work status.

### Operator/reviewer

1. Verify buyer authorization, permitted scope, sensitive-data constraints, criteria, and simulated economics.
2. Approve queueing and manually select suitable available supply.
3. Monitor provisioning and assignment; reassign only with an auditable reason.
4. Review objective checks and evidence; approve or request bounded revision.
5. Resolve cancellation/dispute and retain a complete audit trail.

## State and error requirements

- State transitions are explicit, server-authorized, idempotent, and rejected when stale or invalid.
- Offer acceptance cannot double-assign; expiry, decline, revoke, reassignment, and retry are first-class states.
- Work order, offer, assignment, workspace, review, and simulated payment state remain separate.
- Every async surface provides loading, success, empty, retryable failure, terminal failure, and support/escalation behavior.
- Required scenarios include no qualified worker, offline worker, expired offer, provisioning failure, AI/provider timeout, upload rejection, failed deterministic check, revision, cancellation, dispute, unauthorized access, and duplicate submission.
- Errors preserve entered data where safe, identify what the user can do next, avoid leaking tenant data, and carry a trace identifier for support.
- Going offline stops new offers but does not abandon an accepted assignment.

## Accessibility requirements

- Meet WCAG 2.2 AA for supported journeys: keyboard access, visible focus, semantic landmarks, labels/instructions, contrast, status text not color alone, and meaningful error association.
- Announce async state changes and validation errors to assistive technology.
- Preserve operation at 200% zoom and narrow mobile widths without clipped controls or horizontal page scrolling.
- Honor reduced motion; avoid forced timers and motion-dependent meaning.
- Use plain language, descriptive actions, accessible tables, and non-placeholder labels.

## Functional requirements

1. **Identity and tenancy:** authenticated users have explicit memberships and roles; development role switching is unavailable outside development.
2. **Intake:** validate inputs and authorized target; produce a schema-valid draft; persist versions and clarifications.
3. **Pricing:** calculate simulated totals server-side from versioned deterministic rules; label every amount as demo/simulated until live billing is separately authorized.
4. **Approval:** require buyer and operator approval before queueing; material scope changes create a new version.
5. **Qualification and availability:** match required competencies and permissions only among voluntary, unexpired sessions with declared capacity.
6. **Dispatch:** create expiring offers and guarantee at most one active assignment per work order through database constraints/transactions.
7. **Workspace:** provision only the controlled fixture; persist structured report, evidence metadata, checklist, notes, and versions.
8. **AI boundary:** default to deterministic fixtures; validate typed output, constrain tools/context, log actions, redact secrets, and require approval for consequential proposals.
9. **Artifacts:** authorize by tenant and assignment; validate type, size, path, malicious content, retention, and download scope.
10. **Submission and quality:** block incomplete submissions; run deterministic checks; present source evidence; permit reviewer approval or reasoned revision.
11. **Delivery:** buyer can inspect final evidence and record acceptance, revision, or dispute without an AI auto-accept.
12. **Ledger:** record immutable simulated quote, adjustment, and payout events; no payment-provider call exists in Phase 1.
13. **Audit/analytics:** capture actor, action, entity, prior/new state, timestamp, reason, and trace ID with privacy-minimized product events.
14. **Support:** expose escalation for access, safety, scope, review, and dispute issues.

## Nonfunctional requirements

- PostgreSQL is required before any external pilot; SQLite remains local-demo only.
- All authorization and state invariants are server-side and covered by negative integration tests.
- Encrypt transport; keep secrets server-side; production flags and external providers default off.
- Define retention/deletion for artifacts, prompts, audit data, and eligible worker contributions.
- Use transactional writes and an outbox for external side effects; consumers and webhooks are idempotent.
- Establish measured performance targets before pilot. Initial engineering budgets to verify locally: primary server response p95 under 500 ms excluding intentional fixture delays; save acknowledgement under 1 s; no data loss on safe retry.
- Structured logs omit secrets and sensitive artifact bodies; health, errors, queue age, and state-transition failures are observable.
- Backup/restore, migration rollback, rate limits, upload limits, timeout/cancellation, dependency scanning, and incident procedures must be tested before external use.

## Acceptance criteria for Phase 1

The bullets below are exit criteria, not claims of completion. At the January 1, 2027 checkpoint, the fixture happy path is implemented and browser-tested, while the full Phase 1 gate is **not accepted**: structured clarification/risk intake beyond editable scope text, organization tenancy, production authentication, PostgreSQL concurrency evidence, real artifact storage, dispute, outbox, comprehensive negative authorization tests, accessibility verification, and independent security review remain missing. The current operator UI can approve and dispatch, but cannot reject or cancel an unsafe scope.

- A buyer can create, clarify, edit, approve, and track a bounded QA work order.
- An operator can stop unsafe/unauthorized work and approve valid work for dispatch.
- Only a qualified, online worker can receive the offer; accept is race-safe and decline has no penalty.
- The worker can save and resume a fixture report with evidence, use a clearly labeled mock copilot, validate, and submit.
- Objective checks and human review can approve or request a revision; the buyer can inspect the resulting evidence.
- Simulated monetary records are visibly labeled and no network path can charge or pay.
- Cross-tenant reads/writes, invalid transitions, duplicate accepts, expired offers, malicious paths, prompt injection, duplicate side effects, and unapproved actions fail in automated tests.
- Core journeys pass keyboard and screen-reader smoke tests and responsive inspection.
- Build, lint, typecheck, unit, integration, and browser E2E results are recorded with any skips.
- Production-facing features remain off by default and external pilot cannot start until the [Phase 1 gates](phase-1-plan.md) pass.

## Metrics

No baseline currently exists. Demo seed counts are excluded.

- Demand: qualified intakes, scope-approval rate, paid-pilot conversion, repeat buyers.
- Fulfillment: time to approved scope, offer acceptance, time to match, on-time accepted delivery.
- Quality: first-review pass, revision rate, buyer acceptance, escaped defects, disputes.
- Worker: total effort including revisions/training, effective pay, decline rate, idle time, assignment distribution, support incidents.
- Economics: GMV, recognized revenue, payouts, reviewer cost, AI/workspace/payment/support/rework cost, contribution—tracked separately.
- Safety/reliability: unauthorized-access attempts, serious incidents, provisioning failures, duplicate transitions, restore success.

North-star candidate after real payments exist: verified paid work completed successfully per active buyer per month, balanced against repeat demand, fair worker outcomes, quality, and contribution margin.

## Current versus target truth

| Area | Current clickable demo | Phase 1 target |
| --- | --- | --- |
| Access | Free local/demo access | Still free product/demo access; separately contracted pilot only after gates |
| Money | Integer quote/pay/payout records; no transaction | Explicit simulated immutable ledger; still no real money |
| Identity | Cookie-selected demo role; role checks; fixed client/developer IDs | Real authenticated session plus server-enforced user/org/assignment policy |
| Tenancy | Client/developer list and detail queries scope to fixed fixture IDs; admin is global; no organizations | Strict tenant and assignment isolation with negative tests |
| Intake | Release-QA request/tools/reference/date, authorization checkbox, editable mock scope, buyer and operator approval | Versioned structured QA intake, risk questions, clarification, and authorization evidence |
| Catalog | New intake is bounded release QA; legacy broad examples remain seeded | One bounded release-QA/bug-reproduction template |
| Dispatch | Seeded qualification, voluntary availability, 30-minute offer, decline/revoke, transactional conditional accept | Manual dispatch, durable expiry/reassignment, unique constraints and PostgreSQL concurrency proof |
| Workspace | Static controlled-fixture card, persisted report/checklist, save/resume, DB text artifact | Provisioned controlled fixture, validated evidence storage, versions, escalation, recovery |
| AI | Delayed deterministic scope/review plus deterministic task copilot; major actions audited | Typed provider boundary, constrained context/tools, schemas, citations, redaction, limits |
| Review | Note heuristics and checklist state simulate four checks | Deterministic fixture checks plus independent human review |
| Artifacts | Assignment-linked QA report content stored in SQLite and rendered to the client; no files, hashes, signed access, or object storage | Validated assignment-scoped artifact lifecycle |
| Delivery | Human admin gate; buyer can inspect the text report and accept or request revision; no dispute | Complete evidence, revision/resubmission, cancellation, and dispute paths |
| Audit/analytics | Major actions append audit and analytics rows with role/action/job metadata | Authenticated actor, before/after state, reason, trace ID, immutability and outbox |
| Data | Prisma + SQLite; serverless writes may not persist | PostgreSQL before external pilot, migrations, backup/restore |
| Tests/ops | Domain unit tests; Playwright happy path and narrow-width smoke tests; no production readiness evidence | Domain/auth/concurrency integration and comprehensive E2E/a11y tests, observability and incident readiness |
| Production | Demo can be built/deployed but is not pilot-ready | Production/external providers off until security and readiness gates pass |

## Related documents

[Thesis](thesis.md) · [Phase 1 plan](phase-1-plan.md) · [Walkthrough](walkthrough.md) · [Business model](../business/model.md) · [Validation](../business/validation.md)
