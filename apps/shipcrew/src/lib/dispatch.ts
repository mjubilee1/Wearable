import { evaluateEligibility, type EligibilityInput } from "@/lib/eligibility";

export type DispatchCandidateInput = {
  developerId: string;
  reviewPassRate: number;
  jobsCompleted: number;
  eligibility: EligibilityInput;
};

export function scoreDispatchCandidate(input: DispatchCandidateInput) {
  const result = evaluateEligibility(input.eligibility);
  const quality = Math.round(Math.max(0, Math.min(1, input.reviewPassRate)) * 25);
  const opportunity = Math.max(0, 25 - Math.min(input.jobsCompleted, 25));
  const skill = result.eligible ? 40 : 0;
  const availability = result.eligible ? 10 : 0;

  return {
    developerId: input.developerId,
    eligible: result.eligible,
    reasonCodes: result.reasonCodes,
    rankScore: skill + quality + opportunity + availability,
    scoreBreakdown: { skill, quality, opportunity, availability },
  };
}

export function rankDispatchCandidates(inputs: DispatchCandidateInput[]) {
  return inputs
    .map(scoreDispatchCandidate)
    .sort(
      (a, b) =>
        Number(b.eligible) - Number(a.eligible) ||
        b.rankScore - a.rankScore ||
        a.developerId.localeCompare(b.developerId),
    );
}
