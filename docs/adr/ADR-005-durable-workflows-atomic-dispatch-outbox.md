# Title

Durable workflows, atomic dispatch, and outbox

## Status

Proposed

## Date

2027-01-01

## Context

Jobs move through intake, scoping, assignment, execution, review, remediation, and delivery. Requests can be retried, workers can fail, and notifications can be duplicated or lost. Updating a job and publishing an event in separate operations creates inconsistent state.

## Decision

Represent workflow state durably in PostgreSQL with explicit transitions, idempotency keys, attempt records, leases or equivalent ownership, and terminal states. Claim or dispatch work atomically so only one active assignment wins. Write domain changes and outbox records in one database transaction; deliver outbox events asynchronously with at-least-once semantics and idempotent consumers.

## Alternatives

- **In-memory orchestration:** rejected because restarts lose state.
- **Best-effort serverless callbacks only:** rejected because timeouts and retries do not provide durable coordination.
- **Publish directly after committing data:** rejected because a crash between operations can lose an event.
- **Microservice workflow platform immediately:** deferred because the modular monolith and database can support the initial bounded workflow with less complexity.

## Consequences

- **Benefits:** recoverable workflows, auditable transitions, race-resistant dispatch, and reliable integration events.
- **Costs and risks:** more state-machine and retry complexity; at-least-once delivery requires deduplication; stuck leases and poison events need operations tooling.

## Security

Workflow commands must carry trusted tenant and actor context. Outbox payloads should contain the minimum required data, avoid secrets, and be protected in storage and transport. Replays must not bypass authorization or repeat sensitive side effects.

## Validation

Planned validation includes concurrent-claim tests, crash tests at transaction boundaries, duplicate-event tests, lease-expiry recovery, invalid-transition tests, and reconciliation between aggregate state and outbox delivery. No durable production workflow is claimed.

## Revisit trigger

Revisit when workflow volume, duration, cross-service coordination, or operational requirements exceed a PostgreSQL-backed implementation and justify a dedicated workflow engine.
