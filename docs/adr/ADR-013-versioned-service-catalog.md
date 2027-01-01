# Versioned service catalog

## Status
Accepted

## Date
2027-01-01

## Context
Jobs need stable acceptance criteria, economics, review policy, and workspace behavior. Mutable labels cannot support audit or safe iteration across disciplines.

## Decision
Model discipline, service template, immutable template version, and ordered criteria. Every job pins a version. Engineering release QA is the only paid-pilot candidate; accounting and business operations are synthetic-demo only.

## Consequences
Catalog changes create versions and require backfill for legacy jobs. The stronger audit trail outweighs added schema and administration.

## Validation
Seed and test purchasability boundaries, historical version pinning, and criterion rendering.
