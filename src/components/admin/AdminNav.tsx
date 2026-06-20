"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BookOpen, Sparkles, Image as ImageIcon, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/books", label: "Books", icon: BookOpen },
  { href: "/admin/topics", label: "Topics", icon: Sparkles },
  { href: "/admin/media", label: "Media", icon: ImageIcon },
];

export function AdminNav() {
  const pathname = usePathname();
  const { signOut } = useAuth();

  if (pathname === "/admin/login") return null;

  return (
    <header className="glass-strong sticky top-0 z-30 flex items-center justify-between px-4 py-3">
      <nav className="flex items-center gap-1 overflow-x-auto">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? pathname === "/admin" : pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors",
                active ? "bg-violet text-bone" : "text-mist"
              )}
            >
              <Icon size={15} />
              {label}
            </Link>
          );
        })}
      </nav>
      <button
        onClick={() => signOut()}
        className="flex shrink-0 items-center gap-1 text-xs text-mist"
      >
        <LogOut size={14} />
        Sign out
      </button>
    </header>
  );
}
