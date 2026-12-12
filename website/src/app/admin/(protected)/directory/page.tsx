import { requireAdmin, fetchAdminBackend } from "@/services/admin-session";
import { DirectoryLocation } from "@/services/directory.service";
import DirectoryClient from "./DirectoryClient";

export const metadata = {
  title: "Directory Management | Admin",
};

export default async function AdminDirectoryPage() {
  const [admin, data] = await Promise.all([
    requireAdmin("VIEWER"),
    fetchAdminBackend<{ locations: DirectoryLocation[]; total: number }>(
      "/api/directory/admin?limit=200"
    ),
  ]);

  return (
    <DirectoryClient
      initialLocations={data?.locations || []}
      total={data?.total || 0}
      adminRole={admin.role}
    />
  );
}
