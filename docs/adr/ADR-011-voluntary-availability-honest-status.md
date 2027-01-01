# Title

Voluntary availability and honest work status

## Status

Proposed

## Date

2027-01-01

## Context

ShipCrew needs to know who may receive work without turning the product into a bidding marketplace or implying that developers are continuously online. Derived presence, forced responsiveness, and optimistic job labels can mislead clients and pressure developers.

## Decision

Developers explicitly set bounded availability and may withdraw it. Matching may offer eligible work based on competency, capacity, and conflict rules, but there is no public bidding or price competition. Record offer, acceptance, decline, lease, and completion separately. Show clients only truthful workflow states derived from durable events; do not claim a person is actively working, available, or responding unless current evidence supports it.

## Alternatives

- **Open bidding or direct freelancing:** rejected because price competition and client selection conflict with managed outcomes.
- **Always-on inferred availability:** rejected because application activity is not consent to receive work.
- **Manual agency scheduling only:** deferred as the sole model because explicit availability and constrained matching can reduce coordination overhead.
- **Optimistic client statuses:** rejected because they trade short-term reassurance for misleading delivery claims.

## Consequences

- **Benefits:** respects developer agency, avoids bidding dynamics, improves dispatch inputs, and gives clients more credible status.
- **Costs and risks:** voluntary supply may be insufficient; declined or expired offers add latency; honest uncertainty may feel less reassuring than simplified progress.

## Security

Availability and assignment data must be visible only to authorized operations and the relevant developer. Do not expose detailed schedules to clients or use covert presence tracking. Assignment actions require authenticated, tenant-aware, replay-safe workflow commands.

## Validation

Planned validation includes consent and withdrawal flows, offer expiry and concurrent-claim tests, status-to-event consistency, developer feedback on pressure and control, and client comprehension of uncertain or waiting states. The demo claim flow is not sufficient production evidence.

## Revisit trigger

Revisit if supply reliability is inadequate, matching produces inequitable opportunity, status language is misunderstood, or employment and labor review changes how availability and assignment may operate.
