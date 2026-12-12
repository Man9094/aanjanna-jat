import { requireAdmin, fetchAdminBackend } from "@/services/admin-session";
import type { DonationOrderItem, UpiSubmission } from "@/services/payment.service";
import DonationsClient from "./DonationsClient";

export const metadata = {
  title: "Donations & UPI Verification | Admin",
};

export default async function AdminDonationsPage() {
  const [admin, upiData, ordersData] = await Promise.all([
    requireAdmin("VIEWER"),
    fetchAdminBackend<{
      total: number;
      pending: number;
      verified?: number;
      submissions: UpiSubmission[];
    }>("/api/payments/upi-submissions"),
    fetchAdminBackend<{
      total: number;
      successful: number;
      pending: number;
      orders: DonationOrderItem[];
    }>("/api/payments/orders"),
  ]);

  return (
    <DonationsClient
      initialUpiSubmissions={upiData?.submissions || []}
      initialOrders={ordersData?.orders || []}
      adminRole={admin.role}
    />
  );
}
