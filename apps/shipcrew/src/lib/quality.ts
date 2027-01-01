import type { EvidenceStatus } from "@prisma/client";

export function assertIndependentReviewer(input: {
  reviewerId: string;
  submittingDeveloperId: string;
}) {
  if (input.reviewerId === input.submittingDeveloperId) {
    throw new Error("The reviewer must be independent from the submitting worker.");
  }
}

export function assertRequiredEvidence(
  criteria: { checklistItemId: string; required: boolean }[],
  evidence: { checklistItemId: string; status: EvidenceStatus }[],
) {
  const passing = new Set(
    evidence
      .filter((item) => item.status === "PASS" || item.status === "NOT_APPLICABLE")
      .map((item) => item.checklistItemId),
  );
  const missing = criteria
    .filter((criterion) => criterion.required && !passing.has(criterion.checklistItemId))
    .map((criterion) => criterion.checklistItemId);

  if (missing.length) {
    throw new Error(`Required criterion evidence is incomplete: ${missing.join(", ")}`);
  }
}
