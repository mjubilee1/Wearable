# Title

Rubrics, reviewers, competency, and reputation

## Status

Proposed

## Date

2027-01-01

## Context

Managed outcomes need repeatable quality decisions. A single opaque score can conflate task difficulty, evidence quality, reviewer strictness, and developer capability. Public star ratings or popularity signals can amplify bias and are poorly suited to a controlled delivery system.

## Decision

Version job-type rubrics with observable criteria, required evidence, severity, and pass conditions. Record reviewer identity, rubric version, findings, overrides, and conflicts. Derive competency only from eligible reviewed work with minimum sample sizes, recency, uncertainty, and job-type scope. Use reputation internally for assignment and coaching, not as an unqualified public ranking or automatic punishment.

## Alternatives

- **Unstructured reviewer judgment:** rejected because decisions are difficult to compare, explain, or audit.
- **Single pass rate or star score:** rejected because it hides uncertainty, task mix, and reviewer effects.
- **AI-only review:** rejected because model judgment cannot be the sole accountable acceptance gate.
- **Human-only QA without deterministic checks:** rejected because repeatable automated evidence should inform reviewers where available.

## Consequences

- **Benefits:** more explainable quality gates, targeted coaching, calibrated assignment, and auditable overrides.
- **Costs and risks:** rubric maintenance and reviewer calibration require ongoing work; scores can still encode bias; sparse data limits useful inference.

## Security

Reviewer notes and competency records are sensitive employment-like data. Restrict access, log changes, minimize personal data, provide correction and appeal paths, and prevent clients or developers from altering evidence used for scoring. Do not expose security-sensitive findings beyond need to know.

## Validation

Planned validation includes seeded submissions, inter-reviewer agreement, blinded re-review, rubric-version comparisons, override analysis, bias checks across eligible cohorts, and confidence calibration. No production competency or reputation model is claimed.

## Revisit trigger

Revisit when reviewer agreement is poor, rubrics fail new job types, reputation materially affects opportunity or compensation, or legal and fairness review requires different governance.
