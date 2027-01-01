# ShipCrew security threat model

Status: Draft threat model; not a security review
Last updated: 2027-01-01
Applies to: `apps/shipcrew` current demo and the proposed external-pilot architecture

> **Demo-only warning:** ShipCrew currently uses an unauthenticated role-switching cookie, fixed fixture identities, fixed-principal scoped client/developer queries, global admin access, SQLite fixture data, deterministic mock “AI” checks, DB-backed text artifacts, and simulated payout/ledger records. Its role and scope guards reduce accidental fixture misuse but are not real authentication or tenant authorization. It is not production-ready and must not hold customer secrets, personal data, production credentials, real payment data, or untrusted code. Do not expose it to external users as a secure service. No real payments, uploads, webhooks, or external runner are enabled.

This document identifies threats and required controls. It does not claim that a security assessment, penetration test, legal review, payment review, or production-readiness review has been completed.

Related architecture: [ShipCrew system architecture](../architecture/system.md).

## Scope

### In scope

- Next.js 16 App Router pages and Server Actions in `apps/shipcrew`.
- Demo role cookie and fixed fixture principals.
- Prisma/SQLite data access and seeded records.
- Intake, quote, scope approval, availability, offer acceptance/decline, checklist, workspace report, submission, review, delivery acceptance/revision, audit/analytics, and fixture ledger/payout flows.
- Proposed authentication, PostgreSQL, object storage, AI provider, webhook, observability, and isolated-runner boundaries.
- Source, dependency, build, deployment, and operator access risks.

### Out of scope but launch-relevant

- A specific identity, payment, AI, storage, or runner vendor, because none is selected or enabled.
- Production cloud account design.
- Formal compliance certification.
- Legal determinations about worker classification, tax, privacy, payments, IP, or regulated data.

These are not treated as safe by exclusion. They require a new or updated threat model once selected.

## Security objectives

1. A user can access only resources authorized by their authenticated organization, membership, role, and assignment.
2. Work, payment, execution, and review state changes are authorized, valid, atomic, replay-safe, and auditable.
3. Customer content and worker evidence are minimized, protected, retained intentionally, and deleted according to policy.
4. Untrusted content cannot change system policy, obtain secrets, trigger unauthorized network or tool actions, or cross tenant boundaries.
5. A compromised workspace or provider cannot reach control-plane data, credentials, or another assignment.
6. Logs and support tooling do not become a secondary source of secrets or customer content.
7. Builds and dependencies are traceable, reviewed, and recoverable.
8. Incidents can be detected, contained, investigated, communicated, and recovered from without silently losing evidence.

## Assets

| Asset | Security need |
| --- | --- |
| User identity and sessions | Authenticity, revocation, secure cookies, anti-CSRF |
| Organizations, memberships, roles | Integrity and tenant isolation |
| Customer requests, links, criteria, and notes | Confidentiality, integrity, purpose limitation |
| Worker profile, competency, availability, and earnings | Privacy, integrity, fair access |
| Quotes, prices, payout terms, ledger events | Integrity, non-repudiation, auditability |
| Jobs, offers, assignments, and state transitions | Integrity, atomicity, availability |
| Artifacts and evidence | Assignment-scoped confidentiality, integrity, retention |
| AI prompts, retrieved context, outputs, and tool calls | Confidentiality, provenance, constrained authority |
| Runner workloads and outputs | Isolation, integrity, controlled egress |
| Provider credentials, signing secrets, database credentials | Confidentiality, rotation, least privilege |
| Audit records, logs, metrics, and traces | Integrity, restricted access, redaction |
| Source, lockfiles, build outputs, migrations, CI credentials | Supply-chain integrity |
| Backups and recovery material | Confidentiality, tested availability |

## Actors

| Actor | Expected capability | Potential threat |
| --- | --- | --- |
| Anonymous visitor | View public pages | Enumeration, abuse, automated submission |
| Client member | Manage own organization’s approved work | Access other clients, alter price/state, submit malicious content |
| Worker | View accepted assignment and submit evidence | Claim unauthorized work, access another assignment, exfiltrate data |
| Reviewer/operator | Scope, dispatch, review, resolve exceptions | Excess privilege, insider misuse, accidental disclosure |
| Support/incident responder | Limited investigation | Broad data access, unsafe log access, impersonation |
| External attacker | No legitimate access | Account takeover, injection, DoS, exploitation |
| Malicious or compromised customer content | Data only | Prompt injection, malicious files, URLs, paths, payloads |
| AI/provider service | Process scoped requests | Data retention, model injection, forged tool requests, outage |
| Payment/webhook sender | Send provider events | Forgery, replay, reordering, amount/account manipulation |
| Runner workload | Execute assignment-specific work in future | Escape, SSRF, credential theft, persistence, cross-tenant access |
| Dependency/build maintainer | Supply software | Compromised package, script, artifact, or update |
| Cloud/deployment administrator | Operate infrastructure | Misconfiguration, credential misuse, destructive change |

## Trust boundaries and data flow

```mermaid
flowchart LR
  subgraph T0["Boundary 0: Public / user-controlled"]
    BR["Browser"]
    CONTENT["Text, URLs, future uploads"]
  end

  subgraph T1["Boundary 1: ShipCrew control plane"]
    NEXT["Next.js pages and Server Actions"]
    AUTH["Target authn/authz policy"]
    DOMAIN["Domain services and state machines"]
    PORTS["Provider adapters"]
  end

  subgraph T2["Boundary 2: Protected data"]
    DB[("Current SQLite<br/>Target PostgreSQL")]
    STORE[("Future private object storage")]
    TELEMETRY[("Logs, audit, metrics")]
  end

  subgraph T3["Boundary 3: Third parties"]
    IDP["Identity provider"]
    MODEL["AI provider: off by default"]
    PAYMENT["Payment provider: no real payments"]
  end

  subgraph T4["Boundary 4: Isolated execution"]
    RUNNER["External runner: not enabled"]
    TARGET["Approved staging target"]
  end

  BR -->|"untrusted HTTP, cookie, IDs"| NEXT
  CONTENT -->|"untrusted data"| NEXT
  NEXT --> AUTH
  AUTH --> DOMAIN
  DOMAIN --> DB
  DOMAIN --> STORE
  DOMAIN --> TELEMETRY
  IDP -->|"signed identity assertions"| AUTH
  PORTS -. "minimized context" .-> MODEL
  PAYMENT -. "signed webhook, idempotent" .-> PORTS
  PORTS -. "scoped command" .-> RUNNER
  RUNNER -. "allowlisted egress only" .-> TARGET
```

Every arrow crossing a boundary needs authentication where applicable, authorization, schema validation, bounded size/time, safe error handling, logging without sensitive content, and explicit failure behavior.

## Assumptions

- Current records and identities are fictional fixtures.
- The current deployment is operated only as a disposable, access-limited demonstration.
- Users are never instructed to enter credentials, access tokens, private source, payment details, regulated data, or personal customer data into the demo.
- Current link fields are displayed as text and are not fetched by the application.
- Current artifacts are report text in SQLite. They are not uploaded files, immutable signed objects, or evidence from an executed fixture.
- There is no current artifact upload endpoint, open proxy, arbitrary command endpoint, live model provider, webhook endpoint, or payment provider.
- A future external pilot will use authenticated server sessions and PostgreSQL before accepting external users.
- A future runner, if approved, will be a separate security boundary and not a library call or privileged container in the control plane.
- Human approval is required for scope, assignment exceptions, delivery, financial actions, outbound communication, repository writes, and publish/deploy actions.

If any assumption changes, review this model before enabling the capability.

## Current gaps

The following gaps are present in the current demo:

- The role cookie is user-controlled and is not authentication.
- Fixed default client/developer IDs are used for actions.
- Server Actions and pages check the demo role and fixed fixture client/developer scope. They do not authenticate a user, resolve organization membership, or provide general multi-tenant authorization; the admin role can read all fixture jobs.
- Dynamic resource IDs and hidden form IDs remain untrusted. Current scoped lookups reduce fixture IDOR exposure for client/developer roles but do not replace authenticated ownership policy or comprehensive negative tests.
- `claimJob` delegates to offer acceptance, which checks qualification, online status and expiry and conditionally updates the offer and unassigned queued job inside one transaction. There is still no PostgreSQL concurrency test, unique active-assignment constraint, command idempotency, expected version, or durable expiry/retry processing.
- Several related state changes use transactions, while audit/analytics recording occurs afterward and can diverge on failure.
- Audit and analytics events and unique ledger idempotency keys exist. There is no authenticated actor, entity version, immutable audit guarantee, transactional outbox, provider replay defense, or command-level idempotency.
- Form data lacks comprehensive runtime schema, length, URL, and business-rule validation.
- There is no explicit CSRF design beyond framework defaults and a `SameSite=Lax` demo cookie.
- There are no documented rate limits, abuse controls, security headers baseline, or session revocation.
- SQLite in Vercel `/tmp` is ephemeral and cannot coordinate multiple instances.
- “AI review” and “security scan” are simple deterministic heuristics; they are not security controls.
- Payout rows marked `PAID` after fixture buyer acceptance are simulated and are not backed by a provider or funds movement.
- Fixture audit/analytics rows exist, but no production audit log, structured security telemetry, incident process, or tested restore process exists.
- There is no upload pipeline, malware scanning, object ACL, signed download, or retention implementation.
- There is no external runner or isolation implementation.
- Domain and Playwright tests exist, but they do not prove cross-role/tenant denial, PostgreSQL concurrency, artifact security, webhooks, runner isolation, or complete accessibility. Dependency and CI security controls have not been independently verified here.
- No independent security review has been completed.

## STRIDE threat analysis

### Spoofing identity

| Threat | Current exposure | Required control before external pilot |
| --- | --- | --- |
| Change `shipcrew_role` to admin/developer | Trivial; the HttpOnly cookie gates pages/actions but the browser can select any demo role | Real identity provider, server-side session, secure/HttpOnly/SameSite cookie, role from membership, deny by default |
| Submit another resource ID | Fixed client/developer scope is checked, but there is no authenticated actor or organization binding | Derive actor/org from session; never accept authority-bearing identity from request |
| Session theft/fixation | No real session design | Rotation after login/privilege change, short idle/absolute expiry, revocation, CSRF defenses, device/session visibility |
| Forged provider webhook | No endpoint now | Verify signature over raw body, timestamp tolerance, endpoint secret rotation, provider account binding |
| Operator impersonation | No production operator access model | Phishing-resistant MFA, separate privileged role, just-in-time elevation, immutable audit |

### Tampering

| Threat | Current exposure | Required control |
| --- | --- | --- |
| Change job/quote/checklist/submission by ID | Current client/developer commands use fixed-principal scope, without a general tenant policy or full negative tests | Scoped repository lookups and policy checks on every command |
| Manipulate price or payout | Amounts are server-generated; admin creates pending simulated earning and buyer acceptance marks the fixture paid | Server-side pricing rules, immutable quote versions, currency, ledger, provider reconciliation |
| Invalid state transition | Domain transition guards cover current job actions; expected versions and several workflows are absent | Explicit state machine, transition policy, expected version, transaction |
| Modify audit evidence | Audit rows exist in ordinary mutable SQLite and are recorded after business transactions | Append-only audit records, restricted writer, integrity monitoring and retention |
| Alter artifact after review | QA report is mutable database-backed text without hash/version binding | Content hash, immutable versions, review references exact version |
| Manipulate eligibility or ranking | P0 stores deterministic candidate reasons and policy version, but demo admins and the SQLite database can still mutate them | Immutable policy versions, authenticated approvals, expected-version checks, signed audit export, distribution monitoring |
| Accept after qualification or availability expires | P0 re-evaluates eligibility at acceptance; concurrent expiry and assignment still need database-level tests | PostgreSQL transaction, row/version lock, current-time source, atomic offer and assignment update |
| Self-review or missing criterion evidence | P0 blocks reviewer-assignee equality and missing evidence in application logic | Server authorization, database constraints where possible, immutable evidence versions, negative integration tests |
| Malicious migration/build | No control verified | Reviewed migrations, protected branches, reproducible build provenance, least-privilege CI |

### Repudiation

| Threat | Current exposure | Required control |
| --- | --- | --- |
| User denies quote acceptance, offer acceptance, review, or delivery | Audit rows record only a selectable demo role/action/job, without authenticated actor, request ID or before/after state | Actor-bound audit events with request ID, before/after state, reason, timestamp |
| Provider denies/duplicates event | No providers | Persist provider event ID and verified metadata; reconcile against provider API |
| AI/tool action lacks provenance | Mock functions only | Prompt/schema/model/tool version, input references, output hash, approval actor, result |
| Operator action untraceable | Current action records `admin`, not a named authenticated operator | Named privileged identity, reason codes, audit trail, periodic access review |

### Information disclosure

| Threat | Current exposure | Required control |
| --- | --- | --- |
| Cross-client or cross-worker data exposure | Fixed client/developer scopes exist; admin is global and no tenant model or negative suite exists | Organization-scoped queries, assignment ACLs, negative authorization tests |
| ID enumeration/IDOR | CUIDs reduce guessing but do not authorize | Opaque ID plus ownership/assignment check; consistent not-found response |
| Secrets in notes/prompts/logs | UI warns only; heuristic checks a few words | Input guidance plus redaction/DLP, secret scanning, blocked logging, deletion and rotation response |
| Signed URL leakage | Not implemented | Short TTL, exact object/method scope, no logging, referrer controls, revoke/version on incident |
| Backup/telemetry exposure | No production design | Encryption, separate access, retention, access audit, restore controls |
| AI provider retention | No live provider | Minimized task context, contractual settings, no secrets, retention disabled where possible |

### Denial of service

| Threat | Current exposure | Required control |
| --- | --- | --- |
| Large/repeated intake or note submissions | No documented limits/rate limits | Body and field limits, per-actor/IP quotas, queue/backpressure, timeout |
| Slow AI/provider dependency | Mock delay only | Timeout, budget, cancellation, circuit breaker, bounded retry with jitter |
| Database exhaustion/lock contention | SQLite unsuitable for multi-instance writes | PostgreSQL pooling, query/index review, transaction timeout, capacity alerts |
| Upload bomb/archive bomb | No uploads now | Size/type/count limits before storage, safe scanning, reject nested archives initially |
| Runner CPU/memory/fork bomb | No runner now | Per-job quota, process/time/memory limits, no privilege, teardown watchdog |
| Webhook flood/replay | No webhook now | Verify before expensive work, deduplicate, rate limit, queue, provider reconciliation |

### Elevation of privilege

| Threat | Current exposure | Required control |
| --- | --- | --- |
| Client performs admin/developer action | Demo role policy blocks the action, but the same browser can switch its unauthenticated cookie | Central authorization service and command-specific policies |
| Worker accesses work before assignment | Fixed worker assignment scope is checked; no authenticated assignment ACL or organization boundary | Assignment state and ACL checked server-side before metadata or artifact access |
| Prompt requests a privileged tool | No tools today | Typed allowlist, server-side policy, least-privilege token, human confirmation |
| Runner reaches control plane/cloud metadata | No runner today | Separate account/network, metadata blocked, no control-plane credentials, deny egress |
| Support role gains broad production access | No production role model | Least privilege, JIT grants, approvals, monitored break-glass path |

## Required misuse and abuse cases

### IDOR and tenant leakage

**Misuse:** A client changes `/client/jobs/[id]`, a hidden `jobId`, submission ID, checklist item ID, or artifact ID to one belonging to another organization. A worker opens another worker’s assignment. An operator query omits its tenant predicate.

**Current result:** Client and developer pages/actions generally pair resource IDs with fixed fixture client/developer IDs, and review reads scope developer submissions. This prevents several direct cross-fixture reads/writes. It is still a launch blocker because the cookie is not identity, there are no organizations/memberships, admin is global, policy is distributed, and comprehensive negative tests are absent.

**Controls:**

- Authenticate first; resolve active organization and membership server-side.
- Repository methods require organization and actor/assignment context.
- Authorize the parent resource before child update; do not authorize by UI route.
- Use consistent not-found responses to reduce enumeration.
- Add negative integration tests for every route/action and role pair.
- Include tenant identifiers in indexes/constraints and audit authorization denials.
- Review admin/support cross-tenant access separately; no global access by default.

### Prompt injection

**Misuse:** Intake text, an uploaded README, issue body, webpage, test output, or screenshot metadata instructs a model to ignore policy, reveal other tasks, request credentials, call a tool, upload data, or deploy code.

**Current result:** The app uses deterministic string logic and has no model tools, so prompt injection cannot currently trigger an AI action. Enabling live AI without controls is a launch blocker for that capability.

**Controls:**

- Treat customer and retrieved content as quoted data, never policy.
- Build prompts from fixed policy plus assignment-scoped content with provenance.
- Validate model output against a strict schema; reject unknown tool names/arguments.
- Authorize every tool server-side independently of model text.
- Use read-only, least-privilege tools first; require explicit human approval for consequences.
- Prevent cross-task retrieval and exclude secrets.
- Bound tokens, cost, retries, tool count, and elapsed time.
- Record model/tool version and safe audit metadata.
- Test direct, indirect, encoded, multilingual, image/OCR, and tool-output injection.

### Malicious uploads and paths

**Misuse:** Upload polyglots, executable content, malware, oversized files, archives, path traversal names (`../`), absolute paths, Unicode-confusable paths, symlinks, HTML/SVG with active content, or a file that changes type after review.

**Current result:** There is no upload endpoint. Do not add a filesystem write from user-provided paths.

**Controls before uploads:**

- Generate storage keys server-side; never concatenate a supplied path.
- Store original filename as escaped metadata only.
- Limit count, declared and measured size, accepted media types, and extensions.
- Sniff type server-side; quarantine and scan before availability.
- Initially reject archives, executables, HTML, and active SVG unless a reviewed use case requires them.
- Serve as attachment from a separate origin with `nosniff` and restrictive content policy.
- Keep artifact versions immutable with hashes and assignment ACLs.
- Use short-lived download grants after authorization.
- Apply retention/deletion policy to bytes, derivatives, quarantine, and backups.

### SSRF and unsafe URL handling

**Misuse:** A submitted staging URL points to localhost, private IP space, cloud metadata, internal DNS, redirect chains, alternate numeric IP formats, attacker-controlled DNS rebinding, or a huge/slow response.

**Current result:** Links are stored/displayed and are not fetched. Any server-side fetch or browser runner would create a new critical boundary.

**Controls before URL access:**

- Do not fetch arbitrary URLs from the control plane.
- Route approved browsing through the isolated runner.
- Require scheme/host/port allowlist and explicit customer authorization.
- Resolve and validate every destination, including redirects; block loopback, link-local, private, multicast, metadata, and internal service ranges.
- Pin or revalidate DNS safely; limit redirects, response bytes, content types, and time.
- Disable ambient credentials, cookies, proxy inheritance, and cloud metadata.
- Log destination decision without sensitive query strings.
- Use a network egress proxy and deny by default.

### Unsafe runner

**Misuse:** Untrusted code escapes a container, reads host or cross-tenant mounts, reaches Docker/Kubernetes sockets, steals cloud metadata or control-plane credentials, persists after teardown, scans the internet, or exfiltrates customer data.

**Current result:** No runner is enabled. A generic shell endpoint or privileged container is prohibited.

**Controls before enabling:**

- Separate runner account, network, deployment, and credentials from the control plane.
- Strong per-assignment isolation, ephemeral compute and storage, read-only base image, no privileged mode or host sockets.
- No control-plane database, secret-manager, deployment, or cloud-admin credentials.
- Deny-by-default ingress/egress; assignment-specific destination allowlist.
- CPU, memory, process, disk, network, and wall-clock quotas.
- Staged capabilities for read, write, test, and publish; publish/deploy remains human-approved and external.
- Scan images and outputs; pin base images and record provenance.
- Clean teardown verification, orphan detection, and adversarial escape/exfiltration tests.
- Independent security review before real customer code or URLs.

### Race and double assignment

**Misuse:** Two workers claim the same scoped job concurrently, retry a request, or submit stale forms. Admin actions race with resubmission or cancellation.

**Current result:** `claimJob` delegates to `acceptOffer`. The action checks a pending, unexpired offer for the fixed qualified/online worker, then conditionally updates that offer and a still-unassigned `QUEUED` job inside one transaction; conflicting counts throw. This removes the prior unconditional read-then-write race in the fixture path. It does not prove production safety: SQLite/Vercel is not durable multi-instance coordination, there is no unique active-assignment constraint, and no concurrent integration test covers retries, expiry, cancellation, or reassignment.

**Controls:**

- PostgreSQL transaction with conditional update or row lock.
- Unique active assignment per job and capacity constraints.
- Offer/assignment state and expiry checked in the same transaction.
- Entity version or expected state in every transition.
- Idempotency key for retried commands.
- Audit both accepted and rejected conflicts.
- Concurrency tests with simultaneous claims, retries, expiry, cancellation, and reassignment.

### Payment webhook replay and money-state confusion

**Misuse:** Replay a valid webhook, forge an event, reorder refund/charge events, alter amount/currency/account, or mark a payout paid merely because work was approved.

**Current result:** There is no payment provider or webhook. `approveJob` creates/updates a `PENDING` fixture payout and idempotent pending-earning ledger row; `acceptDelivery` marks that fixture payout `PAID` and appends an idempotent released-earning row. UI and ledger notes label this simulation, but it remains mutable local state with no funds movement or reconciliation.

**Controls before payment integration:**

- Test mode first; live mode requires separate authorization and readiness review.
- Verify provider signature over exact raw bytes and timestamp.
- Store unique provider event ID and atomically deduplicate.
- Bind event to configured provider account and expected object.
- Validate amount, currency, quote version, payee, and allowed transition server-side.
- Queue processing and handle out-of-order events through provider reconciliation.
- Use immutable ledger entries; never overwrite financial history.
- Separate work approval, charge, settlement, payout, refund, and dispute states.
- Do not call held funds “escrow” unless the provider and legal structure support it.
- Alert on signature failures, duplicates, mismatches, and reconciliation drift.

### Secrets and logging

**Misuse:** A user pastes an API key in notes; a model prompt includes credentials; signed URLs, cookies, authorization headers, webhook bodies, database URLs, or customer data appear in logs and support exports.

**Current result:** A placeholder warning and keyword heuristic are insufficient.

**Controls:**

- Prevent secrets from entering the workflow through explicit UX and scoped credential integrations.
- Store service secrets in a managed secret store, server-side only; rotate and scope them.
- Redact at source using field allowlists; do not rely only on downstream regex.
- Never log request bodies, tokens, cookies, prompts, raw model context, signed URLs, or artifacts.
- Restrict and audit log access; set retention by data class.
- Add secret scanning to source, commits, build artifacts, and supported text uploads.
- Maintain a response path to revoke, delete where possible, notify, and investigate exposed secrets.

### Supply chain

**Misuse:** A dependency, transitive package, install script, container image, CI action, developer credential, or build cache is compromised. A typosquatted package or unreviewed upgrade executes during build.

**Current result:** The application uses a JavaScript/Prisma dependency chain; this document has not verified supply-chain controls.

**Controls:**

- Commit and enforce the package-manager lockfile; use frozen installs in CI.
- Minimize dependencies and install scripts; review new direct dependencies and provenance.
- Run vulnerability and license scanning with triage ownership and patch policy.
- Pin CI actions and base images by immutable version/digest where supported.
- Protect release branches and require reviewed changes and passing checks.
- Use least-privilege, short-lived CI credentials and isolated build jobs.
- Generate build provenance/SBOM where practical; sign or attest release artifacts.
- Scan secrets and artifacts; do not promote a build assembled from mutable inputs.
- Maintain rollback/forward-fix and emergency dependency-removal procedures.

## Additional threats and controls

### Injection and unsafe rendering

- Prisma parameterizes normal queries, but authorization still must precede data access.
- Do not introduce raw SQL without parameterization and review.
- Render untrusted text as text. If rich text is required, sanitize with a narrow allowlist.
- Formula-injection-safe export is required for CSV/spreadsheet output.
- Do not construct shell commands, filesystem paths, redirect destinations, or HTML from raw input.

### CSRF, clickjacking, and browser security

- Use authenticated, HttpOnly, Secure, SameSite cookies and framework-supported anti-CSRF/origin validation for state changes.
- Confirm destructive/high-impact actions and protect reauthentication-sensitive operations.
- Apply a restrictive Content Security Policy, frame-ancestors policy, `nosniff`, referrer policy, and permissions policy.
- Do not place secrets or authority-bearing tokens in browser storage or URLs.
- Validate redirects against a local allowlist.

### Availability and abuse

- Rate-limit by authenticated actor, organization, and source where appropriate.
- Bound all text, list, page, query, upload, provider, and execution dimensions.
- Apply backpressure and dead-letter/recovery procedures to background jobs.
- Return safe errors without stack traces or provider internals.
- Monitor abuse patterns without creating opaque worker surveillance or automated punishment.

### Insider and operator risk

- Separate client, worker, reviewer, support, finance, and infrastructure privileges.
- Require MFA and just-in-time elevation for privileged operations.
- Record reason and ticket/incident reference for exceptional access.
- Prohibit routine access to raw customer content.
- Review membership and privileged grants periodically; revoke promptly on role change.
- Maintain a monitored break-glass path with post-event review.

## Security test requirements

Before an external pilot, automated tests must include:

- Cross-tenant and cross-role denial for every page, command, nested record, and artifact.
- Unauthenticated, expired, revoked, forged, and CSRF request handling.
- Invalid and stale state transitions.
- Concurrent job claims, duplicate submissions, retries, expiry, cancellation, and reassignment.
- Quote/ledger amount and currency tampering.
- Duplicate, forged, delayed, and out-of-order webhook events if integration exists.
- Prompt injection through every accepted content type if live AI exists.
- Tool-call schema violations and attempts to bypass approvals.
- Malicious filenames/paths, type confusion, oversized content, and scan failure if uploads exist.
- SSRF variants and redirect/DNS behavior if any URL execution exists.
- Runner escape, metadata, credential, egress, quota, persistence, and cross-assignment tests before enabling a runner.
- Secret redaction in logs, traces, errors, prompts, and support exports.
- Backup restore, migration failure, and audit/outbox reconciliation.

An independent security review is a launch blocker. Its completion and findings must be recorded separately; this threat model is not evidence that it occurred.

## Incident response

Before external operation, assign named ownership and create runbooks for account takeover, tenant leakage, secret exposure, malicious artifact, provider compromise, payment anomaly, runner escape, dependency compromise, data loss, and availability incident.

Minimum lifecycle:

1. **Detect and classify:** preserve request/trace IDs and identify affected organization, resources, versions, providers, and time range.
2. **Contain:** revoke sessions and grants, rotate exposed secrets, disable affected feature flags/providers, isolate workloads, and stop further disclosure without destroying evidence.
3. **Investigate:** use restricted audit records and immutable provider evidence; avoid copying customer content into tickets or chat.
4. **Eradicate and recover:** patch, validate, restore/reconcile, rotate, and re-enable gradually with explicit approval.
5. **Notify:** follow contractual, provider, legal, privacy, worker, and customer obligations with verified facts.
6. **Learn:** document root cause and contributing controls, add regression tests, track corrective actions, and update this model.

The plan must include an emergency route to disable live AI, outbound egress, uploads/downloads, webhooks, assignment claims, and any future runner independently.

## Data lifecycle

### Collection and classification

- Collect only data necessary for a defined task and legal/operational purpose.
- Do not accept production credentials, payment-card data, unnecessary personal data, health data, or other regulated data in the initial pilot.
- Classify identity, customer content, worker data, financial metadata, secrets, artifacts, and telemetry separately.
- Record customer authorization to access each staging target or artifact.

### Storage and use

- Encrypt in transit and at rest using managed controls.
- Scope access by organization and assignment; review exceptional access.
- Keep model context task-specific and minimized.
- Store artifacts privately; never use public-by-obscurity URLs.
- Keep development, staging, production, and fixture data separate.

### Retention and deletion

- Define retention periods before collection for intake drafts, work records, artifacts, prompts/model output, audit records, financial records, logs, backups, and support exports.
- Delete expired primary and derived copies, including previews and quarantined uploads.
- Respect legal/financial retention where applicable and document holds explicitly.
- Make eligible user/customer deletion auditable and propagate it to providers where contractually supported.
- Treat backups as time-bounded copies with access control and eventual expiry; document restoration effects on deleted data.
- Never promise immediate deletion from immutable financial/audit records when law or fraud prevention requires retention; disclose the applicable policy.

### End of assignment and account

- Revoke artifact grants, runner credentials, staging credentials, and provider tokens.
- Terminate and verify deletion of ephemeral workspaces.
- Retain only approved deliverables and records required by policy.
- Reassign or close active work through a reviewed process; do not silently orphan it.

## Launch blockers

ShipCrew must remain demo-only until all applicable blockers are closed:

1. Replace the role switcher as authority with real authentication, session management, organizations, memberships, and centralized authorization.
2. Enforce tenant and assignment scope on every read/write and pass negative IDOR tests.
3. Move to PostgreSQL with reviewed migrations, durable backups/restore, transactions, atomic assignment, idempotency, and outbox/audit records.
4. Add comprehensive runtime validation, request limits, CSRF/browser controls, rate limits, and safe errors.
5. Define and implement incident response, data classification, retention/deletion, access review, and security observability.
6. Close critical/high findings from an independent security review.
7. Complete supply-chain controls and release/recovery procedures.
8. If uploads are in pilot scope, implement quarantine, validation/scanning, immutable versions, private ACLs, signed access, and retention.
9. If live AI is in pilot scope, implement scoped retrieval, strict structured output, constrained tools, human approvals, redaction, budgets, and adversarial prompt-injection tests.
10. If external URL access or code execution is in scope, complete a separate runner design and independent isolation review. The control plane must not fetch arbitrary URLs or expose a shell.
11. If payment testing is in scope, keep it in provider test mode with signed/idempotent webhooks, immutable ledger, reconciliation, and legal/operational review. Live payments require a separate explicit authorization.
12. Complete privacy, worker classification, tax, payment, IP, support, and customer-data readiness reviews appropriate to the pilot.

Current fixture review checks must not be used to close any blocker. No statement in the UI or documentation should imply that the demo passed a security scan, that a payout occurred, or that untrusted work runs in a secure sandbox.

## Review triggers

Update this model when:

- Authentication or tenant membership is introduced or changed.
- A new role, task type, data class, provider, webhook, upload type, external integration, or customer target is added.
- Live AI, artifact storage, payment test mode, outbound network access, or a runner is proposed for enablement.
- Deployment topology, database, secret management, or logging changes.
- A serious vulnerability or incident occurs.
- Authorization, retention, or business/legal assumptions change.
- Before each external-pilot expansion and at a regular cadence while operating.
