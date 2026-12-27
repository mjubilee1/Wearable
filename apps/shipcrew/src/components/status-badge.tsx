import type { JobStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { STATUS_LABEL } from "@/lib/format";

const VARIANT: Record<JobStatus, "default" | "secondary" | "outline" | "destructive"> = {
  AWAITING_QUOTE: "outline",
  SCOPED: "secondary",
  IN_PROGRESS: "default",
  AUTOMATED_REVIEW: "secondary",
  REVIEW_FAILED: "destructive",
  FINAL_CHECK: "outline",
  DELIVERED: "default",
};

export function StatusBadge({ status }: { status: JobStatus }) {
  return <Badge variant={VARIANT[status]}>{STATUS_LABEL[status]}</Badge>;
}
