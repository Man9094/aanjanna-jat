import { requireAdmin, fetchAdminBackend } from "@/services/admin-session";
import type {
  ExecutiveMemberItem,
  LeaderItem,
} from "@/services/leader.service";
import LeadersAdminClient from "./LeadersAdminClient";

export const metadata = {
  title: "Leadership & State Executives | Admin",
};

export default async function AdminLeadersPage() {
  const [admin, data] = await Promise.all([
    requireAdmin("VIEWER"),
    fetchAdminBackend<{
      leaders: LeaderItem[];
      executiveMembers: ExecutiveMemberItem[];
    }>("/api/leaders/admin"),
  ]);

  return (
    <LeadersAdminClient
      initialLeaders={data?.leaders || []}
      initialExecutives={data?.executiveMembers || []}
      adminRole={admin.role}
    />
  );
}
