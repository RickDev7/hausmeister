"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", labelKey: "home" as const, iconName: "home" },
  { href: "/calendar", labelKey: "calendar" as const, iconName: "calendar_month" },
  { href: "/history", labelKey: "history" as const, iconName: "bar_chart" },
  { href: "/addresses", labelKey: "addresses" as const, iconName: "location_on" },
  { href: "/settings", labelKey: "settings" as const, iconName: "settings" },
];

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav
      translate="no"
      aria-label={t.nav.main}
      className="nav-shell fixed bottom-0 left-0 right-0 z-50"
    >
      <div className="mx-auto flex max-w-[480px] items-stretch justify-around px-2 pb-safe-area-bottom pt-2">
        {navItems.map(({ href, labelKey, iconName }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-0.5 py-1.5 transition-colors",
                active ? "text-primary" : "text-on-surface-variant"
              )}
            >
              <span
                className="material-symbols-outlined text-[26px]"
                style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden
              >
                {iconName}
              </span>
              <span className="max-w-full truncate text-[11px] font-semibold">{t.nav[labelKey]}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}