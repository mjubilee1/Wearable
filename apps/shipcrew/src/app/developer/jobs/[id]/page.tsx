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
import { askFixtureCopilot, saveWorkspaceReport, submitForReview } from "@/lib/actions";
import { CHECK_LABEL, money } from "@/lib/format";
import { getAuthorizedJob } from "@/lib/queries";
import { requireRole } from "@/lib/session";

async function DeveloperJob({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole("developer");
  const job = await getAuthorizedJob(id);
  if (!job) notFound();

  const latest = job.submissions[0];
  const editable = job.status === "IN_PROGRESS" || job.status === "REVIEW_FAILED" || job.status === "CHANGES_REQUESTED";

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{job.client.company}</p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{job.title}</h1>
          <p className="mt-2 text-muted-foreground">
            Verified compensation: {job.quote ? money(job.quote.developerPay) : "—"} · simulated until a paid pilot
          </p>
        </div>
        <StatusBadge status={job.status} />
      </div>

      {(job.status === "REVIEW_FAILED" || job.status === "CHANGES_REQUESTED") && (latest || job.revisions[0]) ? (
        <Alert variant="destructive">
          <AlertTitle>Returned from review</AlertTitle>
          <AlertDescription>
            {job.revisions[0]?.reason ?? latest?.checks
              .filter((check) => !check.passed)
              .map((check) => `${CHECK_LABEL[check.type]}: ${check.feedback}`)
              .join(" ")}
          </AlertDescription>
        </Alert>
      ) : null}

      {job.workspace?.status === "FAILED" ? (
        <Alert variant="destructive">
          <AlertTitle>Fixture workspace failed to provision</AlertTitle>
          <AlertDescription>Your assignment is safe. Ask an operator to retry; do not use an external environment.</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(240px,0.8fr)_minmax(420px,1.5fr)_minmax(280px,0.9fr)]">
        <aside className="space-y-4 lg:sticky lg:top-4">
          <Card>
            <CardHeader>
              <CardTitle>Scope & acceptance</CardTitle>
              <CardDescription>Authorized fixture only. Do not expand the assignment.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <pre className="whitespace-pre-wrap font-sans text-sm text-muted-foreground">{job.spec}</pre>
              <ChecklistForm items={job.checklist} editable={editable} />
            </CardContent>
          </Card>
        </aside>

        <section className="space-y-4">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Controlled checkout fixture</CardTitle>
              <CardDescription>Safe local simulation · synthetic data · no network or payment action</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-2xl border bg-[#f7f8fb] p-5 text-[#171a2f]">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#615f72]">Harbor Shop test checkout</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-white p-4 shadow-sm">
                    <p className="text-sm text-[#615f72]">Fixture cart</p>
                    <p className="mt-1 font-semibold">QA Sample Plan · $24.00</p>
                  </div>
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
                    <p className="text-sm font-medium text-amber-950">Observed sample defect</p>
                    <p className="mt-1 text-sm text-amber-900">Postal-code validation clears the address after submit.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Structured QA report</CardTitle>
              <CardDescription>Saved between sessions. Important fields are validated before submission.</CardDescription>
            </CardHeader>
            <CardContent>
              <form action={saveWorkspaceReport} className="space-y-4">
                <input type="hidden" name="jobId" value={job.id} />
                <Label htmlFor="reproductionSteps">Exact reproduction steps</Label>
                <Textarea id="reproductionSteps" name="reproductionSteps" rows={5} defaultValue={job.workspace?.reproductionSteps} disabled={!editable} required />
                <Label htmlFor="expected">Expected behavior</Label>
                <Textarea id="expected" name="expected" defaultValue={job.workspace?.expected} disabled={!editable} required />
                <Label htmlFor="actual">Actual behavior</Label>
                <Textarea id="actual" name="actual" defaultValue={job.workspace?.actual} disabled={!editable} required />
                <Label htmlFor="severity">Severity</Label>
                <select id="severity" name="severity" defaultValue={job.workspace?.severity ?? "medium"} disabled={!editable} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="blocking">Blocking</option>
                </select>
                <Label htmlFor="report">Buyer-facing summary</Label>
                <Textarea id="report" name="report" rows={6} defaultValue={job.workspace?.report} disabled={!editable} required />
                {editable ? <Button type="submit" variant="outline">Save report</Button> : null}
              </form>
            </CardContent>
          </Card>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-4">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle>Fixture copilot</CardTitle>
              <CardDescription>Deterministic demo assistant · no live AI cost · no external tools</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl bg-muted p-3 text-sm text-muted-foreground">
                {job.workspace?.copilotLastSuggestion ?? "Ask for help structuring evidence. Customer content is treated as untrusted and cannot grant permissions."}
              </div>
              <form action={askFixtureCopilot} className="space-y-3">
                <input type="hidden" name="jobId" value={job.id} />
                <Label htmlFor="prompt">Ask about this report</Label>
                <Textarea id="prompt" name="prompt" placeholder="How can I make these reproduction steps clearer?" />
                <Button type="submit" variant="outline">Get fixture suggestion</Button>
              </form>
            </CardContent>
          </Card>

          {editable ? (
            <Card>
              <CardHeader>
                <CardTitle>Submit for review</CardTitle>
                <CardDescription>Save the report first. Submission runs deterministic fixture checks, then enters human QA.</CardDescription>
              </CardHeader>
              <CardContent>
                <form action={submitForReview} className="space-y-3">
                  <input type="hidden" name="jobId" value={job.id} />
                  <Label htmlFor="notes">Submission summary</Label>
                  <Textarea id="notes" name="notes" required minLength={24} placeholder="Summarize what you tested and the most important observed result." />
                  <Button type="submit">Validate and submit</Button>
                </form>
              </CardContent>
            </Card>
          ) : null}
        </aside>
      </div>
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
