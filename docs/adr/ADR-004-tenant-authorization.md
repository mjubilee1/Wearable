# Title

Tenant authorization

## Status

Proposed

## Date

2027-01-01

## Context

ShipCrew will hold client jobs, developer assignments, review records, artifacts, and financial test records. Authentication establishes identity but does not determine whether that identity may act on a particular tenant or resource. UI role switches and hidden routes are not authorization controls.

## Decision

Model tenant membership, role, resource ownership, and assignment explicitly. Enforce authorization in server-side application services for every read and mutation, defaulting to deny. Scope database queries by tenant and resource, prohibit caller-supplied tenant overrides, and record privileged cross-tenant actions in an audit trail. Admin access must be deliberate, minimal, and attributable.

## Alternatives

- **Authentication-only checks:** rejected because any signed-in user could cross tenant boundaries.
- **UI-only role gating:** rejected because clients can call server endpoints directly.
- **Database row-level security as the only control:** rejected as a sole mechanism because workflow and assignment rules require domain context; it may later provide defense in depth.
- **Separate service per tenant:** rejected because it adds excessive operational complexity for the initial architecture.

## Consequences

- **Benefits:** consistent tenant isolation, testable policy decisions, safer admin operations, and a clear audit boundary.
- **Costs and risks:** every query and workflow needs authorization context; policy mistakes can deny legitimate work or expose data; audit data requires retention controls.

## Security

Tenant identifiers must come from trusted session and resource relationships. Tests must cover horizontal and vertical privilege escalation, stale membership, revoked assignments, direct object references, and admin impersonation or support flows. No security review has yet accepted these controls.

## Validation

Planned validation includes an authorization matrix, negative integration tests across tenants and roles, code review of server entry points, and audit-log checks. The demo role switch is not evidence of production authorization.

## Revisit trigger

Revisit when enterprise organizations need delegated administration, hierarchical tenants, external identity providers, data residency, or database-enforced isolation beyond the application policy.
