import { requireAdmin, fetchAdminBackend } from "@/services/admin-session";
import { Gotra, GotraSubmission } from "@/services/gotra.service";
import GotrasClient from "./GotrasClient";

export const metadata = {
  title: "Gotra Management | Admin",
};

export default async function AdminGotrasPage() {
  const [admin, gotrasData, subsData] = await Promise.all([
    requireAdmin("VIEWER"),
    fetchAdminBackend<{ gotras: Gotra[] }>("/api/gotras/admin/all"),
    fetchAdminBackend<{ submissions: GotraSubmission[] }>(
      "/api/gotras/admin/submissions"
    ),
  ]);

  return (
    <GotrasClient
      initialGotras={gotrasData?.gotras || []}
      initialSubmissions={subsData?.submissions || []}
      adminRole={admin.role}
    />
  );
}
