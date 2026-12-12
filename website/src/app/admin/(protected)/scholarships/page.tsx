import { requireAdmin, fetchAdminBackend } from "@/services/admin-session";
import type { ScholarshipApplicationItem } from "@/services/scholarship.service";
import ScholarshipsClient from "./ScholarshipsClient";

export const metadata = {
  title: "Scholarship Applications | Admin",
};

export default async function AdminScholarshipsPage() {
  const [admin, data] = await Promise.all([
    requireAdmin("VIEWER"),
    fetchAdminBackend<{
      applications: ScholarshipApplicationItem[];
      total: number;
    }>("/api/scholarships/admin/applications?limit=100"),
  ]);

  return (
    <ScholarshipsClient
      initialApplications={data?.applications || []}
      adminRole={admin.role}
    />
  );
}
