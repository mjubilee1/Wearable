# Title

Artifact and context security

## Status

Proposed

## Date

2027-01-01

## Context

ShipCrew jobs can produce logs, screenshots, recordings, patches, reports, and model context. These materials may contain source code, personal data, tokens, internal URLs, or malicious content. Artifacts also cross trust boundaries among clients, developers, reviewers, runners, and AI providers.

## Decision

Classify job context and artifacts, collect only what the bounded task requires, and attach tenant, job, creator, provenance, sensitivity, integrity, and retention metadata. Store objects outside public paths with opaque identifiers, short-lived authorized access, encryption in transit and at rest, malware and secret scanning, size and type limits, and explicit deletion. Redact before display or model use and prevent one job's context from entering another.

## Alternatives

- **Public or guessable artifact links:** rejected because possession would become authorization.
- **Store all context indefinitely:** rejected because it increases breach impact and privacy obligations.
- **Pass full repositories and logs to AI providers:** rejected because minimization and client/provider boundaries would be lost.
- **Email or chat attachments as the system of record:** rejected because access, integrity, retention, and audit controls are inconsistent.

## Consequences

- **Benefits:** smaller exposure surface, attributable evidence, safer sharing, and enforceable retention.
- **Costs and risks:** scanning and redaction can delay delivery or remove useful details; metadata and deletion workflows add complexity; authorized viewers can still mishandle exports.

## Security

Artifact retrieval must re-evaluate tenant and resource authorization rather than trust a URL. Rendering must be isolated or converted to safe formats; archives require traversal and decompression-bomb defenses. Secrets found during scanning must be quarantined and handled without echoing values into logs. No accepted security review is claimed.

## Validation

Planned validation includes cross-tenant access tests, expired-link tests, malicious file and archive fixtures, secret canaries, content-type confusion, redaction quality, deletion verification, and checks that AI requests include only approved context.

## Revisit trigger

Revisit when new artifact types, regulated data, external storage or AI providers, client-managed encryption, legal holds, or longer retention requirements are introduced.
