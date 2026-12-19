"use client";

import { Clapperboard, Tv } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";

const NAV_ITEMS = [
  { href: "/", label: "TV en vivo", icon: Tv, matchExact: true },
  { href: "/series", label: "Series", icon: Clapperboard, matchExact: false },
] as const;

export const AppNav = () => {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegación principal" className="flex items-center gap-1">
      {NAV_ITEMS.map(({ href, label, icon: Icon, matchExact }) => {
        const isActive = matchExact ? pathname === href : pathname.startsWith(href);

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`inline-flex min-h-9 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-primary/15 text-primary-text ring-1 ring-primary/40"
                : "text-muted hover:bg-surface-hover hover:text-foreground"
            }`}
          >
            <Icon aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-4" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
