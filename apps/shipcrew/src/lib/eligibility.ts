import type { QualificationStatus, WorkerTier } from "@prisma/client";

export const ELIGIBILITY_REASON = {
  ELIGIBLE: "ELIGIBLE",
  WRONG_DISCIPLINE: "WRONG_DISCIPLINE",
  TIER_TOO_LOW: "TIER_TOO_LOW",
  PROFILE_INELIGIBLE: "PROFILE_INELIGIBLE",
  QUALIFICATION_MISSING: "QUALIFICATION_MISSING",
  QUALIFICATION_NOT_PASSED: "QUALIFICATION_NOT_PASSED",
  QUALIFICATION_EXPIRED: "QUALIFICATION_EXPIRED",
  OFFLINE: "OFFLINE",
  AVAILABILITY_EXPIRED: "AVAILABILITY_EXPIRED",
  REVIEWER_NOT_ASSIGNABLE: "REVIEWER_NOT_ASSIGNABLE",
} as const;

export type EligibilityReason =
  (typeof ELIGIBILITY_REASON)[keyof typeof ELIGIBILITY_REASON];

const TIER_RANK: Record<WorkerTier, number> = {
  CANDIDATE: 0,
  ENTRY: 1,
  QUALIFIED: 2,
  ADVANCED: 3,
  REVIEWER: 4,
};

export type EligibilityInput = {
  requiredDisciplineId: string;
  requiredTemplateVersionId: string;
  requiredTier: WorkerTier;
  profile: {
    disciplineId: string;
    tier: WorkerTier;
    eligible: boolean;
  } | null;
  qualification: {
    templateVersionId: string;
    status: QualificationStatus;
    expiresAt: Date | null;
  } | null;
  availability: {
    expiresAt: Date;
    endedAt: Date | null;
  } | null;
  isReviewer?: boolean;
  now?: Date;
};

export function evaluateEligibility(input: EligibilityInput) {
  const now = input.now ?? new Date();
  const reasons: EligibilityReason[] = [];

  if (!input.profile || input.profile.disciplineId !== input.requiredDisciplineId) {
    reasons.push(ELIGIBILITY_REASON.WRONG_DISCIPLINE);
  } else {
    if (!input.profile.eligible) reasons.push(ELIGIBILITY_REASON.PROFILE_INELIGIBLE);
    if (TIER_RANK[input.profile.tier] < TIER_RANK[input.requiredTier]) {
      reasons.push(ELIGIBILITY_REASON.TIER_TOO_LOW);
    }
  }

  if (
    !input.qualification ||
    input.qualification.templateVersionId !== input.requiredTemplateVersionId
  ) {
    reasons.push(ELIGIBILITY_REASON.QUALIFICATION_MISSING);
  } else if (input.qualification.status !== "PASSED") {
    reasons.push(ELIGIBILITY_REASON.QUALIFICATION_NOT_PASSED);
  } else if (input.qualification.expiresAt && input.qualification.expiresAt <= now) {
    reasons.push(ELIGIBILITY_REASON.QUALIFICATION_EXPIRED);
  }

  if (!input.availability || input.availability.endedAt) {
    reasons.push(ELIGIBILITY_REASON.OFFLINE);
  } else if (input.availability.expiresAt <= now) {
    reasons.push(ELIGIBILITY_REASON.AVAILABILITY_EXPIRED);
  }

  if (input.isReviewer) reasons.push(ELIGIBILITY_REASON.REVIEWER_NOT_ASSIGNABLE);

  return {
    eligible: reasons.length === 0,
    reasonCodes: reasons.length ? reasons : [ELIGIBILITY_REASON.ELIGIBLE],
  };
}
