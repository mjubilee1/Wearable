import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { claimJob } from "@/lib/actions";
import { money } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { DEFAULT_DEVELOPER_ID } from "@/lib/session";

async function DeveloperBoard() {
  const [openJobs, mine, developer] = await Promise.all([
    prisma.job.findMany({
      where: { status: "SCOPED", developerId: null },
      include: { quote: true, client: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.job.findMany({
      where: { developerId: { not: null } },
      include: { quote: true, client: true, payout: true, developer: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.developer.findUnique({ where: { id: DEFAULT_DEVELOPER_ID } }),
  ]);

  const earnings = mine
    .filter((job) => job.developerId === DEFAULT_DEVELOPER_ID)
    .reduce((sum, job) => sum + (job.payout?.amount ?? 0), 0);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-10">
      <div>
        <p className="text-sm text-muted-foreground">{developer?.name} · {developer?.school}</p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Developer workspace</h1>
        <p className="mt-2 text-muted-foreground">Paid earnings on delivered jobs: {money(earnings)}</p>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Open jobs</h2>
        {openJobs.length === 0 ? (
          <p className="text-muted-foreground">No accepted jobs waiting to be claimed.</p>
        ) : (
          openJobs.map((job) => (
            <Card key={job.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>{job.title}</CardTitle>
                  <CardDescription>
                    {job.client.company} · You earn {job.quote ? money(job.quote.developerPay) : "—"}
                  </CardDescription>
                </div>
                <StatusBadge status={job.status} />
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-muted-foreground">{job.request}</p>
                <form action={claimJob}>
                  <input type="hidden" name="jobId" value={job.id} />
                  <Button type="submit">Claim job</Button>
                </form>
              </CardContent>
            </Card>
          ))
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Active jobs</h2>
        {mine.map((job) => (
          <Link key={job.id} href={`/developer/jobs/${job.id}`}>
            <Card className="transition-colors hover:bg-muted/40">
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>{job.title}</CardTitle>
                  <CardDescription>
                    {job.developer?.name} · {job.client.company} · Earn {job.quote ? money(job.quote.developerPay) : "—"}
                    {job.payout ? ` · ${job.payout.status.toLowerCase()}` : ""}
                  </CardDescription>
                </div>
                <StatusBadge status={job.status} />
              </CardHeader>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}

export default function DeveloperPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DeveloperBoard />
    </Suspense>
  );
}
