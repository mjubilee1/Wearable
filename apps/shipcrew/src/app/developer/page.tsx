import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { acceptOffer, declineOffer, setAvailability } from "@/lib/actions";
import { formatDateTime, money } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { DEFAULT_DEVELOPER_ID, requirePageRole } from "@/lib/session";

async function DeveloperBoard() {
  await requirePageRole("developer");
  await io();
  const [offers, mine, developer] = await Promise.all([
    prisma.offer.findMany({
      where: {
        developerId: DEFAULT_DEVELOPER_ID,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
      include: { job: { include: { quote: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.job.findMany({
      where: { developerId: DEFAULT_DEVELOPER_ID },
      include: { quote: true, client: true, payout: true, developer: true, ledgerEntries: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.developer.findUnique({
      where: { id: DEFAULT_DEVELOPER_ID },
      include: {
        disciplineProfiles: { include: { discipline: true } },
        qualifications: {
          include: { templateVersion: { include: { serviceTemplate: true } } },
        },
      },
    }),
  ]);

  const earnings = mine.reduce(
    (sum, job) =>
      sum +
      job.ledgerEntries
        .filter((entry) => entry.type === "WORKER_EARNING_RELEASED")
        .reduce((subtotal, entry) => subtotal + entry.amount, 0),
    0,
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-10">
      <div>
        <p className="text-sm text-muted-foreground">{developer?.name} · {developer?.school}</p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Worker dispatch</h1>
        <p className="mt-2 text-muted-foreground">
          Verified demo earnings: {money(earnings)} · simulated ledger, no money moved
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        {developer?.disciplineProfiles.map((profile) => (
          <Card key={profile.id}>
            <CardHeader>
              <CardDescription>{profile.discipline.title}</CardDescription>
              <CardTitle>{profile.tier} tier · {profile.eligible ? "Eligible profile" : "Not dispatch eligible"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>Entry workers can accept bounded templates after passing the matching qualification.</p>
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>Approved assignment progress</span>
                  <span>{Math.min(developer.jobsCompleted, 10)}/10</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(developer.jobsCompleted * 10, 100)}%` }} />
                </div>
              </div>
              <p>Next milestone: {profile.nextMilestone}</p>
            </CardContent>
          </Card>
        ))}
        {developer?.qualifications.map((qualification) => (
          <Card key={qualification.id}>
            <CardHeader>
              <CardDescription>{qualification.templateVersion.serviceTemplate.title}</CardDescription>
              <CardTitle>Qualification {qualification.status.toLowerCase()}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {qualification.evidenceSummary}
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="rounded-3xl border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">Availability</p>
            <h2 className="mt-1 text-2xl font-semibold">{developer?.isOnline ? "You’re online" : "You’re offline"}</h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              {developer?.isOnline
                ? `Eligible for release-QA offers until ${formatDateTime(developer.onlineUntil)}. Going offline stops new offers, never active work.`
                : "Going online is voluntary. Declining an offer has no penalty and does not affect qualification."}
            </p>
          </div>
          <form action={setAvailability}>
            <input type="hidden" name="online" value={developer?.isOnline ? "false" : "true"} />
            <Button type="submit" size="lg" variant={developer?.isOnline ? "outline" : "default"}>
              {developer?.isOnline ? "Go offline" : "Go online"}
            </Button>
          </form>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Your offers</h2>
          <p className="text-sm text-muted-foreground">Sanitized details only. Customer resources unlock after acceptance.</p>
        </div>
        {offers.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-muted-foreground">
              {developer?.isOnline
                ? "No compatible work is waiting right now. We do not fabricate demand or promised income."
                : "Go online to receive compatible, operator-approved offers."}
            </CardContent>
          </Card>
        ) : (
          offers.map((offer) => (
            <Card key={offer.id} className="border-primary/20">
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>{offer.job.title}</CardTitle>
                  <CardDescription>
                    Release QA · {offer.job.quote ? money(offer.job.quote.developerPay) : "—"} simulated pay · {offer.job.quote?.estimatedMinutesMin}–{offer.job.quote?.estimatedMinutesMax} min
                  </CardDescription>
                </div>
                <span className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-medium text-success">Offer pending</span>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Verify an authorized fixture flow, document exact reproduction steps, and deliver an operator-reviewed QA report.
                </p>
                <p className="text-sm text-muted-foreground">Offer expires {formatDateTime(offer.expiresAt)}. Declining has no penalty.</p>
                <div className="flex flex-wrap gap-3">
                  <form action={acceptOffer}>
                    <input type="hidden" name="offerId" value={offer.id} />
                    <Button type="submit">Accept offer</Button>
                  </form>
                  <form action={declineOffer}>
                    <input type="hidden" name="offerId" value={offer.id} />
                    <Button type="submit" variant="outline">Decline</Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </section>

      <section className="grid gap-4">
        <h2 className="text-xl font-semibold">Assignments and history</h2>
        {mine.map((job) => (
          <Link key={job.id} href={`/developer/jobs/${job.id}`} className="block">
            <Card className="transition-colors hover:bg-muted/40">
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>{job.title}</CardTitle>
                  <CardDescription>
                    {job.client.company} · {job.quote ? money(job.quote.developerPay) : "—"} simulated compensation
                    {job.payout
                      ? job.payout.status === "PAID"
                        ? " · buyer accepted, demo earning released"
                        : " · delivery ready, demo earning awaits buyer acceptance"
                      : ""}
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
