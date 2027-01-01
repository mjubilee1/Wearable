# Versioned marketplace architecture

## Aggregate boundaries

- **Catalog:** discipline → service template → immutable template version → criteria. A job pins one template version so later catalog edits cannot silently change its contract.
- **Supply:** worker discipline profile and tier, template qualification with expiry, and voluntary discipline-scoped availability sessions.
- **Dispatch:** immutable policy version, one decision per evaluation, and candidate rows containing eligibility, reason codes, score breakdown, and operator approval.
- **Quality:** a submission, criterion evidence, deterministic checks, and an independent reviewer decision.
- **Economics:** quote and append-only test ledger. Amounts remain simulated in Phase 1.

## Dispatch flow

The operator approves a bounded scope, then explicitly evaluates current supply. Eligibility requires matching discipline, sufficient tier, an eligible profile, a current passed template qualification, active availability, and a non-reviewer worker. Ranking is deterministic. Candidate explanations and the policy version are persisted before an offer is created. Eligibility is evaluated again when the offer is accepted.

Going online never dispatches work by itself. Declines and offline status do not change tier, qualification, quality history, or ranking. An operator can re-evaluate a queued job when supply changes.

## Quality flow

Template criteria are copied into job checklist items. Submission creates criterion-level evidence linked to those items. Automated checks may block entry into human review but cannot approve delivery. Final approval requires complete required evidence and a reviewer different from the assignee.

## Durable target

The master specification targets a React/TypeScript experience, a .NET durable control plane, and PostgreSQL. The current Next.js modular monolith is retained while contracts and boundaries are validated. PostgreSQL is mandatory before an external pilot. A .NET control plane is introduced incrementally only when durable workflow ownership, operational isolation, or integration requirements justify extraction; it is not a prerequisite for validating the bounded release-QA slice.

## Security invariants

- Server-side authorization must bind every command to authenticated tenant membership before external use.
- Workers see sanitized offer data until acceptance.
- Production credentials never enter prompts, artifacts, analytics, or fixture workspaces.
- Consequential transitions require idempotency, transactions, audit events, and eventually a transactional outbox.
- Template changes are versioned; historical jobs never float to a new policy.
- All non-engineering disciplines are demo-only and cannot enter purchase or dispatch flows.
