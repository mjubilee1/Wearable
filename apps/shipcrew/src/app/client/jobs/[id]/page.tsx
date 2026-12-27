import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { StatusBadge } from "@/components/status-badge";
import { StatusTimeline } from "@/components/status-timeline";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { acceptQuote } from "@/lib/actions";
import { formatDate, money } from "@/lib/format";
import { getJob } from "@/lib/queries";

async function ClientJob({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await getJob(id);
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

      {job.status !== "AWAITING_QUOTE" ? <StatusTimeline status={job.status} /> : null}

      {job.quote ? (
        <Card>
          <CardHeader>
            <CardTitle>{job.quote.accepted ? "Accepted quote" : "AI scoping result"}</CardTitle>
            <CardDescription>Flat price. You buy the finished result.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>{job.quote.scope}</p>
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
              <form action={acceptQuote}>
                <input type="hidden" name="jobId" value={job.id} />
                <Button type="submit">Accept quote</Button>
              </form>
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
