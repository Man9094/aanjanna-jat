import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Admin Panel | Anjana Jat Mahasabha",
    template: "%s | Admin | Anjana Jat Mahasabha",
  },
  robots: { index: false, follow: false },
};

/**
 * Shared base shell for all /admin/* routes (including /admin/login).
 * Protected pages live under app/admin/(protected)/ so authentication checks
 * never wrap /admin/login and cause an infinite self-redirect loop.
 */
export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="admin-root min-h-screen bg-[#FAF9F7]">{children}</div>;
}
