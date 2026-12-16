import type { Metadata } from "next";
import { getAdminSession } from "@/services/admin-session";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminRealtimeWatcher from "@/components/admin/AdminRealtimeWatcher";

export const metadata: Metadata = {
  title: {
    default: "Admin Panel | Anjana Jat Mahasabha",
    template: "%s | Admin | Anjana Jat Mahasabha",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdminSession();

  // If unauthenticated, render a clean shell for the login view without admin chrome
  if (!admin) {
    return (
      <div className="admin-root min-h-screen bg-[#FAF9F7]">
        {children}
      </div>
    );
  }

  return (
    <div className="admin-root flex min-h-screen bg-[#FAF9F7]">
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
