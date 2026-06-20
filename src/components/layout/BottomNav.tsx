"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, Search, Sparkles, LibraryBig } from "lucide-react";
import { cn } from "@/lib/utils";
import { SearchOverlay } from "@/components/ui/SearchOverlay";

const TABS = [
  { href: "/",        label: "Home",    icon: Home },
  { href: "/books",   label: "Books",   icon: BookOpen },
  { href: "/topics",  label: "Topics",  icon: Sparkles },
  { href: "/library", label: "Library", icon: LibraryBig },
];

export function BottomNav() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      <nav className="fixed bottom-0 left-0 right-0 z-40 safe-bottom">
        <div className="glass-strong mx-auto flex max-w-md items-center justify-between rounded-t-3xl px-1 pt-2">

          {/* Regular nav tabs */}
          {TABS.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname?.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className="relative flex flex-1 flex-col items-center gap-1 px-2 pb-2 pt-1"
              >
                {active && (
                  <span className="absolute -top-1 h-1 w-8 rounded-full bg-violet-bright shadow-glow-sm" />
                )}
                <Icon
                  size={22}
                  strokeWidth={active ? 2.4 : 1.8}
                  className={cn(
                    "transition-colors",
                    active ? "text-violet-bright" : "text-mist"
                  )}
                />
                <span
                  className={cn(
                    "text-[11px] font-medium transition-colors",
                    active ? "text-bone" : "text-mist"
                  )}
                >
                  {label}
                </span>
              </Link>
            );
          })}

          {/* Search tab — opens overlay instead of navigating */}
          <button
            onClick={() => setSearchOpen(true)}
            className="relative flex flex-1 flex-col items-center gap-1 px-2 pb-2 pt-1"
          >
            <Search size={22} strokeWidth={1.8} className="text-mist transition-colors" />
            <span className="text-[11px] font-medium text-mist transition-colors">
              Search
            </span>
          </button>

        </div>
      </nav>
    </>
  );
}
