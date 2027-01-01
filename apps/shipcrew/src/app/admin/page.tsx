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
import { requireRole } from "@/lib/session";
import type { JobStatus } from "@prisma/client";

const STATUS_ORDER: JobStatus[] = [
  "AWAITING_QUOTE",
  "PENDING_SCOPE_REVIEW",
  "QUEUED",
  "SCOPED",
  "IN_PROGRESS",
  "REVIEW_FAILED",
  "AUTOMATED_REVIEW",
  "IN_REVIEW",
  "CHANGES_REQUESTED",
  "FINAL_CHECK",
  "DELIVERED",
  "ACCEPTED",
  "CANCELED",
];

async function AdminDashboard() {
  await requireRole("admin");
  const [jobs, developers] = await Promise.all([
    prisma.job.findMany({
      include: { client: true, developer: true, quote: true },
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

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STATUS_ORDER.map((status) => (
          <Card key={status} size="sm">
            <CardHeader>
              <CardDescription>{STATUS_LABEL[status]}</CardDescription>
              <CardTitle className="text-2xl">{jobs.filter((job) => job.status === status).length}</CardTitle>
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
                <p className="max-w-3xl text-sm text-muted-foreground">{job.request}</p>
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
                  {job.client.company} · {job.developer?.name ?? "Unassigned"} · Client {job.quote ? money(job.quote.clientPrice) : "—"} · Developer {job.quote ? money(job.quote.developerPay) : "—"}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <form action={approveJob}>
                  <input type="hidden" name="jobId" value={job.id} />
                  <Button type="submit">Approve and deliver</Button>
                </form>
                <form action={rejectJob} className="flex flex-1 flex-wrap gap-2">
                  <input type="hidden" name="jobId" value={job.id} />
                  <Input name="feedback" placeholder="Reason for sending it back" className="sm:max-w-sm" />
                  <Button type="submit" variant="outline">
                    Reject
                  </Button>
                </form>
              </CardContent>
            </Card>
          ))
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">All jobs</h2>
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Job</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Client price</TableHead>
                  <TableHead>Developer pay</TableHead>
                  <TableHead>Margin</TableHead>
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
        <h2 className="text-xl font-semibold">Developer roster</h2>
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Developer</TableHead>
                  <TableHead>School</TableHead>
                  <TableHead>Jobs completed</TableHead>
                  <TableHead>Review pass rate</TableHead>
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
