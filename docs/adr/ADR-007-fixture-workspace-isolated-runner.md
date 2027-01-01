# Title

Fixture workspace and isolated runner

## Status

Proposed

## Date

2027-01-01

## Context

Bug reproduction requires executable environments, but running arbitrary client code on the application host would expose ShipCrew data, credentials, and infrastructure. The first release can validate its workflow against controlled defects before accepting client repositories.

## Decision

Begin with a versioned fixture workspace containing known applications, seeded defects, expected observations, and reset procedures. Before accepting external repositories or executable attachments, introduce an isolated ephemeral runner with per-job identity, resource and time limits, restricted filesystem, deny-by-default network egress, no platform secrets, immutable base images, and teardown after artifact extraction.

## Alternatives

- **Run work on the web application host:** rejected because tenant code could access process, filesystem, network, or credentials.
- **Unrestricted terminal on a shared worker:** rejected because it has an unacceptable cross-job and infrastructure blast radius.
- **Serverless functions as the only runner:** rejected because arbitrary builds may need isolation, tooling, duration, and resource controls that generic request functions do not guarantee.
- **Manual local reproduction by reviewers:** rejected because it is difficult to audit, reset, and isolate consistently.

## Consequences

- **Benefits:** fixtures enable deterministic early validation; isolated runners later support representative jobs without trusting client code.
- **Costs and risks:** fixtures underrepresent real environments; runner images and sandbox boundaries require maintenance; some bugs need services or network access that policy will deny.

## Security

Treat all repositories, build scripts, dependencies, and outputs as hostile. Do not mount control-plane credentials or other tenants' data. Pin or record runner images, capture security-relevant events, scan extracted artifacts, and destroy storage according to retention policy. No sandbox security review is claimed.

## Validation

Planned fixture validation compares observations with known defects and verifies clean reset. Runner validation must include escape attempts, denied egress, secret-canary checks, resource exhaustion, cross-tenant access tests, teardown verification, and artifact-integrity tests before external use.

## Revisit trigger

Revisit before the first non-fixture repository, when a job requires network or privileged capabilities, or when sandbox testing reveals that the selected isolation boundary is insufficient.
