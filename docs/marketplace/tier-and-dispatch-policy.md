# Worker tier and dispatch policy

## Tiers

- **Candidate:** may train in synthetic fixtures; cannot receive paid-pilot work.
- **Entry:** may receive bounded templates for which qualification is current.
- **Qualified:** may receive broader templates within the same discipline.
- **Advanced:** may receive higher-complexity approved templates.
- **Reviewer:** may make calibrated independent decisions and is excluded from worker dispatch by default.

Tier is discipline-specific. Template qualification is separate, version-specific, and expiring. Legacy `qualified` and `skillTier` fields remain compatibility data and are not dispatch truth.

## Eligibility

A candidate is eligible only when discipline matches, the profile is enabled, tier meets the pinned minimum, template qualification is passed and unexpired, and an active voluntary availability session exists. Reviewers are not assignable as workers. Eligibility is rechecked on offer acceptance.

## Ranking

The P0 policy is deterministic and versioned. It combines approved skill eligibility, fixture quality history, opportunity balancing, and current availability. Stable worker ID ordering breaks exact ties. Every candidate stores a score breakdown and machine-readable reason codes.

The operator approves dispatch. Going online does not create an offer. Declining, allowing an offer to expire, or going offline has no penalty and does not alter tier, qualification, or quality history.

## Governance

Policy changes require a new version, an ADR or recorded approval, fixture replay, bias and distribution review, and rollback criteria. LLM output cannot determine eligibility, rank, compensation, suspension, or tier.
