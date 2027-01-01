import { prisma } from "@/lib/prisma";

export async function getServiceCatalog() {
  const disciplines = await prisma.discipline.findMany({
    include: {
      templates: {
        where: { active: true },
        include: {
          versions: {
            where: { retiredAt: null },
            orderBy: { version: "desc" },
            take: 1,
          },
        },
      },
    },
    orderBy: { title: "asc" },
  });
  return disciplines.sort(
    (a, b) =>
      Number(isPurchasableDiscipline(b.launchStatus)) -
        Number(isPurchasableDiscipline(a.launchStatus)) ||
      a.title.localeCompare(b.title),
  );
}

export function isPurchasableDiscipline(launchStatus: string) {
  return launchStatus === "PAID_PILOT";
}
