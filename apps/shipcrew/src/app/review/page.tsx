import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { DEFAULT_DEVELOPER_ID, requirePageRole } from "@/lib/session";

async function ReviewIndex() {
  const { role } = await requirePageRole("developer", "admin");
  const submissions = await prisma.submission.findMany({
    where: role === "developer" ? { developerId: DEFAULT_DEVELOPER_ID } : {},
    orderBy: { createdAt: "desc" },
    include: { job: true, developer: true, checks: true },
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">Review pipeline</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Each submission runs deterministic fixture checks before human QA.
        Failures return with evidence-based feedback; no AI-only score releases a delivery.
      </p>
      <div className="mt-8 grid gap-4">
        {submissions.map((submission) => {
          const passed = submission.checks.every((check) => check.passed);
          return (
            <Link key={submission.id} href={`/review/${submission.id}`}>
              <Card className="transition-colors hover:bg-muted/40">
                <CardHeader className="flex flex-row items-start justify-between gap-4">
                  <div>
                    <CardTitle>{submission.job.title}</CardTitle>
                    <CardDescription>
                      {submission.developer.name} · {passed ? "Passed automated checks" : "Failed automated checks"}
                    </CardDescription>
                  </div>
                  <StatusBadge status={submission.job.status} />
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function ReviewPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ReviewIndex />
    </Suspense>
  );
}
