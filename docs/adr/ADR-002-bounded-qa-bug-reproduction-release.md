# Title

Initial bounded QA and bug-reproduction release

## Status

Proposed

## Date

2027-01-01

## Context

An initial release needs work that is observable, repeatable, reviewable, and narrow enough to price and operate safely. General software development creates large scope variance and may require broad production access. QA investigations and bug reproduction can instead produce concrete evidence such as reproduction steps, environment details, logs, screenshots, and a bounded test result.

## Decision

Limit the first external release to bounded QA and bug-reproduction jobs with explicit inputs, permitted environments, stop conditions, and required evidence. Do not promise diagnosis, repair, deployment, or production access unless a later, separately controlled service adds them.

## Alternatives

- **General job board or direct freelancing:** rejected because arbitrary work and bidding undermine bounded scope and consistent review.
- **Full-service agency release:** deferred because it requires broader skills, access, and exception handling.
- **AI-only QA:** rejected because model output alone is not reliable evidence that a defect was reproduced.
- **Human-only QA:** rejected as the target model because deterministic automation and constrained AI can reduce repetitive effort while humans retain accountable review.

## Consequences

- **Benefits:** clearer acceptance criteria, safer access boundaries, comparable delivery evidence, and a narrower operational surface.
- **Costs and risks:** a smaller addressable job set; some bugs will be non-reproducible or environment-specific; clients may expect fixes that are outside scope.

## Security

Intake must prohibit unnecessary secrets and production data. Reproduction must occur only in authorized targets, initially fixtures and later isolated runners, with outbound network and artifact controls. Security testing is out of scope unless explicitly authorized under a separate policy.

## Validation

Planned validation includes fixture defects with known outcomes, blinded reviewer scoring, time-to-reproduction, false-reproduction rate, and client confirmation that evidence is usable. No external release evidence exists yet.

## Revisit trigger

Revisit after the bounded workflow meets defined quality and economics thresholds, or sooner if representative client defects cannot be reproduced without broader environments or remediation work.
