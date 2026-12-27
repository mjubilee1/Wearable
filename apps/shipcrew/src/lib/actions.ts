"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { runAutomatedReview, scopeJob } from "@/lib/ai";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_CLIENT_ID,
  DEFAULT_DEVELOPER_ID,
  homeForRole,
  ROLE_COOKIE,
  type Role,
} from "@/lib/session";

function refresh() {
  revalidatePath("/", "layout");
}

export async function setRole(formData: FormData) {
  const role = String(formData.get("role") ?? "client") as Role;
  const store = await cookies();
  store.set(ROLE_COOKIE, role, { path: "/", sameSite: "lax" });
  refresh();
  redirect(homeForRole(role));
}

export async function submitIntake(formData: FormData) {
  const request = String(formData.get("request") ?? "").trim();
  const currentTools = String(formData.get("currentTools") ?? "").trim();
  const links = String(formData.get("links") ?? "").trim();
  const deadlineRaw = String(formData.get("deadline") ?? "").trim();

  if (!request) {
    throw new Error("Describe the job before submitting.");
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

  refresh();
  redirect(`/client/jobs/${job.id}`);
}

export async function acceptQuote(formData: FormData) {
  const jobId = String(formData.get("jobId") ?? "");
  await prisma.quote.update({
    where: { jobId },
    data: { accepted: true },
  });
  await prisma.job.update({
    where: { id: jobId },
    data: { status: "SCOPED" },
  });
  refresh();
  redirect(`/client/jobs/${jobId}`);
}

export async function claimJob(formData: FormData) {
  const jobId = String(formData.get("jobId") ?? "");
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job || job.status !== "SCOPED" || job.developerId) {
    throw new Error("This job is no longer available.");
  }

  await prisma.job.update({
    where: { id: jobId },
    data: { status: "IN_PROGRESS", developerId: DEFAULT_DEVELOPER_ID },
  });
  refresh();
  redirect(`/developer/jobs/${jobId}`);
}

export async function toggleChecklistItem(formData: FormData) {
  const itemId = String(formData.get("itemId") ?? "");
  const done = String(formData.get("done") ?? "") === "true";
  const item = await prisma.checklistItem.update({
    where: { id: itemId },
    data: { done },
  });
  refresh();
  revalidatePath(`/developer/jobs/${item.jobId}`);
}

export async function saveDeveloperNotes(formData: FormData) {
  const jobId = String(formData.get("jobId") ?? "");
  const developerNotes = String(formData.get("developerNotes") ?? "");
  await prisma.job.update({
    where: { id: jobId },
    data: { developerNotes },
  });
  refresh();
}

export async function submitForReview(formData: FormData) {
  const jobId = String(formData.get("jobId") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { checklist: true },
  });

  if (!job || !job.developerId) {
    throw new Error("Claim the job before submitting.");
  }

  await prisma.job.update({
    where: { id: jobId },
    data: { status: "AUTOMATED_REVIEW", developerNotes: notes },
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
  await prisma.job.update({
    where: { id: jobId },
    data: { status: passed ? "FINAL_CHECK" : "REVIEW_FAILED" },
  });

  refresh();
  redirect(`/review/${submission.id}`);
}

export async function approveJob(formData: FormData) {
  const jobId = String(formData.get("jobId") ?? "");
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { quote: true },
  });
  if (!job?.developerId || !job.quote) {
    throw new Error("Job is not ready to approve.");
  }

  await prisma.job.update({
    where: { id: jobId },
    data: { status: "DELIVERED" },
  });

  await prisma.payout.upsert({
    where: { jobId },
    update: { status: "PAID", amount: job.quote.developerPay },
    create: {
      jobId,
      developerId: job.developerId,
      amount: job.quote.developerPay,
      status: "PAID",
    },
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

  refresh();
  redirect("/admin");
}

export async function rejectJob(formData: FormData) {
  const jobId = String(formData.get("jobId") ?? "");
  const feedback = String(formData.get("feedback") ?? "").trim() || "Admin spot-check asked for another pass.";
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
  await prisma.job.update({
    where: { id: jobId },
    data: { status: "REVIEW_FAILED" },
  });
  refresh();
  redirect("/admin");
}
