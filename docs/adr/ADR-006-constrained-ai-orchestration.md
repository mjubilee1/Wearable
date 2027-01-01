# Title

Constrained AI orchestration

## Status

Proposed

## Date

2027-01-01

## Context

AI can assist with intake normalization, test-plan drafting, evidence summarization, and rubric checks, but generated text is probabilistic and may be influenced by untrusted job content or repository data. Allowing a model to control workflow state or arbitrary tools would turn model error into an operational or security event.

## Decision

Use AI only inside typed, bounded orchestration steps. Deterministic code owns authorization, state transitions, budgets, tool allowlists, timeouts, retries, and final acceptance. Validate structured model outputs against schemas, treat all retrieved content as untrusted, preserve provenance, and require human review at defined risk or confidence thresholds. Models may recommend actions but may not independently deliver, pay, or expand access.

## Alternatives

- **AI-only delivery:** rejected because it lacks accountable verification and safe handling of ambiguous output.
- **Human-only QA:** rejected as the target because it leaves repeatable drafting and classification work unassisted.
- **Autonomous unrestricted agent:** rejected because arbitrary terminal, network, and workflow control creates excessive blast radius.
- **No AI:** viable as a fallback, but rejected as the default where constrained assistance can be measured safely.

## Consequences

- **Benefits:** limits model authority, enables replay and evaluation, preserves human accountability, and allows providers to be replaced.
- **Costs and risks:** extra schemas and orchestration code; human review adds latency; prompt injection, model drift, and confident errors remain possible.

## Security

Separate system policy from untrusted content, minimize context, redact secrets, constrain tools and egress, and log decisions without storing sensitive prompts unnecessarily. Model output never grants authorization. This proposal has not passed a security review.

## Validation

Planned validation uses fixed fixtures, adversarial prompt-injection cases, schema-failure tests, tool-denial tests, reviewer agreement, and measured false-positive and false-negative rates. Current mock-AI behavior is not sufficient evidence for this design.

## Revisit trigger

Revisit when evaluations show a bounded step is unreliable, a new capability requires broader tools, provider behavior materially changes, or regulation or client policy requires different human oversight.
