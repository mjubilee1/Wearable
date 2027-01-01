/**
 * Mocked AI surface for ShipCrew.
 * Swap the function bodies for real LLM calls later; keep the same signatures.
 */

export type IntakeInput = {
  request: string;
  currentTools: string;
  links: string;
  deadline?: string | null;
};

export type ScopedJob = {
  title: string;
  scope: string;
  spec: string;
  clientPrice: number;
  developerPay: number;
  checklist: { title: string; category: "BUILD" | "TEST" | "SCREENSHOTS" | "CLIENT_NOTES" }[];
};

export type ReviewCheckResult = {
  type: "AI_CODE_REVIEW" | "TESTS" | "SECURITY_SCAN" | "CHECKLIST";
  passed: boolean;
  summary: string;
  feedback: string;
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function inferTitle(request: string) {
  const cleaned = request.trim().replace(/\s+/g, " ");
  if (cleaned.length <= 80) return cleaned;
  return `${cleaned.slice(0, 77).trim()}…`;
}

function quoteFor(request: string, tools: string) {
  const text = `${request} ${tools}`.toLowerCase();
  const expanded = text.includes("mobile") || text.includes("checkout") || text.includes("payment");
  return expanded
    ? { clientPrice: 180, developerPay: 95 }
    : { clientPrice: 120, developerPay: 65 };
}

export async function scopeJob(intake: IntakeInput): Promise<ScopedJob> {
  await delay(700);
  const title = inferTitle(intake.request);
  const { clientPrice, developerPay } = quoteFor(intake.request, intake.currentTools);
  const tools = intake.currentTools.trim() || "the tools already in use";
  const links = intake.links.trim() || "no links provided";

  return {
    title,
    clientPrice,
    developerPay,
    scope: `ShipCrew will run a bounded release-QA pass for “${title}” using an authorized fixture or staging environment. The delivery is a reproducible report with observed evidence, reviewed by an operator before the buyer sees it.`,
    spec: [
      `Goal: ${intake.request.trim()}`,
      `Current tools: ${tools}`,
      `Reference links: ${links}`,
      intake.deadline ? `Requested deadline: ${intake.deadline}` : "Deadline: flexible within the quoted window.",
      "Authorization: fixture or buyer-authorized staging only; synthetic credentials and test data only.",
      "Exclusions: no production access, arbitrary external browsing, source-code changes, account changes, or real payment actions.",
      "Done means each acceptance criterion has an observed result, exact reproduction steps, expected versus actual behavior, severity, and a concise buyer-facing report.",
    ].join("\n"),
    checklist: [
      { title: "Confirm the fixture and synthetic test account are authorized", category: "BUILD" },
      { title: "Run the defined happy path from a clean session", category: "TEST" },
      { title: "Run one relevant failure or validation path", category: "TEST" },
      { title: "Record observable evidence without secrets or personal data", category: "SCREENSHOTS" },
      { title: "Write exact reproduction steps and a plain-language QA summary", category: "CLIENT_NOTES" },
    ],
  };
}

export async function runAutomatedReview(input: {
  jobTitle: string;
  checklistDone: number;
  checklistTotal: number;
  notes: string;
}): Promise<ReviewCheckResult[]> {
  await delay(900);

  const checklistComplete = input.checklistDone === input.checklistTotal && input.checklistTotal > 0;
  const notes = input.notes.toLowerCase();
  const looksUnsafe = notes.includes("password") || notes.includes("api key") || notes.includes("secret");
  const thinNotes = input.notes.trim().length < 24;

  return [
    {
      type: "AI_CODE_REVIEW",
      passed: !thinNotes,
      summary: thinNotes ? "Submission notes are too thin to review." : "Change summary is specific and reviewable.",
      feedback: thinNotes
        ? "Describe what changed, where it lives, and how the client can confirm it."
        : "AI review found a coherent change summary that matches the scoped job.",
    },
    {
      type: "TESTS",
      passed: checklistComplete,
      summary: checklistComplete ? "Required test steps are marked complete." : "Test checklist items are incomplete.",
      feedback: checklistComplete
        ? "Happy-path and failure-path checks were recorded on the job checklist."
        : "Finish the test items on the checklist before submitting again.",
    },
    {
      type: "SECURITY_SCAN",
      passed: !looksUnsafe,
      summary: looksUnsafe ? "Possible secret material in developer notes." : "No credential leaks detected in the submission notes.",
      feedback: looksUnsafe
        ? "Remove passwords, API keys, or secrets from notes. Store credentials only in the client's tools."
        : "Security scan did not find secrets or unsafe handling in the submitted notes.",
    },
    {
      type: "CHECKLIST",
      passed: checklistComplete,
      summary: `${input.checklistDone}/${input.checklistTotal} checklist items complete.`,
      feedback: checklistComplete
        ? "Build, test, screenshot, and client-note steps are all checked off."
        : "Complete every checklist item, including screenshots and the client note.",
    },
  ];
}
