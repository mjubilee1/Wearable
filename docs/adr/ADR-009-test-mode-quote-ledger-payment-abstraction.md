# Title

Test-mode quote, ledger, and payment abstraction

## Status

Proposed

## Date

2027-01-01

## Context

The phase-zero demo presents mock quotes and margin but has no real payments. Product learning still requires consistent quote snapshots and an auditable account of simulated charges, payouts, refunds, and adjustments. Calling these records payments or escrow would misrepresent legal and technical capabilities.

## Decision

Keep all financial behavior in explicit test mode. Persist immutable quote versions and append-only ledger entries in account currency, with idempotent references and compensating entries rather than edits. Place provider operations behind a payment abstraction, but do not connect live charging or payout credentials for the initial release. Label every UI and record as simulated; do not claim funds are held, safeguarded, or escrowed.

## Alternatives

- **Real payments in the initial release:** deferred because disputes, refunds, tax, identity, payout, and regulatory obligations are not yet designed.
- **Escrow terminology without an escrow product:** rejected because it is misleading and may create regulated expectations.
- **Spreadsheet-only economics:** rejected because workflow-linked quote and ledger behavior needs reproducible, auditable fixtures.
- **Provider-specific payment logic in workflow code:** rejected because it couples business state to one integration and complicates testing.

## Consequences

- **Benefits:** tests quote and accounting semantics without moving money; preserves an integration seam; supports reconciliation of simulated economics.
- **Costs and risks:** test behavior does not validate provider settlement or compliance; users may still misunderstand labels; append-only accounting requires careful correction flows.

## Security

Do not collect payment credentials, bank data, or identity documents in test mode. Protect quote and ledger records with tenant authorization and audit privileged adjustments. Test provider tokens, if later used, must remain server-side and separate from production credentials.

## Validation

Current evidence is limited to the documented mock quote, margin, and absence of real payments in the [ShipCrew app README](../../apps/shipcrew/README.md). Planned validation includes ledger-balance invariants, idempotency, quote-version acceptance, simulated refund and dispute paths, and unambiguous test-mode UI review.

## Revisit trigger

Revisit before any real charge, payout, deposit, credit, or escrow-like promise, and require separate legal, compliance, security, provider, reconciliation, and failure-mode decisions.
