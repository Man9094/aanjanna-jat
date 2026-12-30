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

/**
 * Resolves the normalized internal backend URL for Next.js Server Components.
 */
export function getBackendInternalUrl(): string {
  return getApiBaseUrl();
}

export async function fetchAdminBackend<T>(
  endpoint: string
): Promise<T | null> {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("admin_session")?.value;
    if (!sessionToken) return null;

    const apiUrl = getBackendInternalUrl();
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

/**
 * Request-deduplicated authoritative admin session check against backend /api/auth/me.
 */
export const getAdminSession = cache(
  async (): Promise<AdminUser | null> => {
    const data = await fetchAdminBackend<{ admin?: AdminUser }>("/api/auth/me");
    return data?.admin || null;
  }
);

/**
 * Requires admin session on server components, redirecting to /admin/login if unauthenticated.
 */
export async function requireAdmin(
  minRole: AdminRole = "VIEWER",
  callbackPath?: string
): Promise<AdminUser> {
  const admin = await getAdminSession();

  if (!admin) {
    const target = callbackPath
      ? `/admin/login?callbackUrl=${encodeURIComponent(callbackPath)}`
      : "/admin/login";
    redirect(target);
  }

  if (!hasRole(admin.role, minRole)) {
    redirect("/admin?error=unauthorized");
  }

  return admin;
}
