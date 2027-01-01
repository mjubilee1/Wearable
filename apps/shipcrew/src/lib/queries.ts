import { prisma } from "@/lib/prisma";
import {
  DEFAULT_CLIENT_ID,
  DEFAULT_DEVELOPER_ID,
  getRole,
} from "@/lib/session";

export const jobInclude = {
  client: true,
  developer: true,
  quote: true,
  checklist: { orderBy: { sortOrder: "asc" as const } },
  payout: true,
  offers: true,
  workspace: true,
  artifacts: { orderBy: { createdAt: "desc" as const } },
  revisions: { orderBy: { createdAt: "desc" as const } },
  ledgerEntries: { orderBy: { createdAt: "desc" as const } },
  submissions: {
    orderBy: { createdAt: "desc" as const },
    include: {
      checks: true,
      developer: true,
      criterionEvidence: true,
      independentReview: { include: { reviewer: true } },
    },
  },
  templateVersion: { include: { serviceTemplate: { include: { discipline: true } } } },
  dispatchDecisions: {
    orderBy: { createdAt: "desc" as const },
    take: 1,
    include: { policyVersion: true },
  },
};

export function getJob(id: string) {
  return prisma.job.findUnique({
    where: { id },
    include: jobInclude,
  });
}

export async function getAuthorizedJob(id: string) {
  const role = await getRole();
  return prisma.job.findFirst({
    where: {
      id,
      ...(role === "client"
        ? { clientId: DEFAULT_CLIENT_ID }
        : role === "developer"
          ? { developerId: DEFAULT_DEVELOPER_ID }
          : {}),
    },
    include: jobInclude,
  });
}
