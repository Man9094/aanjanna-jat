import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminUser } from "./auth.service";
import { getApiBaseUrl } from "./api-client";

export type AdminRole = "SUPER_ADMIN" | "ADMIN" | "EDITOR" | "VIEWER";

const ROLE_HIERARCHY: AdminRole[] = [
  "VIEWER",
  "EDITOR",
  "ADMIN",
  "SUPER_ADMIN",
];

export function hasRole(
  userRole: AdminRole,
  requiredRole: AdminRole
): boolean {
  const userLevel = ROLE_HIERARCHY.indexOf(userRole);
  const requiredLevel = ROLE_HIERARCHY.indexOf(requiredRole);
  return userLevel >= requiredLevel;
}

export async function fetchAdminBackend<T>(
  endpoint: string
): Promise<T | null> {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("admin_session")?.value;
    if (!sessionToken) return null;

    const apiUrl = getApiBaseUrl();
    const res = await fetch(
      `${apiUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`,
      {
        headers: {
          Cookie: `admin_session=${sessionToken}`,
          Authorization: `Bearer ${sessionToken}`,
        },
        cache: "no-store",
      }
    );

    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data ?? json) as T;
  } catch {
    return null;
  }
}

export const getAdminSession = cache(
  async (): Promise<AdminUser | null> => {
    const data = await fetchAdminBackend<{ admin?: AdminUser }>("/api/auth/me");
    return data?.admin || null;
  }
);

export async function requireAdmin(
  minRole: AdminRole = "VIEWER"
): Promise<AdminUser> {
  const admin = await getAdminSession();

  if (!admin) {
    redirect("/admin/login");
  }

  if (!hasRole(admin.role, minRole)) {
    redirect("/admin?error=unauthorized");
  }

  return admin;
}
