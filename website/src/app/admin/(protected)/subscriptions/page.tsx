import { requireAdmin, fetchAdminBackend } from "@/services/admin-session";
import type { SubscriptionItem } from "@/services/subscription.service";
import SubscriptionsClient from "./SubscriptionsClient";

export const metadata = {
  title: "Subscribers & Launch Waitlists | Admin",
};

export default async function AdminSubscriptionsPage() {
  const admin = await requireAdmin("VIEWER");

  const data = await fetchAdminBackend<{
    subscriptions: SubscriptionItem[];
    total: number;
  }>("/api/subscriptions/admin");

  return (
    <SubscriptionsClient
      initialSubscriptions={data?.subscriptions || []}
      adminRole={admin.role}
    />
  );
}
