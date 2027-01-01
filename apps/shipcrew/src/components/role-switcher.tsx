import { setRole } from "@/lib/actions";
import type { Role } from "@/lib/session";
import { Button } from "@/components/ui/button";

const ROLES: { id: Role; label: string }[] = [
  { id: "client", label: "Client" },
  { id: "developer", label: "Worker" },
  { id: "reviewer", label: "Reviewer" },
  { id: "admin", label: "Admin" },
];

export function RoleSwitcher({ role }: { role: Role }) {
  return (
    <form action={setRole}>
      <fieldset className="flex items-center gap-1 rounded-lg border border-border bg-background p-1">
        <legend className="sr-only">Development demo role</legend>
        {ROLES.map((item) => (
          <Button
            key={item.id}
            type="submit"
            name="role"
            value={item.id}
            size="sm"
            variant={role === item.id ? "default" : "ghost"}
            className="min-h-10 px-3"
            aria-pressed={role === item.id}
          >
            {item.label}
          </Button>
        ))}
      </fieldset>
    </form>
  );
}
