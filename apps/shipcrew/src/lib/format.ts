import type { JobStatus } from "@prisma/client";

export function money(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(value: Date | string | null | undefined) {
  if (!value) return "Flexible";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export const STATUS_LABEL: Record<JobStatus, string> = {
  AWAITING_QUOTE: "Awaiting quote",
  PENDING_SCOPE_REVIEW: "Operator review",
  QUEUED: "Awaiting worker",
  SCOPED: "Scoped",
  IN_PROGRESS: "In progress",
  AUTOMATED_REVIEW: "Automated review",
  IN_REVIEW: "In review",
  REVIEW_FAILED: "Returned to developer",
  CHANGES_REQUESTED: "Changes requested",
  FINAL_CHECK: "Final check",
  DELIVERED: "Delivered",
  ACCEPTED: "Accepted",
  CANCELED: "Canceled",
};

export const TIMELINE_STEPS = [
  { key: "AWAITING_QUOTE", label: "Submitted" },
  { key: "PENDING_SCOPE_REVIEW", label: "Scope review" },
  { key: "QUEUED", label: "Queued" },
  { key: "IN_PROGRESS", label: "In progress" },
  { key: "IN_REVIEW", label: "In review" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "ACCEPTED", label: "Accepted" },
] as const;

export function timelineIndex(status: JobStatus) {
  if (status === "AWAITING_QUOTE") return 0;
  if (status === "PENDING_SCOPE_REVIEW") return 1;
  if (status === "QUEUED" || status === "SCOPED") return 2;
  if (status === "IN_PROGRESS" || status === "REVIEW_FAILED" || status === "CHANGES_REQUESTED") return 3;
  if (status === "AUTOMATED_REVIEW" || status === "IN_REVIEW" || status === "FINAL_CHECK") return 4;
  if (status === "DELIVERED") return 5;
  if (status === "ACCEPTED") return 6;
  return -1;
}

export const CHECK_LABEL = {
  AI_CODE_REVIEW: "AI code review",
  TESTS: "Tests",
  SECURITY_SCAN: "Security scan",
  CHECKLIST: "Checklist completeness",
} as const;

export const CATEGORY_LABEL = {
  BUILD: "Build",
  TEST: "Test",
  SCREENSHOTS: "Screenshots",
  CLIENT_NOTES: "Client notes",
} as const;
