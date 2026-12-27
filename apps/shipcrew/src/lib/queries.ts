import { prisma } from "@/lib/prisma";

export const jobInclude = {
  client: true,
  developer: true,
  quote: true,
  checklist: { orderBy: { sortOrder: "asc" as const } },
  payout: true,
  submissions: {
    orderBy: { createdAt: "desc" as const },
    include: { checks: true, developer: true },
  },
};

export function getJob(id: string) {
  return prisma.job.findUnique({
    where: { id },
    include: jobInclude,
  });
}
