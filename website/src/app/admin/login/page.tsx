import { Suspense } from "react";
import AdminLoginForm from "@/components/admin/AdminLoginForm";

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[85vh] bg-[#FAF9F7]" />}>
      <AdminLoginForm />
    </Suspense>
  );
}
