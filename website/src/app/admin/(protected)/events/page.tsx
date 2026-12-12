import { requireAdmin, fetchAdminBackend } from "@/services/admin-session";
import { EventItem } from "@/services/event.service";
import EventsClient from "./EventsClient";

export const metadata = {
  title: "Events Management | Admin",
};

export default async function AdminEventsPage() {
  const [admin, data] = await Promise.all([
    requireAdmin("EDITOR"),
    fetchAdminBackend<{ events: EventItem[] }>("/api/events/admin"),
  ]);

  return (
    <EventsClient
      initialEvents={data?.events || []}
      adminRole={admin.role}
    />
  );
}
