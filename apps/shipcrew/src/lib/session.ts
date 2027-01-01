import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type Role = "client" | "developer" | "reviewer" | "admin";

export const ROLE_COOKIE = "shipcrew_role";
export const DEFAULT_CLIENT_ID = "client_harbor";
export const DEFAULT_DEVELOPER_ID = "dev_amina";
export const DEFAULT_REVIEWER_ID = "reviewer_morgan";
export const DEFAULT_ADMIN_ID = "operator_demo";

export async function getRole(): Promise<Role> {
  const store = await cookies();
  const value = store.get(ROLE_COOKIE)?.value;
  if (value === "developer" || value === "reviewer" || value === "admin" || value === "client") {
    return value;
  }
  return "client";
}

export async function requireRole(...allowed: Role[]) {
  const role = await getRole();
  if (!allowed.includes(role)) {
    throw new Error(`This action requires the ${allowed.join(" or ")} demo role.`);
  }
  return {
    role,
    actorId:
      role === "client"
        ? DEFAULT_CLIENT_ID
        : role === "developer"
          ? DEFAULT_DEVELOPER_ID
          : role === "reviewer"
            ? DEFAULT_REVIEWER_ID
          : DEFAULT_ADMIN_ID,
  };
}

export async function requirePageRole(...allowed: Role[]) {
  const role = await getRole();
  if (!allowed.includes(role)) {
    redirect(homeForRole(role));
  }
  return {
    role,
    actorId:
      role === "client"
        ? DEFAULT_CLIENT_ID
        : role === "developer"
          ? DEFAULT_DEVELOPER_ID
          : role === "reviewer"
            ? DEFAULT_REVIEWER_ID
          : DEFAULT_ADMIN_ID,
  };
}

export function isDemoRoleSwitcherEnabled() {
  return process.env.NODE_ENV !== "production" || process.env.SHIPCREW_DEMO_MODE === "true";
}

export function homeForRole(role: Role) {
  if (role === "developer") return "/developer";
  if (role === "reviewer") return "/review";
  if (role === "admin") return "/admin";
  return "/client";
}
