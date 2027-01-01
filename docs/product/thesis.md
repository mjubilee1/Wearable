# ShipCrew product thesis

Status: working hypothesis
Last updated: January 1, 2027

## Mission

ShipCrew aims to make meaningful knowledge work accessible to capable people who lack conventional experience. It does this by turning a buyer's messy request into bounded work, supporting a qualified worker with structured tools and AI, and verifying the outcome before delivery.

The buyer should purchase an outcome rather than recruit and supervise an individual. The worker should see scope, compensation, requirements, and deadline before accepting, retain the right to decline, and build a credible record of completed work.

“Workstream” appeared in the founding specification only as a discarded placeholder. The product name is **ShipCrew**.

## Initial wedge

The founding specification proposes release QA and bug reproduction as the first commercial service because acceptance can be evidence-based and access can be constrained. The current clickable demo instead illustrates small-business integrations, automations, and fixes. That broader catalog is useful for demonstrating workflow states, but it is not evidence that those services are safe, repeatable, or commercially viable. Phase 1 should narrow the pilot path back to bounded release QA while retaining the demo scenarios as explicitly fictional examples.

Initial participants:

- Buyers: technical founders, engineering managers, and small software teams with recurring, bounded QA needs.
- Workers: task-qualified recent graduates, junior engineers, and career switchers.
- Operators/reviewers: people who approve scope, control access, review evidence, resolve exceptions, and protect both parties.

## Core hypotheses

These are hypotheses, not findings:

1. Buyers will pay a fixed price for a verified QA outcome when doing so creates less coordination than hiring or freelancing.
2. Standard task contracts, explicit acceptance criteria, and structured evidence can make quality review repeatable.
3. AI-assisted intake and execution can reduce coordination cost without replacing human authorization or accountability.
4. Qualified early-career workers can complete bounded assignments reliably when scope, tools, review, and escalation are strong.
5. The resulting economics can support fair effective worker pay, independent review, rework, infrastructure, support, and positive contribution margin.
6. Voluntary availability plus suitable offers can produce reliable fulfillment without bidding, coercive urgency, or guaranteed-income claims.

## Product principles

- Managed outcomes first; no open bidding marketplace in Phase 1.
- One narrow, independently verifiable task class before catalog expansion.
- Human approval for scope, dispatch, consequential AI actions, delivery, and any future money movement.
- No production credentials, unrestricted customer systems, arbitrary shell, or arbitrary outbound access in the demo.
- Honest states: fixture, mock, simulated, test, and production must never be visually or operationally conflated.
- No fabricated demand, opportunities, urgency, earnings, interviews, revenue, or performance.
- Worker consent and offline control are explicit. Declining an offer carries no penalty.
- Authorization is server-enforced by organization and assignment, not inferred from hidden UI.
- Deterministic checks where possible; human review and appeal for ambiguous outcomes.
- Production-facing integrations and flags remain off by default until their gates are met.

## Access and economics: two distinct truths

**Product access is currently free.** The ShipCrew repository contains a clickable demonstration. There is no checkout, charge, payout, escrow, invoice, or money transfer. Users must not be asked to pay to access or exercise it.

**The work economics are simulated fixed-price economics.** The UI and seed data show illustrative customer prices, developer pay, margins, “paid” payout status, and quote acceptance. These are database records used to explain a possible future model; they are not offers, transactions, earnings, revenue, or evidence of willingness to pay. Accepting a quote in the demo changes application state only.

A real pilot would require separate legal, labor, tax, privacy, security, payment-provider, support, dispute, and accounting readiness. See [business model](../business/model.md) and [validation plan](../business/validation.md).

## Success and failure

The thesis gains support only through real, consented evidence: buyer discovery about recent work, worker discovery about constraints, paid manually approved pilots, repeat purchase, verified quality, fair effective pay, reliable delivery, low revision burden, and positive contribution after all direct costs.

It weakens if buyers prefer existing tools or internal work, coordination remains high, workers cannot earn fairly, review cost erases margin, access risk is unacceptable, or repeat demand does not emerge. A polished demo is not validation.

## Related documents

- [Product requirements](prd.md)
- [Phase 1 plan](phase-1-plan.md)
- [Clickable demo walkthrough](walkthrough.md)
- [Business model](../business/model.md)
- [Validation ledger and planned experiments](../business/validation.md)
- [Competitive landscape](../research/competitive-landscape.md)
