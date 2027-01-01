# Title

Managed outcomes

## Status

Accepted

## Date

2027-01-01

## Context

Small clients often arrive with incomplete problem statements and limited capacity to scope, staff, and supervise software work. A conventional job board or direct-freelancing marketplace transfers those responsibilities to the client. A traditional agency can own delivery, but usually adds a high-touch operating model that does not fit ShipCrew's intended bounded, software-assisted service.

The current [ShipCrew app description](../../apps/shipcrew/README.md) presents a managed service in which the client submits a messy job and buys a finished result at a flat test-mode price.

## Decision

ShipCrew owns the outcome presented to the client: intake, scoping, assignment, execution controls, review, remediation, and delivery. Developers perform bounded work inside this managed process; clients do not hire or manage individual developers through ShipCrew.

## Alternatives

- **Job board:** rejected because it exposes listings and leaves selection, contracting, and delivery management to the client.
- **Direct freelancing marketplace:** rejected because bidding and one-to-one contractor management conflict with outcome ownership.
- **Traditional agency:** rejected as the default because its manual account-management model is difficult to standardize at small-job scale.
- **AI-only delivery:** rejected because generated output still requires accountable execution and review.

## Consequences

- **Benefits:** clients receive a simpler promise; quality gates and remediation can be standardized; developer participation can be separated from client procurement.
- **Costs and risks:** ShipCrew assumes delivery, quality, support, and unit-economics risk; scope boundaries and truthful status become critical; exceptions may require human operations.

## Security

Outcome ownership does not grant unrestricted access to client systems or data. Authorization, least-privilege workspaces, artifact handling, auditability, and review remain separate controls. No accepted security review is implied by this ADR.

## Validation

Current evidence is limited to the phase-zero product description and demo flow in the [ShipCrew app README](../../apps/shipcrew/README.md). Production demand, delivery quality, and economics have not been validated.

## Revisit trigger

Revisit if clients consistently require named-contractor relationships, open bidding, ongoing embedded teams, or bespoke agency engagement rather than bounded managed outcomes.
