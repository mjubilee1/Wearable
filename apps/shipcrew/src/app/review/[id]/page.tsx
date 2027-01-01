import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CHECK_LABEL } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { DEFAULT_DEVELOPER_ID, getRole } from "@/lib/session";

async function ReviewDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const role = await getRole();
  if (role === "client") notFound();
  const submission = await prisma.submission.findFirst({
    where: {
      id,
      ...(role === "developer" ? { developerId: DEFAULT_DEVELOPER_ID } : {}),
    },
    include: { job: true, developer: true, checks: true },
  });
  if (!submission) notFound();

  const passed = submission.checks.every((check) => check.passed);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{submission.developer.name}</p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{submission.job.title}</h1>
        </div>
        <StatusBadge status={submission.job.status} />
      </div>

      <Alert variant={passed ? "default" : "destructive"}>
        <AlertTitle>{passed ? "Automated review passed" : "Automated review failed"}</AlertTitle>
        <AlertDescription>
          {passed
            ? "This submission moved to the human QA queue."
            : "The assignment went back to the worker with the feedback below."}
        </AlertDescription>
      </Alert>

      {role === "developer" ? (
        <Link href={`/developer/jobs/${submission.job.id}`} className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-medium hover:bg-muted">
          Return to assignment workspace
        </Link>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Submission notes</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground">{submission.notes}</CardContent>
      </Card>

      <div className="grid gap-4">
        {submission.checks.map((check) => (
          <Card key={check.id}>
            <CardHeader>
              <CardTitle>{CHECK_LABEL[check.type]}</CardTitle>
              <CardDescription>{check.passed ? "Pass" : "Fail"} · {check.summary}</CardDescription>
            </CardHeader>
            <CardContent className="text-muted-foreground">{check.feedback}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ReviewDetail params={params} />
    </Suspense>
  );
}
