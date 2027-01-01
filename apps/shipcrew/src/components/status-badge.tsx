import type { JobStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { STATUS_LABEL } from "@/lib/format";

const VARIANT: Record<JobStatus, "default" | "secondary" | "outline" | "destructive"> = {
  AWAITING_QUOTE: "outline",
  PENDING_SCOPE_REVIEW: "outline",
  QUEUED: "secondary",
  SCOPED: "secondary",
  IN_PROGRESS: "default",
  AUTOMATED_REVIEW: "secondary",
  IN_REVIEW: "secondary",
  REVIEW_FAILED: "destructive",
  CHANGES_REQUESTED: "destructive",
  FINAL_CHECK: "outline",
  DELIVERED: "default",
  ACCEPTED: "default",
  CANCELED: "outline",
};

export function StatusBadge({ status }: { status: JobStatus }) {
  return <Badge variant={VARIANT[status]}>{STATUS_LABEL[status]}</Badge>;
}
