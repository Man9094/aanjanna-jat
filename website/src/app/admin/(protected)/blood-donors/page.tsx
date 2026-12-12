import { requireAdmin, fetchAdminBackend } from "@/services/admin-session";
import type { BloodDonorItem } from "@/services/blood-donor.service";
import BloodDonorsClient from "./BloodDonorsClient";

export const metadata = {
  title: "Blood Donors Registry | Admin",
};

export default async function AdminBloodDonorsPage() {
  const [admin, data] = await Promise.all([
    requireAdmin("VIEWER"),
    fetchAdminBackend<{
      donors: BloodDonorItem[];
      total: number;
    }>("/api/blood-donors/admin?limit=100"),
  ]);

  return (
    <BloodDonorsClient
      initialDonors={data?.donors || []}
      adminRole={admin.role}
    />
  );
}
