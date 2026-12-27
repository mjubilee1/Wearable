import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { RoleSwitcher } from "@/components/role-switcher";
import { getRole } from "@/lib/session";

export async function AppHeader() {
  const role = await getRole();

  const links =
    role === "developer"
      ? [
          { href: "/developer", label: "Job board" },
          { href: "/review", label: "Review" },
        ]
      : role === "admin"
        ? [
            { href: "/admin", label: "Dashboard" },
            { href: "/review", label: "Review" },
          ]
        : [
            { href: "/client", label: "My jobs" },
            { href: "/submit", label: "Submit a job" },
          ];

  return (
    <header className="border-b border-border/80 bg-card/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-6">
          <BrandMark />
          <nav className="flex items-center gap-4 text-sm text-muted-foreground">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <RoleSwitcher role={role} />
      </div>
    </header>
  );
}
