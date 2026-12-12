import { requireAdmin, fetchAdminBackend } from "@/services/admin-session";
import { Announcement } from "@/services/announcement.service";
import AnnouncementsClient from "./AnnouncementsClient";

export const metadata = {
  title: "Announcements | Admin",
};

export default async function AdminAnnouncementsPage() {
  const [admin, data] = await Promise.all([
    requireAdmin("EDITOR"),
    fetchAdminBackend<{ announcements: Announcement[] }>(
      "/api/announcements/admin"
    ),
  ]);

  return (
    <AnnouncementsClient
      initialAnnouncements={data?.announcements || []}
      adminRole={admin.role}
    />
  );
}
