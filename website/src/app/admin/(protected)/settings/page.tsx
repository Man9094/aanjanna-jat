import { requireAdmin, fetchAdminBackend } from "@/services/admin-session";
import { AdminUser } from "@/services/auth.service";
import SettingsClient from "./SettingsClient";

export const metadata = {
  title: "Settings | Admin",
};

export default async function SettingsPage() {
  const currentAdmin = await requireAdmin("VIEWER");

  let adminList: AdminUser[] = [];

  if (currentAdmin.role === "SUPER_ADMIN") {
    const data = await fetchAdminBackend<{ admins: AdminUser[] }>(
      "/api/admin/users"
    );
    adminList = data?.admins || [];
  }

  return (
    <SettingsClient
      currentAdmin={currentAdmin}
      adminList={adminList}
    />
  );
}
