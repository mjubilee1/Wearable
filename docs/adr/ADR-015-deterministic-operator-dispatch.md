# Deterministic operator-approved dispatch

## Status
Accepted

## Date
2027-01-01

## Context
Automatic offers on availability changes are hard to audit and can bypass current qualification or policy.

## Decision
Evaluate deterministic eligibility and ranking under a pinned policy version, persist every candidate’s reason codes and score breakdown, and require operator approval before creating an offer. Recheck eligibility on acceptance. LLM output cannot rank workers.

## Consequences
Dispatch may be slower and requires an operator, but decisions are reproducible, reviewable, and reversible. Declines and offline status remain penalty-free.

## Validation
Replay fixtures, test stable tie-breaking, concurrency, stale availability, and persisted explanations.
