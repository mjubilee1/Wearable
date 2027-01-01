import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, money } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { DEFAULT_CLIENT_ID, requirePageRole } from "@/lib/session";

async function ClientJobs() {
  await requirePageRole("client");
  const [client, jobs] = await Promise.all([
    prisma.client.findUnique({ where: { id: DEFAULT_CLIENT_ID } }),
    prisma.job.findMany({
      where: { clientId: DEFAULT_CLIENT_ID },
      orderBy: { updatedAt: "desc" },
      include: { quote: true, client: true },
    }),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Signed in as {client?.name} · development fixture account</p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">Release QA orders</h1>
        </div>
        <Link href="/submit" className={buttonVariants()}>
          Submit work
        </Link>
      </div>
      <div className="mt-8 grid gap-4">
        {jobs.map((job) => (
          <Link key={job.id} href={`/client/jobs/${job.id}`}>
            <Card className="transition-colors hover:bg-muted/40">
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>{job.title}</CardTitle>
                  <CardDescription>
                    {job.client.company} · Deadline {formatDate(job.deadline)}
                    {job.quote ? ` · ${money(job.quote.clientPrice)}` : ""}
                  </CardDescription>
                </div>
                <StatusBadge status={job.status} />
              </CardHeader>
              <CardContent className="text-muted-foreground">{job.request}</CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function ClientPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ClientJobs />
    </Suspense>
  );
}
