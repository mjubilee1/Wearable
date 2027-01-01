import { PrismaClient, type ChecklistCategory, type JobStatus, type ReviewCheckType } from "@prisma/client";

process.env.DATABASE_URL ??= "file:./dev.db";

const prisma = new PrismaClient();
const ENGINEERING_DISCIPLINE_ID = "discipline_engineering";
const RELEASE_QA_TEMPLATE_ID = "template_release_qa";
const RELEASE_QA_V1_ID = "template_release_qa_v1";
const DISPATCH_POLICY_ID = "dispatch_policy_balanced_v1";
const criterionIds = [
  "criterion_authorization",
  "criterion_happy_path",
  "criterion_failure_path",
  "criterion_evidence",
  "criterion_report",
];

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
      templateCriterionId: criterionIds[index],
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
  return prisma.submission.create({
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
    summary: "The QA summary is specific and reviewable.",
    feedback: "The deterministic fixture found a coherent QA summary that matches the scoped assignment.",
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
    summary: "No credential trigger words detected in the submission notes.",
    feedback: "This limited text heuristic found no credential terms. It is not a security scan.",
  },
  {
    type: "CHECKLIST",
    passed: true,
    summary: "5/5 checklist items complete.",
    feedback: "Authorization, test, evidence, and QA-report steps are all checked off.",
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
      disciplineId: ENGINEERING_DISCIPLINE_ID,
      templateVersionId: RELEASE_QA_V1_ID,
      requiredTier: "ENTRY",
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
  await prisma.independentReview.deleteMany();
  await prisma.criterionEvidence.deleteMany();
  await prisma.dispatchCandidate.deleteMany();
  await prisma.dispatchDecision.deleteMany();
  await prisma.availabilitySession.deleteMany();
  await prisma.workerTemplateQualification.deleteMany();
  await prisma.workerDisciplineProfile.deleteMany();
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
  await prisma.templateCriterion.deleteMany();
  await prisma.templateVersion.deleteMany();
  await prisma.serviceTemplate.deleteMany();
  await prisma.dispatchPolicyVersion.deleteMany();
  await prisma.discipline.deleteMany();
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

  await prisma.discipline.createMany({
    data: [
      {
        id: ENGINEERING_DISCIPLINE_ID,
        code: "engineering",
        title: "Engineering release QA",
        description: "Bounded, evidence-based release checks in authorized fixtures.",
        launchStatus: "PAID_PILOT",
      },
      {
        id: "discipline_accounting",
        code: "accounting-operations",
        title: "Accounting operations",
        description: "Synthetic workflow demonstrations only; not available for purchase.",
        launchStatus: "SYNTHETIC_DEMO",
      },
      {
        id: "discipline_business_ops",
        code: "business-operations",
        title: "Business operations",
        description: "Synthetic workflow demonstrations only; not available for purchase.",
        launchStatus: "SYNTHETIC_DEMO",
      },
    ],
  });

  await prisma.serviceTemplate.create({
    data: {
      id: RELEASE_QA_TEMPLATE_ID,
      slug: "release-qa",
      disciplineId: ENGINEERING_DISCIPLINE_ID,
      title: "Release QA check",
      description: "A bounded browser QA assignment with criterion-level evidence and independent review.",
      active: true,
      demoOnly: false,
      versions: {
        create: {
          id: RELEASE_QA_V1_ID,
          version: 1,
          title: "Release QA v1",
          description: "Verify one happy path and one relevant failure path in an authorized fixture.",
          minimumTier: "ENTRY",
          reviewPolicy: "Every criterion needs evidence; a reviewer other than the assignee makes the final decision.",
          workspaceAdapter: "controlled-browser-fixture",
          clientPrice: 120,
          workerPay: 65,
          estimatedMinutesMin: 45,
          estimatedMinutesMax: 90,
          approvedBy: "founding-spec-v2",
          effectiveAt: new Date("2027-01-01"),
          criteria: {
            create: [
              { id: criterionIds[0], key: "authorization", title: "Confirm fixture authorization", validationMethod: "HUMAN", evidenceType: "attestation", sortOrder: 0 },
              { id: criterionIds[1], key: "happy-path", title: "Run the defined happy path", validationMethod: "BOTH", evidenceType: "test-result", sortOrder: 1 },
              { id: criterionIds[2], key: "failure-path", title: "Run one relevant failure path", validationMethod: "BOTH", evidenceType: "test-result", sortOrder: 2 },
              { id: criterionIds[3], key: "observable-evidence", title: "Record safe observable evidence", validationMethod: "HUMAN", evidenceType: "artifact-reference", sortOrder: 3 },
              { id: criterionIds[4], key: "qa-report", title: "Write reproduction steps and QA summary", validationMethod: "BOTH", evidenceType: "report", sortOrder: 4 },
            ],
          },
        },
      },
    },
  });

  await prisma.dispatchPolicyVersion.create({
    data: {
      id: DISPATCH_POLICY_ID,
      name: "balanced-opportunity",
      version: 1,
      active: true,
    },
  });

  await prisma.developer.createMany({
    data: [
      {
        id: "dev_amina",
        name: "Amina Yusuf",
        email: "amina@shipcrew.example",
        school: "Howard University",
        bio: "Qualified foundation-tier worker focused on reproducible browser QA and clear evidence.",
        jobsCompleted: 8,
        reviewPassRate: 0.92,
        qualified: true,
      },
      {
        id: "dev_ethan",
        name: "Ethan Park",
        email: "ethan@shipcrew.example",
        school: "Georgia Tech",
        bio: "Early-career tester focused on forms, validation paths, and actionable issue reports.",
        jobsCompleted: 5,
        reviewPassRate: 0.8,
      },
      {
        id: "dev_sofia",
        name: "Sofia Alvarez",
        email: "sofia@shipcrew.example",
        school: "UT Austin",
        bio: "Early-career tester focused on structured intake flows and careful handoff notes.",
        jobsCompleted: 3,
        reviewPassRate: 1,
      },
      {
        id: "dev_noah",
        name: "Noah Williams",
        email: "noah@shipcrew.example",
        school: "Montgomery College",
        bio: "Foundation-tier worker completing controlled checkout QA with reviewer support.",
        jobsCompleted: 1,
        reviewPassRate: 0.75,
      },
      {
        id: "reviewer_morgan",
        name: "Morgan Lee",
        email: "morgan@shipcrew.example",
        school: "Independent reviewer fixture",
        bio: "Fictional independent reviewer for evidence-based release QA.",
        jobsCompleted: 18,
        reviewPassRate: 0.96,
        qualified: true,
        isReviewer: true,
        skillTier: "release-qa-reviewer",
      },
    ],
  });

  await prisma.workerDisciplineProfile.createMany({
    data: [
      { developerId: "dev_amina", disciplineId: ENGINEERING_DISCIPLINE_ID, tier: "ENTRY", eligible: true, nextMilestone: "Complete 10 approved release-QA assignments." },
      { developerId: "dev_ethan", disciplineId: ENGINEERING_DISCIPLINE_ID, tier: "CANDIDATE", eligible: false, nextMilestone: "Pass the release-QA qualification fixture." },
      { developerId: "dev_sofia", disciplineId: "discipline_business_ops", tier: "ENTRY", eligible: true, nextMilestone: "Business operations remains synthetic-demo only." },
      { developerId: "dev_noah", disciplineId: ENGINEERING_DISCIPLINE_ID, tier: "CANDIDATE", eligible: false, nextMilestone: "Pass the release-QA qualification fixture." },
      { developerId: "reviewer_morgan", disciplineId: ENGINEERING_DISCIPLINE_ID, tier: "REVIEWER", eligible: true, nextMilestone: "Maintain independent-review calibration." },
    ],
  });

  await prisma.workerTemplateQualification.createMany({
    data: [
      { developerId: "dev_amina", templateVersionId: RELEASE_QA_V1_ID, status: "PASSED", assessedAt: new Date("2026-12-15"), expiresAt: new Date("2027-06-15"), evidenceSummary: "Passed the synthetic release-QA qualification fixture." },
      { developerId: "dev_ethan", templateVersionId: RELEASE_QA_V1_ID, status: "EXPIRED", assessedAt: new Date("2026-06-01"), expiresAt: new Date("2026-12-01"), evidenceSummary: "Prior fixture qualification expired." },
      { developerId: "reviewer_morgan", templateVersionId: RELEASE_QA_V1_ID, status: "PASSED", assessedAt: new Date("2026-12-01"), expiresAt: new Date("2027-12-01"), evidenceSummary: "Passed independent-review calibration fixture." },
    ],
  });

  await createJob({
    id: "job_shopify",
    title: "Verify checkout address validation before release",
    request: "Run the authorized checkout fixture through a valid order and one invalid postal-code path. We need exact reproduction evidence before the release window.",
    currentTools: "Controlled web checkout fixture, Chrome, synthetic buyer account",
    links: "Fixture: checkout-release",
    deadline: new Date("2027-01-08"),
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

  const deliveredSubmission = await addSubmission(
    "job_shopify",
    "dev_amina",
    "Verified the controlled checkout fixture. The valid flow passes; invalid postal-code submission clears the address and is reproducible from a clean session.",
    passingChecks,
  );

  const deliveredChecklist = await prisma.checklistItem.findMany({
    where: { jobId: "job_shopify" },
    orderBy: { sortOrder: "asc" },
  });
  await prisma.criterionEvidence.createMany({
    data: deliveredChecklist.map((item) => ({
      submissionId: deliveredSubmission.id,
      checklistItemId: item.id,
      status: "PASS",
      validationMethod: item.sortOrder === 0 || item.sortOrder === 3 ? "HUMAN" : "BOTH",
      evidenceRef: item.sortOrder === 3 ? "artifact:checkout-release-qa-report" : `checklist:${item.id}`,
      reason: "Seeded synthetic fixture evidence; no production data.",
    })),
  });
  await prisma.independentReview.create({
    data: {
      submissionId: deliveredSubmission.id,
      reviewerId: "reviewer_morgan",
      decision: "APPROVED",
      notes: "All required criterion evidence is present and the report is reproducible.",
    },
  });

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
    title: "Verify lead-form release behavior",
    request: "Reproduce the authorized lead-form fixture submit flow and confirm one network-failure state is recoverable.",
    currentTools: "Controlled form fixture, synthetic lead data",
    links: "Fixture: lead-form-release",
    deadline: new Date("2027-01-08"),
    status: "FINAL_CHECK",
    spec: "Verify successful synthetic lead submission and one simulated network failure. Record evidence only; do not contact external systems.",
    clientId: "client_ortega",
    developerId: "dev_ethan",
    clientPrice: 150,
    developerPay: 90,
    accepted: true,
    checklistDone: true,
  });

  const reviewerQueueSubmission = await addSubmission(
    "job_wordpress",
    "dev_ethan",
    "Verified the controlled form fixture with synthetic data. Success and recoverable network-failure behavior match the acceptance criteria.",
    passingChecks,
  );
  const reviewerQueueChecklist = await prisma.checklistItem.findMany({
    where: { jobId: "job_wordpress" },
    orderBy: { sortOrder: "asc" },
  });
  await prisma.criterionEvidence.createMany({
    data: reviewerQueueChecklist.map((item) => ({
      submissionId: reviewerQueueSubmission.id,
      checklistItemId: item.id,
      status: "PASS",
      validationMethod: item.sortOrder === 0 || item.sortOrder === 3 ? "HUMAN" : "BOTH",
      evidenceRef: `workspace:job_wordpress#criterion-${item.id}`,
      reason: "Synthetic fixture evidence is attached to the scoped QA report.",
    })),
  });

  await prisma.artifact.create({
    data: {
      jobId: "job_wordpress",
      kind: "QA_REPORT",
      title: "Lead-form release QA report",
      content: "Reproduction steps\n1. Open the controlled form fixture.\n2. Submit a complete synthetic lead.\n3. Repeat with the simulated network failure.\n\nExpected\nSuccess is confirmed once and a failed request preserves entered data.\n\nActual\nBoth paths match the acceptance criteria and no external message is sent.\n\nSeverity\nlow\n\nSummary\nThe controlled lead-form release paths are ready for buyer review.",
    },
  });

  await createJob({
    id: "job_zapier",
    title: "Review intake validation regression",
    request: "Verify required-field validation and draft preservation in the controlled intake fixture before release.",
    currentTools: "Controlled intake fixture, synthetic profile",
    links: "Fixture: intake-release",
    deadline: new Date("2027-01-09"),
    status: "AUTOMATED_REVIEW",
    spec: "Verify required-field errors and synthetic draft preservation. Do not send notifications or write to external systems.",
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
    "Verified required-field validation and draft preservation in the controlled fixture with synthetic data.",
    passingChecks,
  );

  await createJob({
    id: "job_stripe",
    title: "Test invoice checkout error states",
    request: "Verify the controlled invoice checkout fixture with a successful test token and one declined synthetic token.",
    currentTools: "Controlled payment fixture, test tokens only",
    links: "Fixture: invoice-checkout-release",
    deadline: new Date("2027-01-06"),
    status: "IN_PROGRESS",
    spec: "Use only fixture test tokens. Verify success and declined states without contacting a payment provider or moving money.",
    clientId: "client_blake",
    developerId: "dev_noah",
    clientPrice: 400,
    developerPay: 240,
    accepted: true,
    checklistDone: false,
    developerNotes: "Need operator clarification on the expected declined-state recovery copy.",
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
    title: "Re-test scheduling timezone handling",
    request: "Verify the scheduling fixture shows the expected Eastern time and preserves selection after a validation error.",
    currentTools: "Controlled scheduling fixture, synthetic appointment",
    links: "Fixture: scheduling-release",
    deadline: new Date("2027-01-07"),
    status: "REVIEW_FAILED",
    spec: "Verify timezone presentation and selection preservation in the controlled fixture. Do not create an external appointment.",
    clientId: "client_ortega",
    developerId: "dev_ethan",
    clientPrice: 175,
    developerPay: 105,
    accepted: true,
    checklistDone: false,
    developerNotes: "Returned after the report included prohibited credential language and incomplete evidence.",
  });

  await prisma.checklistItem.updateMany({
    where: { jobId: "job_calendar", category: { in: ["BUILD", "TEST"] } },
    data: { done: true },
  });

  await addSubmission(
    "job_calendar",
    "dev_ethan",
    "Verified the fixture. password for the external calendar was mistakenly included in this note.",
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
