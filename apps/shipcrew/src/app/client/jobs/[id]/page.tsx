import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { StatusBadge } from "@/components/status-badge";
import { StatusTimeline } from "@/components/status-timeline";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { acceptDelivery, acceptQuote, requestRevision } from "@/lib/actions";
import { formatDate, money } from "@/lib/format";
import { getAuthorizedJob } from "@/lib/queries";
import { requirePageRole } from "@/lib/session";

async function ClientJob({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requirePageRole("client");
  const job = await getAuthorizedJob(id);
  if (!job) notFound();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{job.client.company}</p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{job.title}</h1>
        </div>
        <StatusBadge status={job.status} />
      </div>

      <StatusTimeline status={job.status} />

      {job.quote ? (
        <Card>
          <CardHeader>
            <CardTitle>{job.quote.accepted ? "Approved scope" : "Review the fixture-generated scope"}</CardTitle>
            <CardDescription>
              Fixed-price hypothesis · {job.quote.estimatedMinutesMin}–{job.quote.estimatedMinutesMax} minutes · no charge in this demo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {job.quote.accepted ? <p>{job.quote.scope}</p> : null}
            <p className="text-3xl font-semibold">{money(job.quote.clientPrice)}</p>
            <div>
              <p className="mb-2 text-sm font-medium">Checklist</p>
              <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                {job.checklist.map((item) => (
                  <li key={item.id}>{item.title}</li>
                ))}
              </ul>
            </div>
            {!job.quote.accepted ? (
              <form action={acceptQuote} className="space-y-3">
                <input type="hidden" name="jobId" value={job.id} />
                <Label htmlFor="scope">Editable scope draft</Label>
                <Textarea id="scope" name="scope" rows={6} defaultValue={job.quote.scope} required />
                <p className="text-sm text-muted-foreground">Edit the outcome and boundaries. Price is calculated server-side and cannot be changed here.</p>
                <Button type="submit">Approve scope for operator review</Button>
              </form>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {job.status === "PENDING_SCOPE_REVIEW" ? (
        <Alert>
          <AlertTitle>Operator safety review</AlertTitle>
          <AlertDescription>
            Your scope is approved. A ShipCrew operator must confirm authorization, exclusions, and worker fit before dispatch.
          </AlertDescription>
        </Alert>
      ) : null}

      {job.status === "QUEUED" ? (
        <Alert>
          <AlertTitle>Awaiting qualified availability</AlertTitle>
          <AlertDescription>
            No instant-match claim is being made. We’ll show an assignment only after a qualified worker accepts.
          </AlertDescription>
        </Alert>
      ) : null}

      {job.artifacts.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Verified deliverable</CardTitle>
            <CardDescription>
              Worker evidence independently reviewed by{" "}
              {job.submissions[0]?.independentReview?.reviewer.name ?? "the reviewer queue"}.
              Review the report before accepting.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {job.artifacts.map((artifact) => (
              <article key={artifact.id} className="rounded-xl border bg-muted/30 p-4">
                <h2 className="font-medium">{artifact.title}</h2>
                <pre className="mt-3 whitespace-pre-wrap font-sans text-sm text-muted-foreground">{artifact.content}</pre>
              </article>
            ))}
            {job.status === "DELIVERED" ? (
              <div className="grid gap-5 border-t pt-5 md:grid-cols-2">
                <form action={acceptDelivery} className="space-y-3">
                  <input type="hidden" name="jobId" value={job.id} />
                  <p className="text-sm text-muted-foreground">
                    Acceptance releases a simulated worker earning in the test ledger. No money moves.
                  </p>
                  <Button type="submit">Accept delivery</Button>
                </form>
                <form action={requestRevision} className="space-y-3">
                  <input type="hidden" name="jobId" value={job.id} />
                  <Label htmlFor="reason">Request an in-scope revision</Label>
                  <Textarea id="reason" name="reason" required minLength={12} placeholder="Describe which acceptance criterion needs another pass." />
                  <Button type="submit" variant="outline">Request revision</Button>
                </form>
              </div>
            ) : null}
            {job.status === "ACCEPTED" ? (
              <Alert>
                <AlertTitle>Delivery accepted</AlertTitle>
                <AlertDescription>The demo ledger now records the simulated earning as released.</AlertDescription>
              </Alert>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Request</CardTitle>
          <CardDescription>Deadline {formatDate(job.deadline)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-muted-foreground">
          <p>{job.request}</p>
          <p>Tools: {job.currentTools || "Not specified"}</p>
          <p>Links: {job.links || "None"}</p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ClientJobPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ClientJob params={params} />
    </Suspense>
  );
}
