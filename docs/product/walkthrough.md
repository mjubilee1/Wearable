# ShipCrew clickable demo walkthrough

Status: current implementation as inspected January 1, 2027

## What this demo is

ShipCrew is currently a clickable, stateful release-QA demonstration in `apps/shipcrew`. It illustrates authorized-fixture intake, deterministic mock scoping, buyer and operator approval, voluntary worker availability, an expiring offer, transactional acceptance, a persisted structured report, deterministic mock review, human spot-check, delivery, buyer acceptance or revision, and a simulated ledger.

Everything is a simulation: people and companies are fictional; jobs and histories are seeded; “AI” is deterministic local code with delays; URLs are `.example` or fixture text; prices, developer pay, margin, earnings, and payout status do not represent money. The “automated review” checks checklist completion, note length, and a few unsafe words; it does not inspect code, execute the fixture, scan systems, or validate screenshots. Product access is free. There is no real authentication, organization tenancy, payment, escrow, customer integration, file upload, external AI, arbitrary runner, signed object storage, webhook, outbox, or dispute flow.

## Prerequisites

- Node/pnpm versions compatible with the repository.
- Dependencies installed from the repository root.
- Local writable SQLite database.

From the repository root:

```bash
pnpm install
pnpm --filter shipcrew db:push
pnpm --filter shipcrew db:seed
pnpm --filter shipcrew dev
```

Open `http://localhost:3001`. Do not enter real credentials, secrets, customer links, personal data, or production information.

## Routes and roles

The header role switch writes a `shipcrew_role` cookie and redirects. Pages and Server Actions use that cookie for demo role checks, and client/developer reads are scoped to fixed fixture IDs. These controls prevent accidental cross-role use in the demo; a browser-controlled cookie and fixed IDs are not authentication, organization tenancy, or production authorization.

| Route | Demo role/use |
| --- | --- |
| `/` | Public landing page and fictional example prices |
| `/submit` | Client intake and mock scope generation |
| `/client` | Jobs scoped to fixed fixture client `client_harbor` |
| `/client/jobs/[id]` | Editable quote scope, timeline, DB-backed report artifact, accept/revise delivery |
| `/developer` | Availability, pending offers, and assignments for fixed fixture worker `dev_amina` |
| `/developer/jobs/[id]` | Controlled-fixture card, checklist, persisted QA report, mock copilot, and submission |
| `/review` | Admin sees all submissions; developer sees only `dev_amina` submissions |
| `/review/[id]` | Role-scoped submission and each simulated check result |
| `/admin` | Scope inbox, review queue, status counts, fictional economics, and roster |

Use only fictional local data. The admin role is intentionally global in the demo and there is no organization model.

## Seeded scenarios

Resetting seeds creates:

| ID/title | State | Fictional scenario |
| --- | --- | --- |
| `job_shopify` — Verify checkout address validation before release | Delivered | Controlled checkout fixture; DB-backed QA report; simulated `$120` customer amount, `$65` worker amount, and `PENDING` earning until buyer acceptance |
| `job_wordpress` — Fix broken WordPress contact form | Final check | Passing mock checks; ready for admin approve/reject |
| `job_zapier` — Zapier/API automation | Automated review | Legacy seeded submission with passing checks; this legacy status is not in the current admin queue and cannot advance through the current UI |
| `job_stripe` — Add Stripe checkout | In progress | Some build checklist items complete and a clarification note |
| `job_woo` — Reproduce mobile cart quantity regression | Pending scope review | Buyer-approved controlled-fixture job in the operator inbox |
| `job_calendar` — Fix Google Calendar booking embed | Returned to developer | Incomplete checklist and intentionally unsafe “password” text trigger mock failures |

The seed also creates four fictional developers. Their jobs-completed and pass-rate values are fixture data, not measured performance.

## End-to-end happy path

1. At `/`, note that prices and turnaround copy are illustrative demo copy, not a live offer.
2. Select **Client**, open `/submit`, describe a fictional release flow, optionally name a fixture/staging reference, choose a deadline, and check the authorization confirmation. Select **Draft QA scope**.
3. After about 700 ms, deterministic local logic creates an `AWAITING_QUOTE` job, five checklist items, and an unaccepted `$120/$65` quote (`$180/$95` for mobile/checkout/payment keywords). No LLM is called.
4. On `/client/jobs/[id]`, edit the scope if desired and select **Approve scope for operator review**. The job becomes `PENDING_SCOPE_REVIEW`; no contract or charge is created.
5. Switch to **Admin**. In **Scope and safety inbox**, select **Approve and dispatch**. The job becomes `QUEUED`. If Amina is already online, a 30-minute offer is created; otherwise the job waits for supply.
6. Switch to **Developer**, open `/developer`, and select **Go online** if needed. Going online creates an offer for the oldest eligible queued job, so confirm the new title appears under **Your offers**. Select **Accept offer**. Acceptance conditionally updates both the pending offer and the still-unassigned queued job inside one transaction, creates a `READY` workspace, and redirects to the assignment. It is basic demo race protection, not proof of production concurrency safety.
7. In the assignment, complete all five checklist items. Choose **Severity**, and enter at least 12 characters in **Exact reproduction steps**, **Expected behavior**, **Actual behavior**, and **Buyer-facing summary**, then select **Save report**. Optionally ask the deterministic **Fixture copilot** for a suggestion.
8. Enter a submission summary of at least 24 characters and select **Validate and submit**. The local review waits about 900 ms, creates four heuristic checks, stores a DB-backed `QA_REPORT` artifact, and moves the job to `IN_REVIEW` when all checks pass or `REVIEW_FAILED` otherwise.
9. Inspect `/review/[submission-id]`, then switch to **Admin**. Select **Approve and deliver** in the spot-check queue. The job becomes `DELIVERED`, a simulated payout remains `PENDING`, and an idempotent `WORKER_EARNING_PENDING` ledger row is recorded. No money moves.
10. Switch to **Client**, open the delivered job, inspect the text report, and select **Accept delivery** or provide at least 12 characters and select **Request revision**. Acceptance moves the job to `ACCEPTED`, marks the simulated payout `PAID`, and appends an idempotent released-earning ledger row; revision moves it to `CHANGES_REQUESTED`. Neither action moves money.

## Failure/revision demonstration

- As **Admin**, open `/review` and inspect the seeded `job_calendar` submission to see incomplete-checklist and unsafe-note feedback. The fixed demo worker is Amina, so the role-scoped Developer UI intentionally cannot open Ethan’s seeded assignment.
- Submitting with an incomplete checklist fails the simulated tests/checklist checks.
- Submission notes shorter than 24 characters fail the simulated “AI code review.”
- Notes containing `password`, `api key`, or `secret` fail the simulated “security scan”; this is a string heuristic, not a security product.
- In Admin, reject an `IN_REVIEW` or legacy `FINAL_CHECK` item with feedback. It returns to `REVIEW_FAILED` and adds a failed review-check record.
- Decline a pending offer without penalty, or go offline to revoke pending offers. Expired and already-handled offers are rejected server-side; expiry is not a practical manual demo unless you wait 30 minutes or alter fixture data.
- Request a buyer revision on a delivered report to move it to `CHANGES_REQUESTED`; the assigned worker can edit and resubmit.
- Invalid or stale actions throw an error. The UI has no polished recovery boundary for every Server Action failure.

## Reset

This command destructively replaces only the ShipCrew local demo records—including offers, workspaces, artifacts, revisions, ledger, audit, and analytics rows—with the canonical fixtures:

```bash
pnpm --filter shipcrew db:reset
```

Do not run it against data that must be retained.

## Known gaps and cautions

- SQLite is demo-only. The documented Vercel setup creates data at build time and copies it to `/tmp`; writes may not persist between serverless instances.
- Cookie role switching and fixed actor IDs are demo controls, not authentication or multi-tenant authorization. Admin reads are global; there are no organizations or memberships.
- Client/developer queries and writes are scoped to fixed fixture principals, actions require demo roles, and transitions use a domain guard. These checks are not covered by comprehensive negative authorization tests.
- Offer acceptance uses a transaction and conditional updates, but there is no PostgreSQL concurrency test, idempotency key for commands, unique active-assignment constraint, manual dispatch, reassignment, or durable multi-instance coordination.
- The demo has worker qualification, availability, 30-minute offers, decline/revoke, and assignment-scoped fixture reads. It does not expire rows in a worker, prove customer authorization, or establish a confidential-data boundary.
- A `READY` workspace and structured report are persisted, but no workspace is actually provisioned. The fixture is a static UI card.
- Artifacts are DB-backed text created from the report. There is no upload/download pipeline, object storage, signature/hash, scan, versioning, retention policy, or signed access.
- The task-scoped copilot is a deterministic string response with a small unsafe-word guard. It has no model, retrieval, citations, or tools.
- “Automated review” reads only checklist count and submission-note text.
- Buyer acceptance and in-scope revision are implemented; dispute, cancellation UI, clarification, escalation, and support workflows are not.
- No real payments; displayed margin excludes review, AI, workspace, payment, support, tax, rework, and overhead.
- Seed deadlines are fixed historical dates and may appear overdue.
- Empty/error/offline/provisioning/disputed/canceled states and accessibility verification are incomplete.
- Domain tests cover transitions, offer expiry, report completeness, and prompt-injection patterns. Playwright has one desktop happy-path test and one mobile smoke test covering the landing and submit surfaces. There are no PostgreSQL/concurrency/auth-negative/upload/accessibility or dispute tests.
- Audit and analytics rows are written for major actions, but they lack authenticated actor IDs, before/after state, trace IDs, immutability guarantees, outbox delivery, and production telemetry.
- There are no arbitrary URL fetches, shell/runner, file uploads, payment provider, webhooks, or outbox.
- No independent security review has been completed.
- Production/external pilot use is unsafe until the [Phase 1 gates](phase-1-plan.md) pass, including PostgreSQL, real authentication/authorization, isolation, tests, and independent review.

## Related documents

[PRD](prd.md) · [Phase 1 plan](phase-1-plan.md) · [Thesis](thesis.md) · [Business model](../business/model.md)
