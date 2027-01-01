import Link from "next/link";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getRole } from "@/lib/session";
import { getServiceCatalog, isPurchasableDiscipline } from "@/lib/catalog";

const STEPS = [
  { n: "01", title: "Describe the release risk", body: "Share an authorized fixture or staging flow and the outcome you need verified. No test plan required." },
  { n: "02", title: "Approve a bounded QA scope", body: "A fixture scoper drafts acceptance criteria, exclusions, effort, and a fixed-price hypothesis for your review." },
  { n: "03", title: "A qualified worker executes", body: "ShipCrew dispatches an operator-approved assignment with explicit pay and a controlled evidence workspace." },
  { n: "04", title: "Review verified evidence", body: "Deterministic checks and human QA happen before you accept the reproducible report." },
];

const EXAMPLES = [
  { title: "Checkout release smoke test", price: "$120 hypothesis" },
  { title: "Mobile signup bug reproduction", price: "$120 hypothesis" },
  { title: "Payment validation QA pass", price: "$180 hypothesis" },
];

async function RoleAwareActions({ compact = false }: { compact?: boolean }) {
  const role = await getRole();
  const primary =
    role === "developer"
      ? { href: "/developer", label: "Open worker dispatch" }
      : role === "reviewer"
        ? { href: "/review", label: "Open review queue" }
      : role === "admin"
        ? { href: "/admin", label: "Open operations" }
        : { href: "/submit", label: "Submit work" };

  return (
    <div className="flex flex-wrap gap-3">
      <Link href={primary.href} className={buttonVariants({ size: compact ? "default" : "lg", className: compact ? "" : "h-11 px-5" })}>
        {primary.label}
      </Link>
      {!compact && role === "client" ? (
        <Link href="/client" className={buttonVariants({ size: "lg", variant: "outline", className: "h-11 px-5" })}>
          View client work
        </Link>
      ) : null}
    </div>
  );
}

async function CatalogSection() {
  const catalog = await getServiceCatalog();
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16">
      <p className="text-sm font-medium tracking-[0.14em] text-primary uppercase">Versioned service catalog</p>
      <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight">Start with an outcome that can be verified</h2>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Only engineering release QA is a paid-pilot candidate. Other disciplines are visibly synthetic demos and cannot be purchased.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {catalog.map((discipline) => {
          const purchasable = isPurchasableDiscipline(discipline.launchStatus);
          return (
            <Card key={discipline.id} className={purchasable ? "border-primary/30" : "bg-muted/30"}>
              <CardHeader>
                <CardDescription>{purchasable ? "Paid-pilot candidate" : "Synthetic demo · unavailable"}</CardDescription>
                <CardTitle>{discipline.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>{discipline.description}</p>
                {discipline.templates.map((template) => (
                  <p key={template.id} className="font-medium text-foreground">
                    {template.title} · v{template.versions[0]?.version ?? "—"}
                  </p>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-border/80">
        <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_90%_0%,rgba(224,122,61,0.18),transparent_55%),linear-gradient(180deg,#efe4d4_0%,#f6f1e8_70%)]" />
        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-20">
          <p className="text-sm font-medium tracking-[0.16em] text-primary uppercase">
            Managed release QA for software teams
          </p>
          <h1 className="font-heading max-w-3xl text-5xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
            Ship releases with evidence, not crossed fingers.
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Turn a messy release concern into a bounded QA assignment, dispatch it to a qualified early-career
            worker, and receive a human-reviewed, reproducible report. This Phase 1 experience uses fixtures and simulated economics.
          </p>
          <Suspense fallback={<div className="h-11 w-40 rounded-lg bg-muted" />}>
            <RoleAwareActions />
          </Suspense>
        </div>
      </section>

      <Suspense fallback={<div className="mx-auto h-72 w-full max-w-6xl animate-pulse rounded-3xl bg-muted" />}>
        <CatalogSection />
      </Suspense>

      <section className="mx-auto w-full max-w-6xl px-4 py-16">
        <h2 className="font-heading text-3xl font-semibold tracking-tight">How it works</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {STEPS.map((step) => (
            <Card key={step.n}>
              <CardHeader>
                <CardDescription className="font-medium tracking-[0.14em] text-copper uppercase">
                  {step.n}
                </CardDescription>
                <CardTitle className="font-heading text-xl">{step.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">{step.body}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-border/80 bg-card/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-16">
          <h2 className="font-heading text-3xl font-semibold tracking-tight">Example jobs</h2>
          <p className="mt-2 text-muted-foreground">Validation hypotheses only. This demo does not charge buyers or move worker funds.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {EXAMPLES.map((job) => (
              <Card key={job.title}>
                <CardHeader>
                  <CardTitle className="font-heading text-xl">{job.title}</CardTitle>
                  <CardDescription>Typical turnaround in a few days</CardDescription>
                </CardHeader>
                <CardContent className="font-heading text-3xl font-semibold text-primary">{job.price}</CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-4 py-16">
        <h2 className="font-heading text-3xl font-semibold tracking-tight">Ready to make the next release observable?</h2>
        <p className="max-w-xl text-muted-foreground">
          Submit the flow, approve a bounded scope, and follow the evidence through dispatch, worker execution, human QA, and buyer acceptance.
        </p>
        <Suspense fallback={<div className="h-10 w-32 rounded-lg bg-muted" />}>
          <RoleAwareActions compact />
        </Suspense>
      </section>
    </div>
  );
}
