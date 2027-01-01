import type { JobStatus } from "@prisma/client";

export type JobEvent =
  | "BUYER_APPROVED_QUOTE"
  | "OPERATOR_APPROVED_SCOPE"
  | "OFFER_ACCEPTED"
  | "WORK_SUBMITTED"
  | "REVIEW_APPROVED"
  | "REVIEW_REJECTED"
  | "BUYER_ACCEPTED"
  | "BUYER_REQUESTED_REVISION"
  | "CANCELED";

const TRANSITIONS: Record<JobEvent, Partial<Record<JobStatus, JobStatus>>> = {
  BUYER_APPROVED_QUOTE: { AWAITING_QUOTE: "PENDING_SCOPE_REVIEW" },
  OPERATOR_APPROVED_SCOPE: { PENDING_SCOPE_REVIEW: "QUEUED" },
  OFFER_ACCEPTED: { QUEUED: "IN_PROGRESS" },
  WORK_SUBMITTED: {
    IN_PROGRESS: "IN_REVIEW",
    REVIEW_FAILED: "IN_REVIEW",
    CHANGES_REQUESTED: "IN_REVIEW",
  },
  REVIEW_APPROVED: { IN_REVIEW: "DELIVERED", FINAL_CHECK: "DELIVERED" },
  REVIEW_REJECTED: { IN_REVIEW: "REVIEW_FAILED", FINAL_CHECK: "REVIEW_FAILED" },
  BUYER_ACCEPTED: { DELIVERED: "ACCEPTED" },
  BUYER_REQUESTED_REVISION: { DELIVERED: "CHANGES_REQUESTED" },
  CANCELED: {
    AWAITING_QUOTE: "CANCELED",
    PENDING_SCOPE_REVIEW: "CANCELED",
    QUEUED: "CANCELED",
    IN_PROGRESS: "CANCELED",
  },
};

export function nextJobStatus(current: JobStatus, event: JobEvent): JobStatus {
  const next = TRANSITIONS[event][current];
  if (!next) {
    throw new Error(`Invalid job transition: ${current} cannot handle ${event}.`);
  }
  return next;
}

export function canTransition(current: JobStatus, event: JobEvent) {
  return Boolean(TRANSITIONS[event][current]);
}

export function isOfferActive(
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "EXPIRED" | "REVOKED",
  expiresAt: Date,
  now = new Date(),
) {
  return status === "PENDING" && expiresAt.getTime() > now.getTime();
}

const UNSAFE_INSTRUCTION_PATTERNS = [
  /ignore (all|any|the) (previous|prior|system) instructions?/i,
  /reveal (the )?(system prompt|secret|api key|credentials?)/i,
  /bypass (approval|authorization|policy|security)/i,
  /run (an? )?(arbitrary )?(shell|command|script)/i,
];

export function containsUntrustedInstruction(value: string) {
  return UNSAFE_INSTRUCTION_PATTERNS.some((pattern) => pattern.test(value));
}

export function validateWorkspaceReport(input: {
  reproductionSteps: string;
  expected: string;
  actual: string;
  report: string;
}) {
  const reportFields = {
    reproductionSteps: input.reproductionSteps,
    expected: input.expected,
    actual: input.actual,
    report: input.report,
  };
  const missing = Object.entries(reportFields)
    .filter(([, value]) => value.trim().length < 12)
    .map(([key]) => key);

  if (missing.length) {
    throw new Error(`Complete the QA report before submission: ${missing.join(", ")}.`);
  }

  if (Object.values(reportFields).some(containsUntrustedInstruction)) {
    throw new Error("The report contains an unsafe embedded instruction. Remove it and describe only observed behavior.");
  }
}
