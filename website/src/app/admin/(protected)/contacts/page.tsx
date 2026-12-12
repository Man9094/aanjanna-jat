import { requireAdmin, fetchAdminBackend } from "@/services/admin-session";
import type { ContactMessageItem } from "@/services/contact.service";
import ContactsClient from "./ContactsClient";

export const metadata = {
  title: "Contact Inquiries | Admin",
};

export default async function AdminContactsPage() {
  const [admin, data] = await Promise.all([
    requireAdmin("VIEWER"),
    fetchAdminBackend<{
      messages: ContactMessageItem[];
      total: number;
      unreadCount: number;
    }>("/api/contact/admin?limit=100"),
  ]);

  return (
    <ContactsClient
      initialMessages={data?.messages || []}
      adminRole={admin.role}
    />
  );
}
