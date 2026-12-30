import { requireAdmin } from "@/services/admin-session";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminRealtimeWatcher from "@/components/admin/AdminRealtimeWatcher";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Authoritative server-side auth check via backend API for protected admin routes only.
  const admin = await requireAdmin();

  return (
    <div className="flex min-h-screen bg-[#FAF9F7]">
      <AdminSidebar role={admin.role} />
      <div className="flex flex-1 flex-col overflow-hidden lg:ml-64">
        <AdminHeader adminName={admin.name} adminRole={admin.role} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
      <AdminRealtimeWatcher />
    </div>
  );
}
