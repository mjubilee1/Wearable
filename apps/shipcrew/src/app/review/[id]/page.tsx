import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { approveJob, rejectJob } from "@/lib/actions";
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
    include: {
      job: {
        include: {
          quote: true,
          checklist: { orderBy: { sortOrder: "asc" } },
          artifacts: { orderBy: { createdAt: "desc" } },
        },
      },
      developer: true,
      checks: true,
      criterionEvidence: { include: { checklistItem: true } },
      independentReview: { include: { reviewer: true } },
    },
  });
  if (!submission) notFound();

  const passed = submission.checks.every((check) => check.passed);
  const reportSections = submission.job.artifacts[0]?.content.split("\n\n") ?? [];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
      {role === "reviewer" ? (
        <Link href="/review" className="inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline">
          ← Back to review queue
        </Link>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{submission.developer.name}</p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{submission.job.title}</h1>
        </div>
        <StatusBadge status={submission.job.status} />
      </div>

      <Alert variant={passed ? "default" : "destructive"}>
        <AlertTitle>{passed ? "Ready for independent review" : "Automated review failed"}</AlertTitle>
        <AlertDescription>
          {passed
            ? role === "reviewer"
              ? "Verify the scoped report and each criterion below, then make an independent decision."
              : "This submission moved to the independent review queue."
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

      <Card>
        <CardHeader>
          <CardTitle>Scope and submitted report</CardTitle>
          <CardDescription>{submission.job.quote?.scope ?? submission.job.spec}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {reportSections.length ? (
            <div className="grid gap-3">
              {reportSections.map((section) => {
                const [label, ...lines] = section.split("\n");
                return (
                  <section key={section} className="rounded-lg border bg-background p-4 text-sm">
                    <h3 className="font-semibold text-foreground">{label}</h3>
                    <p className="mt-1 whitespace-pre-wrap leading-relaxed text-muted-foreground">
                      {lines.join("\n")}
                    </p>
                  </section>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No report artifact is attached.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Criterion evidence</CardTitle>
          <CardDescription>
            Every required criterion must pass before an independent reviewer can approve delivery.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {submission.criterionEvidence.map((evidence) => (
            <div key={evidence.id} className="rounded-lg border p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{evidence.checklistItem.title}</p>
                <Badge variant={evidence.status === "PASS" ? "default" : "destructive"}>
                  {evidence.status === "PASS" ? "Pass" : evidence.status.replaceAll("_", " ")}
                </Badge>
              </div>
              <p className="mt-2 text-muted-foreground">
                {evidence.validationMethod === "HUMAN"
                  ? "Independent human verification"
                  : evidence.validationMethod === "BOTH"
                    ? "Automated check plus human verification"
                    : "Deterministic automated verification"}
              </p>
            </div>
          ))}
          {submission.criterionEvidence.length === 0 ? (
            <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              Criterion evidence is missing. Approval is blocked until the worker resubmits against the versioned criteria.
            </p>
          ) : null}
          {submission.independentReview ? (
            <p className="text-sm text-muted-foreground">
              {submission.independentReview.decision} by {submission.independentReview.reviewer.name}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {role === "reviewer" && passed && ["IN_REVIEW", "FINAL_CHECK"].includes(submission.job.status) ? (
        <Card>
          <CardHeader>
            <CardTitle>Independent decision</CardTitle>
            <CardDescription>
              Verify the report and criterion evidence. You cannot review your own work.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <form action={approveJob} className="rounded-lg border bg-muted/30 p-4">
              <p className="mb-3 text-sm text-muted-foreground">Approve only when every criterion and the submitted report are verified.</p>
              <input type="hidden" name="jobId" value={submission.job.id} />
              <Button type="submit">Approve and deliver</Button>
            </form>
            <form action={rejectJob} className="space-y-3 rounded-lg border bg-muted/30 p-4">
              <input type="hidden" name="jobId" value={submission.job.id} />
              <Label htmlFor="review-feedback">Revision reason</Label>
              <Input
                id="review-feedback"
                name="feedback"
                required
                minLength={12}
                placeholder="Name the criterion and required change"
              />
              <p className="text-xs text-muted-foreground">At least 12 characters; make the next action specific.</p>
              <Button type="submit" variant="outline">Request revision</Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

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
