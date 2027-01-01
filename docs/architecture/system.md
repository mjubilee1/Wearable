# ShipCrew system architecture

Status: Current-state record and target evolution
Last updated: 2027-01-01
Applies to: `apps/shipcrew`

## Purpose and scope

ShipCrew is a clickable release-QA demonstration. A client submits an authorized fixture request, deterministic logic produces a scope and quote, an operator approves dispatch, a qualified online worker accepts an expiring offer, the worker saves a structured report, mock checks evaluate it, an admin performs a final spot-check, and the client accepts or requests revision.

This document distinguishes:

- **Current**: behavior present in `apps/shipcrew` now.
- **Target**: the minimum architecture required before an external pilot.
- **Future**: design boundaries that are intentionally not enabled.

ShipCrew is the product name and remains unchanged. This document does not claim production readiness, a completed security review, real AI, real payment processing, or a secure execution sandbox.

## Architecture principles

1. Keep a TypeScript modular monolith until measured scale or isolation needs justify a split.
2. Keep consequential decisions on the server and require explicit human approval.
3. Treat browser input, customer content, linked pages, model output, and runner output as untrusted.
4. Separate work state, money state, and execution state.
5. Make tenant and assignment ownership explicit in every data access.
6. Prefer deterministic rules and database constraints for authorization, state transitions, pricing, assignment, and idempotency.
7. Keep production-capable integrations off by default.
8. Evolve the current Next.js application; do not introduce a .NET service.

## Current system boundary

```mermaid
flowchart LR
  subgraph U["Untrusted user environment"]
    B["Browser<br/>client, developer, admin demo roles"]
  end

  subgraph SC["ShipCrew application boundary: apps/shipcrew"]
    UI["Next.js 16 App Router<br/>React 19 server-rendered pages"]
    SA["Server Actions<br/>src/lib/actions.ts"]
    Q["Role-scoped fixture reads<br/>Prisma in pages and src/lib/queries.ts"]
    MOCK["Deterministic mock AI<br/>src/lib/ai.ts"]
    SESSION["Demo role cookie<br/>src/lib/session.ts"]
    ORM["Prisma Client 6"]
  end

  subgraph DATA["Local fixture data boundary"]
    DB[("SQLite<br/>prisma/dev.db or /tmp/shipcrew.db")]
    SEED["prisma/seed.ts<br/>fictional fixture records"]
  end

  B -->|"HTTP, forms, role cookie"| UI
  UI --> SA
  UI --> Q
  UI --> SESSION
  SA --> MOCK
  SA --> ORM
  Q --> ORM
  ORM --> DB
  SEED --> DB
```

The browser is outside the trusted application boundary. Current pages/actions enforce demo roles and fixed-principal client/developer scope, but the role cookie is browser-controlled and is not authentication or a production authorization credential. SQLite is fixture storage, not a durable multi-instance database. On Vercel, the seeded database is copied to `/tmp`; writes are instance-local and non-durable.

## Current runtime and deployment

| Concern | Current fact |
| --- | --- |
| Application | Next.js `16.5.3`, App Router, React `19.2.3`, TypeScript |
| UI | Server Components by default, Tailwind CSS 4, local shadcn-style components |
| Commands | Server Actions in `src/lib/actions.ts`; no separate HTTP API |
| Reads | Prisma calls in route components plus `src/lib/queries.ts` |
| Persistence | Prisma `6.16.2` with SQLite |
| Fixture setup | `prisma db push` and `prisma db seed`; seed resets demo records |
| Session | HttpOnly `shipcrew_role` cookie; demo role guards; fixed client/developer IDs; switcher disabled in production unless explicitly enabled |
| AI | Delayed deterministic functions for scoping, pricing, and review |
| Dispatch | Qualification/availability fixtures, expiring offers, decline/revoke, transactional conditional acceptance |
| Workspace/artifact | Persisted structured report and assignment-linked text artifact in SQLite; no provisioner, file bytes, hashes, or signed storage |
| Payments | No provider; admin approval records pending simulated earning, buyer acceptance marks fixture payout `PAID` |
| Audit/analytics | Major actions append role/action/job metadata rows; no authenticated actor, trace ID, immutability or outbox |
| Runner | None; the controlled fixture is static UI |
| Upload/object storage | None; artifact content is database text |
| Background processing | None; all mutations run inline |
| Tests | Domain tests and Playwright happy-path/mobile smoke tests |
| Deployment | One Next.js deployment; Vercel instructions exist for the demo |
| Durability | Local SQLite in development; ephemeral `/tmp` copy on Vercel |

All production-impacting capabilities are off because they are absent: no live model provider, external runner, arbitrary URL fetcher, upload pipeline, payment gateway, payout integration, email delivery, repository write, deployment action, or webhook receiver.

## Current module boundaries

The code is a modular monolith at deployment level, but its boundaries are currently conventions rather than enforced packages.

| Module | Current location and responsibility | Important limitation |
| --- | --- | --- |
| Presentation | `src/app/**`, `src/components/**` | Buyer/worker/admin pages require demo roles; `/` is public and review detail only excludes client; cookie authority is not real identity. |
| Application commands | `src/lib/actions.ts` | Role/scoped checks and domain transitions exist, but commands still combine validation, orchestration, and persistence. |
| Application reads | `src/lib/queries.ts` and direct Prisma reads in pages | Fixed client/developer scoping exists; no organization-scoped repository API; admin is global. |
| Intake/review fixture | `src/lib/ai.ts` | Deterministic string heuristics only; “AI” and “security scan” labels do not imply real analysis. |
| Identity/session fixture | `src/lib/session.ts` | Cookie selects and gates a demo role; fixed principals; no authentication, membership or real tenancy. |
| Domain policy | `src/lib/domain.ts` | Explicit job transitions, offer activity and report validation; no entity versions or full policy service. |
| Persistence adapter | `src/lib/prisma.ts`, `prisma/schema.prisma` | SQLite; offer acceptance and selected multi-row changes use transactions, but no transaction-oriented repositories. |
| Dispatch/workspace/economics | Models and actions for offers, workspace, artifacts, revisions and ledger | Fixture-only; no durable expiry worker, provisioner, object storage, payment or dispute. |
| Seed/fixtures | `prisma/seed.ts` | Destructively resets demo tables and creates fictional records. |
| Automated tests | `src/lib/domain.test.ts`, `e2e/*.spec.ts` | Unit policy plus happy-path/mobile smoke only; no auth-negative, concurrency, storage or full a11y suite. |
| Formatting/UI state | `src/lib/format.ts`, UI components | Display helpers only; not a source of domain truth. |

Before an external pilot, preserve the single deployment but introduce internal modules under a domain/application/infrastructure split. Page and action code should call module services rather than Prisma directly.

## Route inventory

| Route | Current purpose | Current writes |
| --- | --- | --- |
| `/` | Marketing/demo landing page | None |
| `/submit` | Client intake form | `submitIntake` creates job, quote, and checklist |
| `/client` | Jobs for fixed fixture client `client_harbor` | None |
| `/client/jobs/[id]` | Editable quote, timeline, report artifact and buyer decision | approve scope, accept delivery, request revision |
| `/developer` | Availability, pending offers, and assignments for `dev_amina` | online/offline, accept/decline offer |
| `/developer/jobs/[id]` | Static fixture, checklist, persisted report, copilot, submission | checklist/report/copilot writes, submit |
| `/review` | Admin: all submissions; developer: own fixed-principal submissions | None |
| `/review/[id]` | Admin or owning fixture developer submission/check details | None |
| `/admin` | Scope inbox, review queue, status counts, economics, roster | approve scope, approve/deliver, reject |

There are no route handlers for public APIs or webhooks. Buyer/worker/admin pages and all Server Actions enforce demo roles; `/` is public and review detail excludes the client role without a positive `requireRole` check. Client/developer resources are filtered against fixed fixture IDs. There is no authenticated subject, organization membership, general tenant boundary, or comprehensive negative-test evidence; admin access is global.

## Current data model

```mermaid
erDiagram
  Client ||--o{ Job : requests
  Developer o|--o{ Job : assigned
  Developer ||--o{ Offer : receives
  Job ||--o{ Offer : dispatches
  Job ||--o| Quote : has
  Job ||--o{ ChecklistItem : contains
  Job ||--o| Workspace : has
  Job ||--o{ Artifact : produces
  Job ||--o{ RevisionRequest : receives
  Job ||--o{ Submission : receives
  Developer ||--o{ Submission : authors
  Submission ||--o{ ReviewCheck : evaluated_by
  Job ||--o| Payout : records
  Developer ||--o{ Payout : credited_to
  Job ||--o{ LedgerEntry : records
  Job o|--o{ AuditEvent : records
```

Key current constraints:

- `Client.email` and `Developer.email` are unique.
- A `Job` has one client and at most one developer.
- `Quote.jobId` and `Payout.jobId` are unique.
- Child quote, checklist, submission, review-check, and payout relationships use selected cascade deletes.
- Prices and payout amounts are integers displayed as whole currency units. Quotes and ledger rows default currency to `USD`, but amounts are not modeled as minor units.
- Offer uniqueness is `(jobId, developerId)`. Acceptance uses conditional `updateMany` operations inside a transaction, but there is no database constraint for one active assignment.
- Ledger idempotency keys are unique and used for review-approved and buyer-accepted events.
- Audit and analytics tables exist, but there is no explicit tenant, membership, entity version, authenticated actor, trace ID, immutability enforcement, or outbox model.

`Job.status` is the current aggregate workflow:

```text
AWAITING_QUOTE
  -> PENDING_SCOPE_REVIEW
  -> QUEUED
  -> IN_PROGRESS
  -> IN_REVIEW
  -> DELIVERED
  -> ACCEPTED

IN_REVIEW       -> REVIEW_FAILED
DELIVERED       -> CHANGES_REQUESTED
REVIEW_FAILED   -> IN_REVIEW
CHANGES_REQUESTED -> IN_REVIEW
```

`src/lib/domain.ts` enforces these transitions for current actions and also defines cancellation transitions, although no cancellation action/UI exists. Legacy seed states (`SCOPED`, `AUTOMATED_REVIEW`, `FINAL_CHECK`) remain for fixture history. Selected related writes use transactions; event recording occurs afterward in a separate transaction, so audit/analytics are not atomic with the business mutation.

## Current request and data flow

```mermaid
sequenceDiagram
  actor Client
  actor Developer
  actor Admin
  participant UI as Next.js pages
  participant Actions as Server Actions
  participant Mock as Mock AI fixture
  participant DB as Prisma / SQLite

  Client->>UI: Submit request, tools, links, deadline
  UI->>Actions: submitIntake(FormData)
  Actions->>Mock: scopeJob(input)
  Mock-->>Actions: title, scope, prices, checklist
  Actions->>DB: Create Job + Quote + Checklist
  Client->>Actions: acceptQuote(jobId)
  Actions->>DB: Quote accepted, Job PENDING_SCOPE_REVIEW
  Admin->>Actions: approveScope(jobId)
  Actions->>DB: Job QUEUED; optional offer
  Developer->>Actions: Go online; accept offer
  Actions->>DB: Conditional offer + assignment transaction; Workspace READY
  Developer->>Actions: Save checklist and structured report
  Developer->>Actions: submitForReview(jobId, notes)
  Actions->>Mock: runAutomatedReview(...)
  Mock-->>Actions: Four heuristic checks
  Actions->>DB: Submission, checks, text artifact; Job IN_REVIEW or REVIEW_FAILED
  Admin->>Actions: approveJob(jobId) or rejectJob(jobId)
  Actions->>DB: Deliver + pending simulated ledger, or return job
  Client->>Actions: acceptDelivery(jobId) or requestRevision(jobId)
  Actions->>DB: ACCEPTED + released simulated ledger, or CHANGES_REQUESTED
```

Current high-risk flow facts:

- `claimJob` is now an alias of `acceptOffer`. Acceptance checks qualification, online status, pending/unexpired offer, and conditionally updates both offer and unassigned queued job inside one transaction. This is basic race protection, but SQLite and the absence of a unique active-assignment constraint or concurrency integration test are not sufficient for an external pilot.
- IDs and role authority still originate in a browser-controlled demo cookie. Fixed client/developer scope is enforced server-side, but there is no authenticated actor or organization.
- Current actions apply demo roles, scoped lookups, and explicit job transitions. Coverage is incomplete: no generalized policy layer, expected versions, command idempotency, negative authorization suite, cancellation, reassignment, or dispute.
- Admin approval creates a pending simulated earning; only buyer acceptance marks the fixture payout `PAID`. There is no payment provider or funds movement.
- Structured reports and artifacts are stored as ordinary SQLite text, with no immutable content version, hash, scan, object ACL, signed access, or retention implementation.
- Mock review only checks note length, checklist completion, and whether notes contain a few secret-related words.

## Data contracts

### Current in-process contracts

`src/lib/ai.ts` defines:

- `IntakeInput`: `request`, `currentTools`, `links`, optional `deadline`.
- `ScopedJob`: title, scope, spec, integer client/developer amounts, and categorized checklist items.
- `ReviewCheckResult`: check type, pass flag, summary, and feedback.

Server Actions receive untyped `FormData` at the trust boundary and manually coerce strings. Prisma types are used as persistence contracts. There is no versioned external API contract and no runtime schema validation beyond required HTML fields and isolated checks.

### Target contracts

Before an external pilot:

- Validate every command with versioned Zod schemas at the server boundary.
- Derive actor and organization from the authenticated server session, never request fields.
- Use opaque IDs and always pair lookup with organization/assignment scope.
- Represent money as `{ amountMinor: integer, currency: ISO-4217 }`; calculate totals server-side.
- Represent transitions as commands with `expectedVersion` or idempotency keys.
- Normalize URLs and allow them only in approved task flows; never fetch a submitted URL in the control plane.
- Define artifact metadata separately from bytes: owner organization, assignment, storage key, media type, size, hash, scan state, retention class, and version.
- Return stable error codes for unauthorized, stale version, invalid transition, conflict, unavailable dependency, and validation failure.
- Version model prompts, schemas, provider output, and tool calls; reject output that fails schema or policy.

## Trust boundaries

1. **Browser to Next.js**: all cookies, form fields, IDs, URLs, and text are untrusted.
2. **Identity provider to application** (target): validate issuer, audience, expiry, nonce, session binding, and membership on the server.
3. **Application to PostgreSQL** (target): only the control plane receives database credentials; queries remain tenant scoped and least privilege.
4. **Application to object storage** (target): bytes are untrusted; access uses short-lived assignment-scoped grants after authorization.
5. **Application to AI provider** (target, off by default): disclose only task-scoped, minimized context; provider responses and tool requests are untrusted.
6. **Application to runner** (future, off by default): separate security boundary and credentials; the runner never receives control-plane database or cloud credentials.
7. **External providers to webhooks** (future, off by default): signatures, timestamps, replay protection, idempotency, and state reconciliation are mandatory.
8. **Operational telemetry**: logs and traces are a separate sensitive-data boundary; redact secrets and customer content.

See [ShipCrew threat model](../security/threat-model.md) for threats, controls, and launch blockers.

## Target modular monolith before external pilot

```mermaid
flowchart TB
  subgraph EXT["External / untrusted"]
    USERS["Authenticated browsers"]
    IDP["Identity provider"]
    PAY["Payment provider test mode<br/>disabled until approved"]
    AI["AI provider<br/>disabled by default"]
  end

  subgraph APP["One Next.js 16 deployment"]
    WEB["App Router UI + Route Handlers"]
    AUTH["Identity and Organizations"]
    INTAKE["Intake and Catalog"]
    DISPATCH["Dispatch and Availability"]
    WORK["Workspaces and Artifacts"]
    QUALITY["Delivery and Quality"]
    BILL["Quotes and Ledger"]
    AUDIT["Audit, Notifications, Analytics"]
    PORTS["Provider ports<br/>AI, storage, runner, payment"]
    OUTBOX["Transactional outbox worker"]
  end

  subgraph STORE["Managed data boundary"]
    PG[("PostgreSQL")]
    OBJ[("Private object storage")]
    OBS["Logs, metrics, traces"]
  end

  subgraph RUN["Separate execution boundary: future and off"]
    RUNNER["Hardened isolated runner"]
  end

  USERS --> WEB
  IDP --> AUTH
  WEB --> AUTH
  WEB --> INTAKE
  WEB --> DISPATCH
  WEB --> WORK
  WEB --> QUALITY
  WEB --> BILL
  AUTH --> PG
  INTAKE --> PG
  DISPATCH --> PG
  WORK --> PG
  QUALITY --> PG
  BILL --> PG
  AUDIT --> PG
  WORK --> OBJ
  INTAKE --> PORTS
  WORK --> PORTS
  BILL --> PORTS
  PORTS -. "explicit enable + policy" .-> AI
  PORTS -. "test mode only" .-> PAY
  PORTS -. "not before isolation review" .-> RUNNER
  OUTBOX --> PG
  OUTBOX --> AUDIT
  APP --> OBS
```

Recommended internal boundaries:

- **Identity/Organizations**: users, organizations, memberships, roles, authenticated sessions.
- **Intake/Catalog**: task templates, intake drafts, work orders, acceptance criteria, quote versions, authorization evidence.
- **Dispatch/Availability**: worker profiles, competency evidence, availability sessions, offers, atomic assignments, reason codes.
- **Workspaces/Artifacts**: workspace lifecycle, artifact metadata/ACL/versioning, fixture adapter, future provider ports.
- **Delivery/Quality**: submissions, deterministic checks, review decisions, revisions, disputes.
- **Quotes/Ledger**: immutable quote and ledger events; no live payments initially.
- **Audit/Notifications/Analytics**: append-only audit events, transactional outbox, privacy-minimized product and operational events.

The first refactor should add module service interfaces and repositories while retaining one Next.js process. Background work can initially run as a separate worker command from the same codebase. Split deployment units only for a proven need, with the hardened runner as the expected first separate boundary.

## PostgreSQL evolution

SQLite must be replaced before any external pilot because the current Vercel copy is ephemeral, cannot coordinate multiple instances safely, and lacks the operational model needed for durable assignments and outbox processing.

Migration sequence:

1. Add PostgreSQL-compatible schema and migration files; stop using `db push` as the deployment migration mechanism.
2. Add organizations, memberships, version columns, currency, idempotency keys, audit events, and outbox events.
3. Replace global/fixed principals with authenticated subject-to-membership mapping.
4. Wrap state transitions and their audit/outbox records in transactions.
5. Implement atomic assignment using a conditional update or row lock plus a uniqueness constraint.
6. Add tenant-first indexes and unique constraints, including organization ownership in resource keys where appropriate.
7. Separate fixture seeding from production migrations; prohibit destructive seed/reset in production.
8. Test migration, rollback/forward-fix, backup restore, connection limits, transaction retries, and concurrent acceptance.
9. Cut over in a non-production environment, reconcile counts and invariants, then require an explicit launch decision.

PostgreSQL is necessary but not sufficient for tenancy. Every repository method must require organization and actor context; negative cross-tenant tests remain mandatory. Row-level security can be evaluated as defense in depth after application-level authorization is correct.

## Target state and consistency

- Model work order, offer, assignment, workspace, submission/review, and payment as separate state machines.
- Enforce transitions in application services and database transactions.
- Include an entity version in commands to reject stale writes.
- Use a unique active-assignment constraint and atomic compare-and-set for claims.
- Use the transactional outbox for notifications, provider calls, and analytics.
- Make consumers idempotent and record provider event IDs.
- Never infer payment state from work state.
- Never mark funds paid from an admin UI action alone.
- Require human approval for scope, dispatch, delivery, refunds, external effects, and any future publish/deploy action.

## Deployment evolution

### Current demo

- One Next.js deployment.
- Build generates Prisma client, pushes SQLite schema, seeds data, and builds Next.js.
- Vercel runtime copies the fixture database to `/tmp`.
- Suitable only for a disposable demonstration.

### External-pilot minimum

- One Next.js control-plane deployment plus a worker process from the same repository.
- Managed PostgreSQL with encrypted connections, backups, restore testing, and least-privilege credentials.
- Private object storage only if artifact handling is implemented.
- Environment-specific configuration and secret manager; no secrets in source, client bundles, fixtures, prompts, or logs.
- Immutable build artifact, reviewed migrations as a release step, health/readiness endpoints, and rollback/forward-fix runbooks.
- Separate development, staging, and production data and credentials.
- Production feature flags default off for live AI, provider webhooks, outbound network access, and runner integrations.
- A hardened runner, if later approved, deployed outside the control-plane trust boundary with no inbound path to PostgreSQL.

No paid cloud resource, real payment, or external runner should be provisioned merely by following this architecture.

## Observability evolution

Current observability includes framework/process output plus SQLite `AuditEvent` and `AnalyticsEvent` rows for major actions. Those rows record a demo role, action/name, optional job ID, timestamp, and small JSON metadata. They are useful fixture instrumentation, not a production audit system: they are not atomic with the preceding business mutation, actor-authenticated, immutable, trace-correlated, access-controlled, exported, monitored, or delivered through an outbox.

Before an external pilot, add:

- Structured JSON logs with request/trace ID, actor ID, organization ID, action, resource ID, outcome, latency, and safe error code.
- Redaction at log creation; no request bodies, secrets, access tokens, raw customer artifacts, full prompts, or signed URLs.
- Distributed trace context across request, outbox, provider, and worker operations.
- Metrics for request failures/latency, database saturation, stale outbox age, transition conflicts, assignment contention, provider failures, review backlog, and authorization denials.
- Append-only domain audit records for role/membership changes, access grants, scope/quote approval, assignment, artifact access, model/tool actions, review decisions, and ledger events.
- Alerts tied to runbooks and ownership, including cross-tenant authorization anomalies, webhook replay bursts, unusual artifact downloads, and runner policy violations.
- Privacy-minimized product analytics that do not substitute for the audit log.
- Retention and deletion schedules for logs, traces, audit records, artifacts, and model context.

Do not place customer content in metric labels or use observability as an unrestricted secondary data store.

## Architecture decisions

The complete decision index is in [`docs/adr/README.md`](../adr/README.md). Decisions remain **Proposed** unless the current implementation directly confirms them or they are explicitly accepted. An **Accepted** ADR records a product or architecture choice; it does not imply production readiness or security approval.

| ADR | Topic and current status |
| --- | --- |
| [ADR-001](../adr/ADR-001-managed-outcomes.md) | Managed outcomes — **Accepted** |
| [ADR-002](../adr/ADR-002-bounded-qa-bug-reproduction-release.md) | Bounded release QA and bug reproduction — **Proposed** |
| [ADR-003](../adr/ADR-003-nextjs-modular-monolith-database-path.md) | Next.js modular monolith and PostgreSQL evolution; no .NET addition — **Accepted** |
| [ADR-004](../adr/ADR-004-tenant-authorization.md) | Tenant-scoped authorization — **Proposed** |
| [ADR-005](../adr/ADR-005-durable-workflows-atomic-dispatch-outbox.md) | Durable workflows, atomic dispatch, and outbox — **Proposed** |
| [ADR-006](../adr/ADR-006-constrained-ai-orchestration.md) | Constrained AI orchestration — **Proposed** |
| [ADR-007](../adr/ADR-007-fixture-workspace-isolated-runner.md) | Fixture workspace first; isolated runner later — **Proposed** |
| [ADR-008](../adr/ADR-008-artifact-context-security.md) | Artifact and context security — **Proposed** |
| [ADR-009](../adr/ADR-009-test-mode-quote-ledger-payment-abstraction.md) | Test-mode quote, ledger, and payment abstraction — **Proposed** |
| [ADR-010](../adr/ADR-010-rubric-reviewer-competency-reputation.md) | Rubrics, reviewers, competency, and reputation — **Proposed** |
| [ADR-011](../adr/ADR-011-voluntary-availability-honest-status.md) | Voluntary availability and honest status — **Proposed** |
| [ADR-012](../adr/ADR-012-measurement-economics-privacy.md) | Measurement, economics, and privacy — **Proposed** |

## Explicit non-goals and launch blockers

Current ShipCrew is not suitable for external users. Launch is blocked on, at minimum:

- Real authentication, organization membership, role authorization, and assignment-scoped access.
- PostgreSQL durability, migrations, backup/restore, transaction boundaries, and concurrency controls.
- Runtime input validation, CSRF/session hardening, rate limits, and abuse controls.
- Production-grade atomic dispatch and idempotent state transitions, including PostgreSQL concurrency evidence and unique constraints. The current conditional SQLite transaction is fixture evidence only.
- Private artifact storage, upload validation/scanning, access grants, and retention—if uploads are included.
- A constrained AI provider design and prompt-injection tests—if live AI is included.
- A separately reviewed hardened runner and network policy—if external sites or code execution are included.
- Test-mode payment integration, signed/idempotent webhooks, reconciliation, and legal/operational review—before any real money flow.
- Structured audit, observability, incident response, data lifecycle, and recovery exercises.
- Independent security review and closure of critical/high findings.
- Legal, worker classification, tax, privacy, IP, support, and payment-provider readiness.

There are no real payments and no external runner enabled. The fixture `Payout` record and mock review results must never be represented as real financial settlement or security assurance.
