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
  SCOPED: "Scoped",
  IN_PROGRESS: "In progress",
  AUTOMATED_REVIEW: "Automated review",
  REVIEW_FAILED: "Returned to developer",
  FINAL_CHECK: "Final check",
  DELIVERED: "Delivered",
};

export const TIMELINE_STEPS = [
  { key: "SCOPED", label: "Scoped" },
  { key: "IN_PROGRESS", label: "In progress" },
  { key: "AUTOMATED_REVIEW", label: "Automated review" },
  { key: "FINAL_CHECK", label: "Final check" },
  { key: "DELIVERED", label: "Delivered" },
] as const;

export function timelineIndex(status: JobStatus) {
  if (status === "AWAITING_QUOTE") return -1;
  if (status === "SCOPED") return 0;
  if (status === "IN_PROGRESS" || status === "REVIEW_FAILED") return 1;
  if (status === "AUTOMATED_REVIEW") return 2;
  if (status === "FINAL_CHECK") return 3;
  return 4;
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
