"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

const PUBLIC_ADMIN_ROUTES = ["/admin/login"];

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isPublicRoute = PUBLIC_ADMIN_ROUTES.includes(pathname ?? "");

  useEffect(() => {
    if (loading || isPublicRoute) return;

    // Not signed in, or signed in but not granted admin rights — bounce to
    // Home, never reveal the admin login. Regular users should never know
    // this surface exists.
    if (!user || !isAdmin) {
      router.replace("/");
    }
  }, [loading, user, isAdmin, isPublicRoute, router]);

  if (isPublicRoute) return <>{children}</>;

  if (loading || !user || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-void">
        <p className="text-mist">Loading…</p>
      </div>
    );
  }

  return <>{children}</>;
}
