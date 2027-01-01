# ShipCrew business model

Status: hypotheses only; not a forecast or commercial offer
Last updated: January 1, 2027

## Proposed model

ShipCrew may become a managed service selling bounded, verified software outcomes at an agreed fixed price. It is not initially an open marketplace: ShipCrew would own scoping, dispatch, quality control, delivery, support, and exceptions.

The initial commercial hypothesis is release QA and bug reproduction for technical founders and small software teams. Broader integrations and fixes in the current demo are fictional workflow examples, not a validated launch catalog.

## Free product access versus work economics

The current product is a **free clickable demo**. It has no checkout, live invoice, card authorization, charge, payout, escrow, or revenue. Approving a scope, accepting a worker offer, approving delivery, or accepting the result changes SQLite fixture records only.

The demo also displays **simulated fixed-price work economics**: customer price, worker pay, margin, earnings, payout status, and append-style ledger entries. Admin post-review approval records a pending simulated earning; buyer acceptance records it as released and marks a fixture payout `PAID`. No money moves. These amounts explain a potential model but are not actual prices, wages, offers, earnings, transactions, revenue, or evidence. Any pilot price and worker terms require explicit, separate agreements and readiness.

## Participants and value hypotheses

- **Buyer hypothesis:** a verified outcome with less coordination is more valuable than recruiting and supervising an individual for small bounded work.
- **Worker hypothesis:** transparent scope, voluntary acceptance, structured tools, qualified review, and documented outcomes improve access to meaningful paid work.
- **ShipCrew hypothesis:** standard contracts and AI-assisted coordination reduce cost enough to fund fair worker pay, independent review, rework, infrastructure, and support.

None has yet been validated by the documents or demo. Seeded offers, acceptance, ledger rows, and QA outcomes are implementation fixtures and must not be counted as demand, worker interest, quality, revenue, or willingness to pay.

## Illustrative unit economics

The founding specification includes this example for one release-QA assignment:

| Item | Illustrative hypothesis |
| --- | ---: |
| Customer price / GMV | $120 |
| Worker pay | $65 |
| Independent human QA/review | $15 |
| AI + isolated workspace | $5 |
| Payment, support, rework reserve | $10 |
| Contribution before fixed overhead | $25 (20.8% of GMV) |

This is arithmetic, not observed performance or recommended pricing. It omits or may underestimate acquisition, sales, onboarding, training, idle supply, taxes, benefits/classification obligations, insurance, fraud, chargebacks, accessibility, legal/compliance, security, incident response, storage, monitoring, refunds, and fixed engineering/operations.

For each real task, calculate:

`contribution = collected customer amount - worker compensation - reviewer cost - AI/workspace/storage - payment/refund/fraud cost - attributable support/rework - other direct cost`

Measure worker effective pay using all required time, including onboarding, preparation, revisions, meetings, waiting imposed by the platform, and administrative work. Scope changes must be separately agreed; do not rely on uncompensated rework.

Track GMV, applicable recognized revenue, payouts, direct costs, refunds, contribution, contracted recurring value, and cash separately. Principal-versus-agent treatment needs professional accounting advice. A take rate applied to GMV is not ARR.

## Pricing and packaging hypotheses

1. Begin with one-off, manually approved fixed-price QA pilots.
2. Quote from a versioned scope, criteria, exclusions, effort band, review plan, delivery window, and revision policy.
3. Show workers total compensation and terms before acceptance.
4. Preserve one-off purchase even if recurring capacity is later tested.
5. Never market unlimited work.
6. Recurring examples in the founding specification (`$500`, `$1,000`, `$2,000+` monthly) are illustrative only and must not enter product copy without evidence and defined capacity.

## Cost structure

- Variable: worker compensation, reviewer labor, workspace/browser compute, AI, artifact storage/scanning, payment fees, support, rework/refunds, fraud/chargebacks, notifications.
- Step-fixed: operator coverage, security/incident response, customer success, worker qualification, legal/accounting/compliance, insurance.
- Fixed: engineering, product/design, core infrastructure, audit/monitoring, administration, buyer acquisition.

Cost allocation must be visible per assignment and cohort; “price minus worker pay” is not margin.

## Go-to-market hypothesis

Founder-led discovery and direct sales to technical communities/startup networks should precede scaled supply recruitment. Seek evidence from actual recent QA backlogs and current alternatives. Recruit a small opt-in worker cohort only after demand is visible; never imply guaranteed work.

## Risks

- Insufficient recurring buyer pain or willingness to pay.
- Coordination, review, acquisition, or support cost exceeds saved labor.
- Unfair effective worker pay, unreliable demand, biased allocation, or worker misclassification.
- Poor or unverifiable outcomes, scope disputes, rework, refunds, or reputation harm.
- Unauthorized access, customer secrets, cross-tenant exposure, malicious inputs, or unsafe execution.
- Payment/KYC/tax/IP/privacy obligations and principal-versus-agent accounting.
- AI errors, prompt injection, opaque decisions, provider cost/availability, or overstated automation.
- Supply-demand imbalance and misleading urgency/opportunity claims.
- Demo language being mistaken for commercial or production readiness.

## Stage gates

1. **Discovery:** log consented evidence from 10–15 prospective buyers and 10 prospective workers; do not treat target counts as completed work.
2. **Commitment:** obtain three real paid pilot agreements before scaling infrastructure or supply. “Paid” means actual contracted and collected/collectible consideration, not a simulated record.
3. **Delivery learning:** complete 10–20 real paid assignments in one category while measuring full effort, quality, safety, cost, and repeat behavior.
4. **Pilot graduation target (to revise with evidence):** at least three distinct paying buyers, at least two repeat buyers, at least 80% on-time accepted deliveries, positive contribution on most tasks after all direct costs, fair effective worker outcomes, and no unresolved serious safety/privacy incident.
5. **Automation/catalog expansion:** only after repeat demand and reliable quality; add one controlled capability at a time.

Technical pilot readiness is separately gated in the [Phase 1 plan](../product/phase-1-plan.md). A business gate cannot waive security or legal readiness, and a technical gate cannot create market evidence.

## Related documents

[Thesis](../product/thesis.md) · [PRD](../product/prd.md) · [Validation ledger](validation.md) · [Competitive landscape](../research/competitive-landscape.md)
