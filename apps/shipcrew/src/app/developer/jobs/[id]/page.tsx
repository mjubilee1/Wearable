import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChecklistForm } from "@/components/checklist-form";
import { PageSkeleton } from "@/components/page-skeleton";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveDeveloperNotes, submitForReview } from "@/lib/actions";
import { CHECK_LABEL, money } from "@/lib/format";
import { getJob } from "@/lib/queries";

async function DeveloperJob({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await getJob(id);
  if (!job) notFound();

  const latest = job.submissions[0];
  const editable = job.status === "IN_PROGRESS" || job.status === "REVIEW_FAILED";

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{job.client.company}</p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{job.title}</h1>
          <p className="mt-2 text-muted-foreground">
            Earnings for this job: {job.quote ? money(job.quote.developerPay) : "—"}
          </p>
        </div>
        <StatusBadge status={job.status} />
      </div>

      {job.status === "REVIEW_FAILED" && latest ? (
        <Alert variant="destructive">
          <AlertTitle>Returned from review</AlertTitle>
          <AlertDescription>
            {latest.checks
              .filter((check) => !check.passed)
              .map((check) => `${CHECK_LABEL[check.type]}: ${check.feedback}`)
              .join(" ")}
          </AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>AI-generated spec</CardTitle>
          <CardDescription>Work from this spec. Do not expand the job without a new quote.</CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="whitespace-pre-wrap font-sans text-sm text-muted-foreground">{job.spec}</pre>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Checklist</CardTitle>
          <CardDescription>Build, test, screenshots, and client notes.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChecklistForm items={job.checklist} editable={editable} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Questions and notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action={saveDeveloperNotes} className="space-y-3">
            <input type="hidden" name="jobId" value={job.id} />
            <Label htmlFor="developerNotes">Notes for ShipCrew</Label>
            <Textarea
              id="developerNotes"
              name="developerNotes"
              defaultValue={job.developerNotes ?? ""}
              placeholder="Ask a question or leave a handoff note. Do not paste passwords or API keys."
            />
            <Button type="submit" variant="outline">
              Save notes
            </Button>
          </form>

          {editable ? (
            <form action={submitForReview} className="space-y-3 border-t pt-4">
              <input type="hidden" name="jobId" value={job.id} />
              <Label htmlFor="notes">Submission notes</Label>
              <Textarea
                id="notes"
                name="notes"
                required
                placeholder="What changed, where it lives, and how the client can confirm it."
              />
              <Button type="submit">Submit for review</Button>
            </form>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

export default function DeveloperJobPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DeveloperJob params={params} />
    </Suspense>
  );
}
