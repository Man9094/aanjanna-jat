import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Login | Anjana Jat Mahasabha",
  robots: { index: false, follow: false },
};

/**
 * Isolated layout for /admin/login (inherits only AdminRootLayout, not AdminProtectedLayout).
 */
export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
