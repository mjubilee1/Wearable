import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { RoleSwitcher } from "@/components/role-switcher";
import { getRole, isDemoRoleSwitcherEnabled } from "@/lib/session";

export async function AppHeader() {
  const role = await getRole();

  const links =
    role === "developer"
      ? [
          { href: "/developer", label: "Dispatch" },
          { href: "/review", label: "My reviews" },
        ]
      : role === "reviewer"
        ? [{ href: "/review", label: "Review queue" }]
      : role === "admin"
        ? [
            { href: "/admin", label: "Operations" },
            { href: "/review", label: "QA history" },
          ]
        : [
            { href: "/client", label: "My work" },
            { href: "/submit", label: "Submit work" },
          ];

  return (
    <header className="border-b border-border/80 bg-card/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-6">
          <BrandMark />
          <nav aria-label="Primary navigation" className="flex items-center gap-4 text-sm text-muted-foreground">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        {isDemoRoleSwitcherEnabled() ? <RoleSwitcher role={role} /> : null}
      </div>
    </header>
  );
}
