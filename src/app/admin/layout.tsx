import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminNav } from "@/components/admin/AdminNav";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-void text-bone">
        <AdminNav />
        <div className="px-5 py-6">{children}</div>
      </div>
    </AdminGuard>
  );
}
