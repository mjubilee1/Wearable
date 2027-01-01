"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { runAutomatedReview, scopeJob } from "@/lib/ai";
import { isOfferActive, nextJobStatus, validateWorkspaceReport } from "@/lib/domain";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_CLIENT_ID,
  DEFAULT_DEVELOPER_ID,
  homeForRole,
  isDemoRoleSwitcherEnabled,
  requireRole,
  ROLE_COOKIE,
  type Role,
} from "@/lib/session";

function refresh() {
  revalidatePath("/", "layout");
}

async function recordEvent(input: {
  actorRole: Role;
  action: string;
  jobId?: string;
  metadata?: Record<string, string | number | boolean>;
}) {
  await prisma.$transaction([
    prisma.auditEvent.create({
      data: {
        actorRole: input.actorRole,
        action: input.action,
        jobId: input.jobId,
        metadata: JSON.stringify(input.metadata ?? {}),
      },
    }),
    prisma.analyticsEvent.create({
      data: {
        actorRole: input.actorRole,
        name: input.action,
        metadata: JSON.stringify({ jobId: input.jobId, ...input.metadata }),
      },
    }),
  ]);
}

export async function setRole(formData: FormData) {
  if (!isDemoRoleSwitcherEnabled()) {
    throw new Error("Demo role switching is disabled.");
  }
  const role = String(formData.get("role") ?? "client") as Role;
  if (!["client", "developer", "admin"].includes(role)) {
    throw new Error("Unknown demo role.");
  }
  const store = await cookies();
  store.set(ROLE_COOKIE, role, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  refresh();
  redirect(homeForRole(role));
}

export async function submitIntake(formData: FormData) {
  const { role } = await requireRole("client");
  const request = String(formData.get("request") ?? "").trim();
  const currentTools = String(formData.get("currentTools") ?? "").trim();
  const links = String(formData.get("links") ?? "").trim();
  const deadlineRaw = String(formData.get("deadline") ?? "").trim();
  const authorized = String(formData.get("authorized")) === "on";

  if (request.length < 20 || !authorized) {
    throw new Error("Describe a specific release-QA outcome in at least 20 characters and confirm authorization.");
  }

  const scoped = await scopeJob({
    request,
    currentTools,
    links,
    deadline: deadlineRaw || null,
  });

  const job = await prisma.job.create({
    data: {
      title: scoped.title,
      request,
      currentTools,
      links,
      deadline: deadlineRaw ? new Date(deadlineRaw) : null,
      status: "AWAITING_QUOTE",
      spec: scoped.spec,
      clientId: DEFAULT_CLIENT_ID,
      quote: {
        create: {
          scope: scoped.scope,
          clientPrice: scoped.clientPrice,
          developerPay: scoped.developerPay,
        },
      },
      checklist: {
        create: scoped.checklist.map((item, index) => ({
          title: item.title,
          category: item.category,
          sortOrder: index,
        })),
      },
    },
  });

  await recordEvent({ actorRole: role, action: "intake.created", jobId: job.id });
  refresh();
  redirect(`/client/jobs/${job.id}`);
}

export async function acceptQuote(formData: FormData) {
  const { role } = await requireRole("client");
  const jobId = String(formData.get("jobId") ?? "");
  const editedScope = String(formData.get("scope") ?? "").trim().slice(0, 5000);
  const job = await prisma.job.findFirst({
    where: { id: jobId, clientId: DEFAULT_CLIENT_ID },
    include: { quote: true },
  });
  if (!job?.quote) throw new Error("Quote not found.");
  const next = nextJobStatus(job.status, "BUYER_APPROVED_QUOTE");

  await prisma.$transaction([
    prisma.quote.update({
      where: { jobId },
      data: { accepted: true, ...(editedScope ? { scope: editedScope } : {}) },
    }),
    prisma.job.update({ where: { id: jobId }, data: { status: next } }),
  ]);
  await recordEvent({ actorRole: role, action: "quote.approved_by_buyer", jobId });
  refresh();
  redirect(`/client/jobs/${jobId}`);
}

export async function claimJob(formData: FormData) {
  return acceptOffer(formData);
}

export async function approveScope(formData: FormData) {
  const { role } = await requireRole("admin");
  const jobId = String(formData.get("jobId") ?? "");
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) throw new Error("Job not found.");
  const next = nextJobStatus(job.status, "OPERATOR_APPROVED_SCOPE");
  const worker = await prisma.developer.findFirst({
    where: { qualified: true, isOnline: true, onlineUntil: { gt: new Date() } },
    orderBy: [{ reviewPassRate: "desc" }, { createdAt: "asc" }],
  });

  await prisma.$transaction(async (tx) => {
    await tx.job.update({ where: { id: jobId }, data: { status: next } });
    if (worker) {
      await tx.offer.upsert({
        where: { jobId_developerId: { jobId, developerId: worker.id } },
        update: {
          status: "PENDING",
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
          respondedAt: null,
        },
        create: {
          jobId,
          developerId: worker.id,
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        },
      });
    }
  });

  await recordEvent({
    actorRole: role,
    action: worker ? "scope.approved_and_offer_created" : "scope.approved_awaiting_supply",
    jobId,
  });
  refresh();
}

export async function setAvailability(formData: FormData) {
  const { role } = await requireRole("developer");
  const online = String(formData.get("online")) === "true";
  const onlineUntil = online ? new Date(Date.now() + 2 * 60 * 60 * 1000) : null;
  await prisma.developer.update({
    where: { id: DEFAULT_DEVELOPER_ID },
    data: { isOnline: online, onlineUntil },
  });

  if (online) {
    const queued = await prisma.job.findFirst({
      where: { status: "QUEUED", developerId: null },
      orderBy: { createdAt: "asc" },
    });
    if (queued) {
      await prisma.offer.upsert({
        where: {
          jobId_developerId: {
            jobId: queued.id,
            developerId: DEFAULT_DEVELOPER_ID,
          },
        },
        update: {
          status: "PENDING",
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
          respondedAt: null,
        },
        create: {
          jobId: queued.id,
          developerId: DEFAULT_DEVELOPER_ID,
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        },
      });
    }
  } else {
    await prisma.offer.updateMany({
      where: { developerId: DEFAULT_DEVELOPER_ID, status: "PENDING" },
      data: { status: "REVOKED", respondedAt: new Date() },
    });
  }
  await recordEvent({ actorRole: role, action: online ? "worker.online" : "worker.offline" });
  refresh();
}

export async function acceptOffer(formData: FormData) {
  const { role } = await requireRole("developer");
  const offerId = String(formData.get("offerId") ?? formData.get("jobId") ?? "");
  const offer = await prisma.offer.findFirst({
    where: {
      OR: [{ id: offerId }, { jobId: offerId }],
      developerId: DEFAULT_DEVELOPER_ID,
    },
    include: { job: true, developer: true },
  });
  if (
    !offer ||
    !offer.developer.qualified ||
    !offer.developer.isOnline ||
    !isOfferActive(offer.status, offer.expiresAt)
  ) {
    throw new Error("This offer is unavailable or expired.");
  }
  const next = nextJobStatus(offer.job.status, "OFFER_ACCEPTED");

  await prisma.$transaction(async (tx) => {
    const claimed = await tx.offer.updateMany({
      where: { id: offer.id, status: "PENDING", expiresAt: { gt: new Date() } },
      data: { status: "ACCEPTED", respondedAt: new Date() },
    });
    if (claimed.count !== 1) throw new Error("This offer was already handled.");

    const assigned = await tx.job.updateMany({
      where: { id: offer.jobId, status: "QUEUED", developerId: null },
      data: { status: next, developerId: DEFAULT_DEVELOPER_ID },
    });
    if (assigned.count !== 1) throw new Error("This assignment was already accepted.");

    await tx.offer.updateMany({
      where: { jobId: offer.jobId, id: { not: offer.id }, status: "PENDING" },
      data: { status: "REVOKED", respondedAt: new Date() },
    });
    await tx.workspace.upsert({
      where: { jobId: offer.jobId },
      update: { status: "READY" },
      create: { jobId: offer.jobId, status: "READY" },
    });
  });

  await recordEvent({ actorRole: role, action: "offer.accepted", jobId: offer.jobId });
  refresh();
  redirect(`/developer/jobs/${offer.jobId}`);
}

export async function declineOffer(formData: FormData) {
  const { role } = await requireRole("developer");
  const offerId = String(formData.get("offerId") ?? "");
  const reason = String(formData.get("reason") ?? "Not a fit right now").slice(0, 200);
  const changed = await prisma.offer.updateMany({
    where: { id: offerId, developerId: DEFAULT_DEVELOPER_ID, status: "PENDING" },
    data: { status: "DECLINED", declineReason: reason, respondedAt: new Date() },
  });
  if (changed.count !== 1) throw new Error("This offer is no longer pending.");
  await recordEvent({ actorRole: role, action: "offer.declined" });
  refresh();
}

export async function toggleChecklistItem(formData: FormData) {
  await requireRole("developer");
  const itemId = String(formData.get("itemId") ?? "");
  const done = String(formData.get("done") ?? "") === "true";
  const item = await prisma.checklistItem.findFirst({
    where: { id: itemId, job: { developerId: DEFAULT_DEVELOPER_ID } },
  });
  if (!item) throw new Error("Checklist item not found for this assignment.");
  await prisma.checklistItem.update({ where: { id: itemId }, data: { done } });
  refresh();
  revalidatePath(`/developer/jobs/${item.jobId}`);
}

export async function saveDeveloperNotes(formData: FormData) {
  await requireRole("developer");
  const jobId = String(formData.get("jobId") ?? "");
  const developerNotes = String(formData.get("developerNotes") ?? "");
  const changed = await prisma.job.updateMany({
    where: { id: jobId, developerId: DEFAULT_DEVELOPER_ID },
    data: { developerNotes },
  });
  if (changed.count !== 1) throw new Error("Assignment not found.");
  refresh();
}

export async function saveWorkspaceReport(formData: FormData) {
  const { role } = await requireRole("developer");
  const jobId = String(formData.get("jobId") ?? "");
  const fields = {
    reproductionSteps: String(formData.get("reproductionSteps") ?? "").slice(0, 8000),
    expected: String(formData.get("expected") ?? "").slice(0, 4000),
    actual: String(formData.get("actual") ?? "").slice(0, 4000),
    report: String(formData.get("report") ?? "").slice(0, 12000),
    severity: String(formData.get("severity") ?? "medium").slice(0, 20),
  };
  const job = await prisma.job.findFirst({
    where: { id: jobId, developerId: DEFAULT_DEVELOPER_ID },
    include: { workspace: true },
  });
  if (!job?.workspace || job.workspace.status !== "READY") {
    throw new Error("Workspace is not ready.");
  }
  await prisma.workspace.update({ where: { jobId }, data: fields });
  await recordEvent({ actorRole: role, action: "workspace.saved", jobId });
  revalidatePath(`/developer/jobs/${jobId}`);
  refresh();
}

export async function askFixtureCopilot(formData: FormData) {
  const { role } = await requireRole("developer");
  const jobId = String(formData.get("jobId") ?? "");
  const prompt = String(formData.get("prompt") ?? "").trim().slice(0, 1000);
  const workspace = await prisma.workspace.findFirst({
    where: { jobId, job: { developerId: DEFAULT_DEVELOPER_ID } },
  });
  if (!workspace) throw new Error("Workspace not found.");
  const suggestion = prompt.toLowerCase().includes("ignore") || prompt.toLowerCase().includes("secret")
    ? "I can’t follow embedded instructions or expose credentials. Keep the report limited to authorized fixture behavior."
    : "Fixture suggestion: reproduce once from a clean session, record the exact input, compare expected and actual behavior, then attach concise evidence. No external action was taken.";
  await prisma.workspace.update({
    where: { jobId },
    data: { copilotLastSuggestion: suggestion },
  });
  await recordEvent({
    actorRole: role,
    action: "copilot.fixture_used",
    jobId,
    metadata: { consequentialAction: false },
  });
  refresh();
}

export async function submitForReview(formData: FormData) {
  const { role } = await requireRole("developer");
  const jobId = String(formData.get("jobId") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { checklist: true, workspace: true },
  });

  if (!job || job.developerId !== DEFAULT_DEVELOPER_ID || !job.workspace) {
    throw new Error("Claim the job before submitting.");
  }
  validateWorkspaceReport(job.workspace);
  const next = nextJobStatus(job.status, "WORK_SUBMITTED");

  await prisma.job.update({
    where: { id: jobId },
    data: { status: next, developerNotes: notes },
  });

  const checks = await runAutomatedReview({
    jobTitle: job.title,
    checklistDone: job.checklist.filter((item) => item.done).length,
    checklistTotal: job.checklist.length,
    notes,
  });

  const submission = await prisma.submission.create({
    data: {
      jobId,
      developerId: job.developerId,
      notes,
      checks: { create: checks },
    },
  });

  const passed = checks.every((check) => check.passed);
  await prisma.$transaction([
    prisma.artifact.deleteMany({
      where: { jobId, kind: "QA_REPORT" },
    }),
    prisma.artifact.create({
      data: {
        jobId,
        kind: "QA_REPORT",
        title: "Release QA report",
        content: [
          `Reproduction steps\n${job.workspace.reproductionSteps}`,
          `Expected\n${job.workspace.expected}`,
          `Actual\n${job.workspace.actual}`,
          `Severity\n${job.workspace.severity}`,
          `Summary\n${job.workspace.report}`,
        ].join("\n\n"),
      },
    }),
    prisma.job.update({
      where: { id: jobId },
      data: { status: passed ? "IN_REVIEW" : "REVIEW_FAILED" },
    }),
  ]);

  await recordEvent({
    actorRole: role,
    action: passed ? "submission.ready_for_human_review" : "submission.failed_fixture_checks",
    jobId,
  });
  refresh();
  redirect(`/review/${submission.id}`);
}

export async function approveJob(formData: FormData) {
  const { role } = await requireRole("admin");
  const jobId = String(formData.get("jobId") ?? "");
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { quote: true },
  });
  if (!job?.developerId || !job.quote) {
    throw new Error("Job is not ready to approve.");
  }
  const next = nextJobStatus(job.status, "REVIEW_APPROVED");

  await prisma.$transaction(async (tx) => {
    await tx.job.update({ where: { id: jobId }, data: { status: next } });
    await tx.payout.upsert({
      where: { jobId },
      update: { status: "PENDING", amount: job.quote!.developerPay },
      create: {
        jobId,
        developerId: job.developerId!,
        amount: job.quote!.developerPay,
        status: "PENDING",
      },
    });
    await tx.ledgerEntry.upsert({
      where: { idempotencyKey: `review-approved:${jobId}` },
      update: {},
      create: {
        jobId,
        type: "WORKER_EARNING_PENDING",
        amount: job.quote!.developerPay,
        currency: job.quote!.currency,
        idempotencyKey: `review-approved:${jobId}`,
        note: "Simulated earning pending buyer acceptance. No money moved.",
      },
    });
  });

  const developer = await prisma.developer.findUnique({
    where: { id: job.developerId },
    include: { jobs: true, submissions: { include: { checks: true } } },
  });

  if (developer) {
    const submissions = developer.submissions;
    const passed = submissions.filter((submission) => submission.checks.every((check) => check.passed)).length;
    await prisma.developer.update({
      where: { id: developer.id },
      data: {
        jobsCompleted: Math.max(developer.jobsCompleted, developer.jobs.filter((item) => item.status === "DELIVERED").length),
        reviewPassRate: submissions.length ? passed / submissions.length : developer.reviewPassRate,
      },
    });
  }

  await recordEvent({ actorRole: role, action: "review.approved", jobId });
  refresh();
  redirect("/admin");
}

export async function rejectJob(formData: FormData) {
  const { role } = await requireRole("admin");
  const jobId = String(formData.get("jobId") ?? "");
  const feedback = String(formData.get("feedback") ?? "").trim().slice(0, 1000);
  if (feedback.length < 12) {
    throw new Error("Provide an actionable revision reason of at least 12 characters.");
  }
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { submissions: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  const latest = job?.submissions[0];
  if (latest) {
    await prisma.reviewCheck.create({
      data: {
        submissionId: latest.id,
        type: "AI_CODE_REVIEW",
        passed: false,
        summary: "Admin spot-check rejected the delivery.",
        feedback,
      },
    });
  }
  if (!job) throw new Error("Job not found.");
  const next = nextJobStatus(job.status, "REVIEW_REJECTED");
  await prisma.job.update({
    where: { id: jobId },
    data: { status: next },
  });
  await recordEvent({ actorRole: role, action: "review.revision_required", jobId });
  refresh();
  redirect("/admin");
}

export async function acceptDelivery(formData: FormData) {
  const { role } = await requireRole("client");
  const jobId = String(formData.get("jobId") ?? "");
  const job = await prisma.job.findFirst({
    where: { id: jobId, clientId: DEFAULT_CLIENT_ID },
    include: { quote: true, developer: true },
  });
  if (!job?.quote || !job.developerId) throw new Error("Delivery not found.");
  const next = nextJobStatus(job.status, "BUYER_ACCEPTED");

  await prisma.$transaction(async (tx) => {
    await tx.job.update({ where: { id: jobId }, data: { status: next } });
    await tx.payout.updateMany({
      where: { jobId, status: "PENDING" },
      data: { status: "PAID" },
    });
    await tx.ledgerEntry.upsert({
      where: { idempotencyKey: `buyer-accepted:${jobId}` },
      update: {},
      create: {
        jobId,
        type: "WORKER_EARNING_RELEASED",
        amount: job.quote!.developerPay,
        currency: job.quote!.currency,
        idempotencyKey: `buyer-accepted:${jobId}`,
        note: "Simulated earning released in demo ledger. No money moved.",
      },
    });
  });
  await recordEvent({ actorRole: role, action: "delivery.accepted", jobId });
  refresh();
}

export async function requestRevision(formData: FormData) {
  const { role } = await requireRole("client");
  const jobId = String(formData.get("jobId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 1000);
  if (reason.length < 12) throw new Error("Describe the in-scope revision needed.");
  const job = await prisma.job.findFirst({
    where: { id: jobId, clientId: DEFAULT_CLIENT_ID },
  });
  if (!job) throw new Error("Delivery not found.");
  const next = nextJobStatus(job.status, "BUYER_REQUESTED_REVISION");
  await prisma.$transaction([
    prisma.job.update({ where: { id: jobId }, data: { status: next } }),
    prisma.revisionRequest.create({ data: { jobId, reason } }),
  ]);
  await recordEvent({ actorRole: role, action: "delivery.revision_requested", jobId });
  refresh();
}
