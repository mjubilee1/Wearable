import type { JobStatus } from "@prisma/client";
import { TIMELINE_STEPS, timelineIndex } from "@/lib/format";
import { cn } from "@/lib/utils";

export function StatusTimeline({ status }: { status: JobStatus }) {
  const current = timelineIndex(status);

  return (
    <ol className="grid gap-2 sm:grid-cols-4 lg:grid-cols-7" aria-label="Order progress">
      {TIMELINE_STEPS.map((step, index) => {
        const complete = current > index || status === "ACCEPTED";
        const active = current === index && status !== "ACCEPTED";
        return (
          <li
            key={step.key}
            className={cn(
              "rounded-lg border px-3 py-2",
              complete && "border-primary/30 bg-primary/5",
              active && "border-primary bg-primary text-primary-foreground",
              !complete && !active && "border-border bg-card text-muted-foreground",
            )}
          >
            <p className="text-xs uppercase tracking-wide opacity-70">Step {index + 1}</p>
            <p className="font-medium">{step.label}</p>
          </li>
        );
      })}
    </ol>
  );
}
