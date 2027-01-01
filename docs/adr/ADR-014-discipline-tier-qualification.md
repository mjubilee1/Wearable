# Discipline-scoped tier and template qualification

## Status
Accepted

## Date
2027-01-01

## Context
A single worker `qualified` flag cannot express discipline fit, template competency, expiry, or progression.

## Decision
Keep a discipline-specific profile and tier separate from version-specific, expiring template qualification. Preserve legacy fields only for compatibility and stop using them as dispatch truth.

## Consequences
Eligibility becomes explainable and safer, while calibration and renewal workflows add operational work.

## Validation
Test wrong discipline, insufficient tier, missing/failed/expired qualification, and the positive path.
