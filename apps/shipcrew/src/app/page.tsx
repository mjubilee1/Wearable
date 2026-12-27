import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const STEPS = [
  { n: "01", title: "Submit the messy job", body: "Tell us what is broken, which tools you use, and any links. No spec required." },
  { n: "02", title: "Get a flat quote", body: "Mock AI scoping turns the request into a scope, checklist, and a single price." },
  { n: "03", title: "A new-grad developer builds it", body: "ShipCrew assigns the work. You never manage a developer or sit in standups." },
  { n: "04", title: "Review before it ships", body: "Automated checks and an admin spot-check run before the finished result is delivered." },
];

const EXAMPLES = [
  { title: "Connect Shopify to QuickBooks", price: "$450" },
  { title: "Fix broken WordPress contact form", price: "$150" },
  { title: "Zapier/API automation", price: "$300" },
];

export default function LandingPage() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-border/80">
        <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_90%_0%,rgba(224,122,61,0.18),transparent_55%),linear-gradient(180deg,#efe4d4_0%,#f6f1e8_70%)]" />
        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-20">
          <p className="text-sm font-medium tracking-[0.16em] text-primary uppercase">
            Managed software for small businesses
          </p>
          <h1 className="font-heading max-w-3xl text-5xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
            Messy dev work, done. Flat price.
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Integrations, automations, and fixes to existing sites. AI-backed new-grad developers do the work.
            An automated review pipeline checks quality before anything ships. You buy a finished result.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/submit" className={buttonVariants({ size: "lg", className: "h-11 px-5" })}>
              Submit a job
            </Link>
            <Link href="/client" className={buttonVariants({ size: "lg", variant: "outline", className: "h-11 px-5" })}>
              View client jobs
            </Link>
          </div>
        </div>
      </section>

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
          <p className="mt-2 text-muted-foreground">Flat prices. No hourly billing, no developer management.</p>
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
        <h2 className="font-heading text-3xl font-semibold tracking-tight">Ready to hand off the messy work?</h2>
        <p className="max-w-xl text-muted-foreground">
          Submit the job, accept the quote, and wait for delivery. Switch roles in the header to walk the developer and admin sides of the demo.
        </p>
        <Link href="/submit" className={buttonVariants({ size: "lg" })}>
          Submit a job
        </Link>
      </section>
    </div>
  );
}
