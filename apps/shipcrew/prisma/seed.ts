import { PrismaClient, type ChecklistCategory, type JobStatus, type ReviewCheckType } from "@prisma/client";

process.env.DATABASE_URL ??= "file:./dev.db";

const prisma = new PrismaClient();

type SeedCheck = {
  type: ReviewCheckType;
  passed: boolean;
  summary: string;
  feedback: string;
};

async function addChecklist(
  jobId: string,
  items: { title: string; category: ChecklistCategory; done?: boolean }[],
) {
  await prisma.checklistItem.createMany({
    data: items.map((item, index) => ({
      jobId,
      title: item.title,
      category: item.category,
      done: item.done ?? false,
      sortOrder: index,
    })),
  });
}

const standardChecklist = (done: boolean) =>
  [
    { title: "Confirm the fixture and synthetic test account are authorized", category: "BUILD" as const, done },
    { title: "Run the defined happy path from a clean session", category: "TEST" as const, done },
    { title: "Run one relevant failure or validation path", category: "TEST" as const, done },
    { title: "Record observable evidence without secrets or personal data", category: "SCREENSHOTS" as const, done },
    { title: "Write exact reproduction steps and a plain-language QA summary", category: "CLIENT_NOTES" as const, done },
  ];

async function addSubmission(jobId: string, developerId: string, notes: string, checks: SeedCheck[]) {
  await prisma.submission.create({
    data: {
      jobId,
      developerId,
      notes,
      checks: { create: checks },
    },
  });
}

const passingChecks: SeedCheck[] = [
  {
    type: "AI_CODE_REVIEW",
    passed: true,
    summary: "Change summary is specific and reviewable.",
    feedback: "AI review found a coherent change summary that matches the scoped job.",
  },
  {
    type: "TESTS",
    passed: true,
    summary: "Required test steps are marked complete.",
    feedback: "Happy-path and failure-path checks were recorded on the job checklist.",
  },
  {
    type: "SECURITY_SCAN",
    passed: true,
    summary: "No credential leaks detected in the submission notes.",
    feedback: "Security scan did not find secrets or unsafe handling in the submitted notes.",
  },
  {
    type: "CHECKLIST",
    passed: true,
    summary: "5/5 checklist items complete.",
    feedback: "Build, test, screenshot, and client-note steps are all checked off.",
  },
];

async function createJob(input: {
  id: string;
  title: string;
  request: string;
  currentTools: string;
  links: string;
  deadline?: Date;
  status: JobStatus;
  spec: string;
  clientId: string;
  developerId?: string;
  clientPrice: number;
  developerPay: number;
  accepted: boolean;
  checklistDone: boolean;
  developerNotes?: string;
}) {
  await prisma.job.create({
    data: {
      id: input.id,
      title: input.title,
      request: input.request,
      currentTools: input.currentTools,
      links: input.links,
      deadline: input.deadline,
      status: input.status,
      spec: input.spec,
      developerNotes: input.developerNotes,
      clientId: input.clientId,
      developerId: input.developerId,
      quote: {
        create: {
          scope: `ShipCrew will deliver a bounded release-QA report for “${input.title}” using an authorized fixture, deterministic checks, and human review.`,
          clientPrice: input.clientPrice,
          developerPay: input.developerPay,
          accepted: input.accepted,
        },
      },
      workspace: input.developerId
        ? {
            create: {
              status: "READY",
              report: input.developerNotes ?? "",
              reproductionSteps: input.developerNotes ? "Open fixture, enter synthetic data, submit, and record the observed result." : "",
              expected: input.developerNotes ? "The fixture completes the defined flow without losing valid input." : "",
              actual: input.developerNotes ?? "",
            },
          }
        : undefined,
    },
  });
  await addChecklist(input.id, standardChecklist(input.checklistDone));
}

async function main() {
  await prisma.analyticsEvent.deleteMany();
  await prisma.auditEvent.deleteMany();
  await prisma.ledgerEntry.deleteMany();
  await prisma.revisionRequest.deleteMany();
  await prisma.artifact.deleteMany();
  await prisma.workspace.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.reviewCheck.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.payout.deleteMany();
  await prisma.checklistItem.deleteMany();
  await prisma.quote.deleteMany();
  await prisma.job.deleteMany();
  await prisma.developer.deleteMany();
  await prisma.client.deleteMany();

  await prisma.client.createMany({
    data: [
      { id: "client_harbor", name: "Maya Chen", email: "maya@harborandpine.example", company: "Harbor & Pine Bakery" },
      { id: "client_ortega", name: "Luis Ortega", email: "luis@ortegahvac.example", company: "Ortega HVAC" },
      { id: "client_shah", name: "Priya Shah", email: "priya@shahdental.example", company: "Shah Dental Studio" },
      { id: "client_blake", name: "Jordan Blake", email: "jordan@blakebooks.example", company: "Blake & Co. Bookkeeping" },
    ],
  });

  await prisma.developer.createMany({
    data: [
      {
        id: "dev_amina",
        name: "Amina Yusuf",
        email: "amina@shipcrew.example",
        school: "Howard University",
        bio: "New-grad developer focused on storefront integrations and bookkeeping syncs.",
        jobsCompleted: 8,
        reviewPassRate: 0.92,
        qualified: true,
      },
      {
        id: "dev_ethan",
        name: "Ethan Park",
        email: "ethan@shipcrew.example",
        school: "Georgia Tech",
        bio: "Fixes WordPress, forms, and booking widgets for local service businesses.",
        jobsCompleted: 5,
        reviewPassRate: 0.8,
      },
      {
        id: "dev_sofia",
        name: "Sofia Alvarez",
        email: "sofia@shipcrew.example",
        school: "UT Austin",
        bio: "Builds Zapier and API automations with careful handoff notes.",
        jobsCompleted: 3,
        reviewPassRate: 1,
      },
      {
        id: "dev_noah",
        name: "Noah Williams",
        email: "noah@shipcrew.example",
        school: "Montgomery College",
        bio: "Junior developer working through checkout and payments jobs with review support.",
        jobsCompleted: 1,
        reviewPassRate: 0.75,
      },
    ],
  });

  await createJob({
    id: "job_shopify",
    title: "Verify checkout address validation before release",
    request: "Run the authorized checkout fixture through a valid order and one invalid postal-code path. We need exact reproduction evidence before Friday's release.",
    currentTools: "Controlled web checkout fixture, Chrome, synthetic buyer account",
    links: "Fixture: checkout-release",
    deadline: new Date("2026-12-18"),
    status: "DELIVERED",
    spec: "Verify the controlled checkout fixture with synthetic data only. Cover a valid purchase and invalid postal code. Record steps, expected behavior, actual behavior, severity, and a concise report. No external browsing or real payment.",
    clientId: "client_harbor",
    developerId: "dev_amina",
    clientPrice: 120,
    developerPay: 65,
    accepted: true,
    checklistDone: true,
    developerNotes: "The valid flow completes. The invalid postal-code path clears the entered address, which blocks correction and is reproducible.",
  });

  await addSubmission(
    "job_shopify",
    "dev_amina",
    "Verified the controlled checkout fixture. The valid flow passes; invalid postal-code submission clears the address and is reproducible from a clean session.",
    passingChecks,
  );

  await prisma.payout.create({
    data: {
      jobId: "job_shopify",
      developerId: "dev_amina",
      amount: 65,
      status: "PENDING",
    },
  });

  await prisma.artifact.create({
    data: {
      jobId: "job_shopify",
      kind: "QA_REPORT",
      title: "Checkout release QA report",
      content: "Reproduction steps\n1. Open the controlled checkout fixture.\n2. Enter the synthetic buyer and an invalid postal code.\n3. Submit the address form.\n\nExpected\nThe address stays populated and the postal-code field shows an inline error.\n\nActual\nThe entire address is cleared, forcing the user to start again.\n\nSeverity\nhigh\n\nSummary\nValid checkout passes. Invalid postal-code handling has one reproducible release-blocking usability defect.",
    },
  });

  await prisma.ledgerEntry.create({
    data: {
      jobId: "job_shopify",
      type: "WORKER_EARNING_PENDING",
      amount: 65,
      currency: "USD",
      idempotencyKey: "seed-review-approved:job_shopify",
      note: "Simulated earning pending buyer acceptance. No money moved.",
    },
  });

  await createJob({
    id: "job_wordpress",
    title: "Fix broken WordPress contact form",
    request: "The contact form on the HVAC site spins and never sends. Leads from Google are disappearing.",
    currentTools: "WordPress, Contact Form 7, WP Mail SMTP",
    links: "https://ortegahvac.example/contact",
    deadline: new Date("2026-12-28"),
    status: "FINAL_CHECK",
    spec: "Restore Contact Form 7 delivery through WP Mail SMTP, confirm the office inbox receives a test lead, and leave the existing form design in place.",
    clientId: "client_ortega",
    developerId: "dev_ethan",
    clientPrice: 150,
    developerPay: 90,
    accepted: true,
    checklistDone: true,
  });

  await addSubmission(
    "job_wordpress",
    "dev_ethan",
    "Reconnected WP Mail SMTP, sent a test lead to the office inbox, and confirmed the form no longer hangs after submit.",
    passingChecks,
  );

  await createJob({
    id: "job_zapier",
    title: "Zapier/API automation",
    request: "New patient intake forms should create a row in the studio spreadsheet and notify the front desk.",
    currentTools: "Jotform, Google Sheets, Zapier, Gmail",
    links: "https://shahdental.example/intake",
    deadline: new Date("2026-12-30"),
    status: "AUTOMATED_REVIEW",
    spec: "When a Jotform intake is submitted, append a Sheets row and email the front desk. Skip incomplete drafts.",
    clientId: "client_shah",
    developerId: "dev_sofia",
    clientPrice: 300,
    developerPay: 180,
    accepted: true,
    checklistDone: true,
  });

  await addSubmission(
    "job_zapier",
    "dev_sofia",
    "Zap now writes complete intake forms to the roster sheet and emails the front desk. Drafts are ignored.",
    passingChecks,
  );

  await createJob({
    id: "job_stripe",
    title: "Add Stripe checkout to existing site",
    request: "Clients still pay bookkeeping invoices by check. Need a Stripe payment link on the current site.",
    currentTools: "Squarespace, Stripe, Gmail",
    links: "https://blakebooks.example/pay",
    deadline: new Date("2027-01-06"),
    status: "IN_PROGRESS",
    spec: "Add a Stripe Checkout button for the standard monthly bookkeeping invoice. Keep Squarespace as the site host.",
    clientId: "client_blake",
    developerId: "dev_noah",
    clientPrice: 400,
    developerPay: 240,
    accepted: true,
    checklistDone: false,
    developerNotes: "Need to confirm whether invoices should include sales tax.",
  });

  await prisma.checklistItem.updateMany({
    where: { jobId: "job_stripe", category: "BUILD" },
    data: { done: true },
  });

  await createJob({
    id: "job_woo",
    title: "Reproduce mobile cart quantity regression",
    request: "Verify the controlled mobile cart fixture at narrow viewport widths and document whether quantity changes persist after refresh.",
    currentTools: "Controlled web fixture, mobile viewport, synthetic cart",
    links: "Fixture: mobile-cart-release",
    deadline: new Date("2027-01-04"),
    status: "PENDING_SCOPE_REVIEW",
    spec: "Test only the controlled cart fixture with synthetic data. Verify quantity increment, decrement, refresh persistence, and one invalid quantity path. Do not access production or external resources.",
    clientId: "client_harbor",
    clientPrice: 120,
    developerPay: 65,
    accepted: true,
    checklistDone: false,
  });

  await createJob({
    id: "job_calendar",
    title: "Fix Google Calendar booking embed",
    request: "The appointment embed on the service page shows last month and will not book a visit.",
    currentTools: "WordPress, Google Calendar appointment schedule",
    links: "https://ortegahvac.example/book",
    deadline: new Date("2026-12-29"),
    status: "REVIEW_FAILED",
    spec: "Replace the stale Calendar embed, confirm a test booking lands on the dispatch calendar, and keep the current page layout.",
    clientId: "client_ortega",
    developerId: "dev_ethan",
    clientPrice: 175,
    developerPay: 105,
    accepted: true,
    checklistDone: false,
    developerNotes: "Need the calendar share link from Luis.",
  });

  await prisma.checklistItem.updateMany({
    where: { jobId: "job_calendar", category: { in: ["BUILD", "TEST"] } },
    data: { done: true },
  });

  await addSubmission(
    "job_calendar",
    "dev_ethan",
    "Updated the embed. password for the calendar login is in this note.",
    [
      {
        type: "AI_CODE_REVIEW",
        passed: true,
        summary: "Change summary is specific and reviewable.",
        feedback: "AI review found a coherent change summary that matches the scoped job.",
      },
      {
        type: "TESTS",
        passed: false,
        summary: "Test checklist items are incomplete.",
        feedback: "Finish the test items on the checklist before submitting again.",
      },
      {
        type: "SECURITY_SCAN",
        passed: false,
        summary: "Possible secret material in developer notes.",
        feedback: "Remove passwords, API keys, or secrets from notes. Store credentials only in the client's tools.",
      },
      {
        type: "CHECKLIST",
        passed: false,
        summary: "3/5 checklist items complete.",
        feedback: "Complete every checklist item, including screenshots and the client note.",
      },
    ],
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
