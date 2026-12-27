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
    { title: "Reproduce the issue or confirm the requested integration path", category: "BUILD" as const, done },
    { title: "Implement the change in the client's existing tools", category: "BUILD" as const, done },
    { title: "Verify the happy path and one failure path", category: "TEST" as const, done },
    { title: "Capture before/after screenshots of the working result", category: "SCREENSHOTS" as const, done },
    { title: "Write a plain-language note the client can follow", category: "CLIENT_NOTES" as const, done },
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
          scope: `ShipCrew will deliver “${input.title}” as a finished result. The client pays a flat ${input.clientPrice} and does not manage a developer.`,
          clientPrice: input.clientPrice,
          developerPay: input.developerPay,
          accepted: input.accepted,
        },
      },
    },
  });
  await addChecklist(input.id, standardChecklist(input.checklistDone));
}

async function main() {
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
    title: "Connect Shopify to QuickBooks",
    request: "Shopify orders are not landing in QuickBooks, so weekend sales have to be typed in by hand.",
    currentTools: "Shopify, QuickBooks Online",
    links: "https://harborandpine.example/admin",
    deadline: new Date("2026-12-18"),
    status: "DELIVERED",
    spec: "Map paid Shopify orders into QuickBooks Online sales receipts, including tax and tips. Do not change the bakery's chart of accounts.",
    clientId: "client_harbor",
    developerId: "dev_amina",
    clientPrice: 450,
    developerPay: 270,
    accepted: true,
    checklistDone: true,
    developerNotes: "Orders sync nightly. Maya can re-run a single order from the Shopify admin if a receipt is missing.",
  });

  await addSubmission(
    "job_shopify",
    "dev_amina",
    "Mapped paid orders to QuickBooks sales receipts, including tax and tips. Nightly sync is on and a manual re-run is documented.",
    passingChecks,
  );

  await prisma.payout.create({
    data: {
      jobId: "job_shopify",
      developerId: "dev_amina",
      amount: 270,
      status: "PAID",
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
    title: "Repair WooCommerce shipping rates",
    request: "Local delivery is charging the national UPS rate, so nearby cake orders look too expensive.",
    currentTools: "WordPress, WooCommerce, UPS plugin",
    links: "https://harborandpine.example/shop",
    deadline: new Date("2027-01-04"),
    status: "SCOPED",
    spec: "Keep UPS for shipped orders, add a flat local-delivery rate inside the bakery's ZIP codes, and leave product pages unchanged.",
    clientId: "client_harbor",
    clientPrice: 250,
    developerPay: 150,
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
