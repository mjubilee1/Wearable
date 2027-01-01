import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { approveJob, approveScope, rejectJob } from "@/lib/actions";
import { money, STATUS_LABEL } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requirePageRole } from "@/lib/session";
import type { JobStatus } from "@prisma/client";

const STATUS_ORDER: JobStatus[] = [
  "AWAITING_QUOTE",
  "PENDING_SCOPE_REVIEW",
  "QUEUED",
  "IN_PROGRESS",
  "IN_REVIEW",
  "REVIEW_FAILED",
  "DELIVERED",
  "ACCEPTED",
];

async function AdminDashboard() {
  await requirePageRole("admin");
  const [jobs, developers] = await Promise.all([
    prisma.job.findMany({
      include: {
        client: true,
        developer: true,
        quote: true,
        checklist: true,
        artifacts: { orderBy: { createdAt: "desc" } },
        submissions: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: { checks: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.developer.findMany({ orderBy: { name: "asc" } }),
  ]);

  const scopeReviews = jobs.filter((job) => job.status === "PENDING_SCOPE_REVIEW");
  const spotChecks = jobs.filter((job) => job.status === "IN_REVIEW" || job.status === "FINAL_CHECK");

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-10">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Operations control room</h1>
        <p className="mt-2 text-muted-foreground">Manual scope approval, honest dispatch, human QA, and an auditable demo ledger.</p>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STATUS_ORDER.map((status) => (
          <Card key={status} size="sm">
            <CardHeader>
              <CardDescription>{STATUS_LABEL[status]}</CardDescription>
              <p className="text-2xl font-semibold">{jobs.filter((job) => job.status === status).length}</p>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Scope and safety inbox</h2>
          <p className="text-sm text-muted-foreground">Confirm buyer authorization and bounded release-QA scope before any worker sees an offer.</p>
        </div>
        {scopeReviews.length === 0 ? (
          <p className="text-muted-foreground">No buyer-approved scopes need review.</p>
        ) : (
          scopeReviews.map((job) => (
            <Card key={job.id}>
              <CardHeader>
                <CardTitle>{job.title}</CardTitle>
                <CardDescription>{job.client.company} · fixture or authorized staging only · no production access</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-4">
                <div className="max-w-3xl space-y-3 text-sm text-muted-foreground">
                  <p>{job.request}</p>
                  <details className="rounded-lg border bg-muted/30 p-3">
                    <summary className="flex min-h-11 cursor-pointer items-center font-medium text-foreground">Inspect approved scope, criteria, and economics</summary>
                    <div className="mt-3 space-y-3">
                      <p className="font-medium text-foreground">
                        Buyer hypothesis {job.quote ? money(job.quote.clientPrice) : "—"} · worker compensation {job.quote ? money(job.quote.developerPay) : "—"}
                      </p>
                      <p>{job.quote?.scope}</p>
                      <pre className="whitespace-pre-wrap rounded-lg bg-background p-3 font-sans">{job.spec}</pre>
                    </div>
                  </details>
                </div>
                <form action={approveScope}>
                  <input type="hidden" name="jobId" value={job.id} />
                  <Button type="submit">Approve and dispatch</Button>
                </form>
              </CardContent>
            </Card>
          ))
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Spot-check queue</h2>
        {spotChecks.length === 0 ? (
          <p className="text-muted-foreground">No jobs waiting for a final check.</p>
        ) : (
          spotChecks.map((job) => (
            <Card key={job.id}>
              <CardHeader>
                <CardTitle>{job.title}</CardTitle>
                <CardDescription>
                  {job.client.company} · {job.developer?.name ?? "Unassigned"} · Buyer hypothesis {job.quote ? money(job.quote.clientPrice) : "—"} · Worker {job.quote ? money(job.quote.developerPay) : "—"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <details className="rounded-lg border bg-muted/30 p-3">
                  <summary className="flex min-h-11 cursor-pointer items-center font-medium">Inspect evidence before deciding</summary>
                  <div className="mt-3 space-y-4 text-sm text-muted-foreground">
                    <p>{job.submissions[0]?.notes ?? "No submission summary."}</p>
                    <p>{job.checklist.filter((item) => item.done).length}/{job.checklist.length} acceptance checks complete.</p>
                    {job.artifacts[0] ? (
                      <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-lg bg-background p-3 font-sans">{job.artifacts[0].content}</pre>
                    ) : (
                      <p>No QA report artifact is attached.</p>
                    )}
                  </div>
                </details>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <form action={approveJob}>
                  <input type="hidden" name="jobId" value={job.id} />
                  <Button type="submit" disabled={!job.artifacts[0]}>Approve and deliver</Button>
                </form>
                <form action={rejectJob} className="flex flex-1 flex-wrap gap-2">
                  <input type="hidden" name="jobId" value={job.id} />
                  <Input name="feedback" required minLength={12} placeholder="Actionable revision reason" className="sm:max-w-sm" />
                  <Button type="submit" variant="outline">
                    Reject
                  </Button>
                </form>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">All jobs</h2>
        <Card>
          <CardContent>
            <p className="mb-3 text-xs text-muted-foreground sm:hidden">Swipe the table to see status and simulated economics.</p>
            <Table className="min-w-[700px]">
              <caption className="sr-only">All fixture jobs with current status and simulated economics</caption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Job</TableHead>
                  <TableHead scope="col">Status</TableHead>
                  <TableHead scope="col">Client price</TableHead>
                  <TableHead scope="col">Worker pay</TableHead>
                  <TableHead scope="col">Margin</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jobs.map((job) => {
                  const price = job.quote?.clientPrice ?? 0;
                  const pay = job.quote?.developerPay ?? 0;
                  return (
                    <TableRow key={job.id}>
                      <TableCell>
                        <span className="font-medium">{job.title}</span>
                        <p className="text-xs text-muted-foreground">{job.client.company}</p>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={job.status} />
                      </TableCell>
                      <TableCell>{money(price)}</TableCell>
                      <TableCell>{money(pay)}</TableCell>
                      <TableCell>{money(price - pay)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Worker roster</h2>
        <Card>
          <CardContent>
            <p className="mb-3 text-xs text-muted-foreground sm:hidden">Swipe the table to see qualification history.</p>
            <Table className="min-w-[620px]">
              <caption className="sr-only">Fictional worker qualification history</caption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Worker</TableHead>
                  <TableHead scope="col">School</TableHead>
                  <TableHead scope="col">Fixture outcomes</TableHead>
                  <TableHead scope="col">Fixture pass rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {developers.map((developer) => (
                  <TableRow key={developer.id}>
                    <TableCell>{developer.name}</TableCell>
                    <TableCell>{developer.school}</TableCell>
                    <TableCell>{developer.jobsCompleted}</TableCell>
                    <TableCell>{Math.round(developer.reviewPassRate * 100)}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminDashboard />
    </Suspense>
  );
}
