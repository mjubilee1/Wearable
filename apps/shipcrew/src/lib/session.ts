import { cookies } from "next/headers";

export type Role = "client" | "developer" | "admin";

export const ROLE_COOKIE = "shipcrew_role";
export const DEFAULT_CLIENT_ID = "client_harbor";
export const DEFAULT_DEVELOPER_ID = "dev_amina";

export async function getRole(): Promise<Role> {
  const store = await cookies();
  const value = store.get(ROLE_COOKIE)?.value;
  if (value === "developer" || value === "admin" || value === "client") {
    return value;
  }
  return "client";
}

export function homeForRole(role: Role) {
  if (role === "developer") return "/developer";
  if (role === "admin") return "/admin";
  return "/client";
}
