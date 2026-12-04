"use client";

import Link from "next/link";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  title?: string;
  subtitle?: string;
  greeting?: string;
  meta?: string;
  className?: string;
}

export function AppHeader({
  title,
  subtitle,
  greeting,
  meta,
  className,
}: AppHeaderProps) {
  const { t } = useI18n();
  const isHome = Boolean(greeting);

  return (
    <header
      translate="no"
      className={cn("sticky top-0 z-40 -mx-4 bg-background/95 px-4 pb-3 pt-2 backdrop-blur-md", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          {isHome ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <p className="font-headline-md text-sm font-bold text-primary">{t.appName}</p>
              </div>
              {meta && (
                <p className="mt-0.5 truncate text-sm text-on-surface-variant">{meta}</p>
              )}
              <h1 className="mt-2 font-headline-lg text-[1.75rem] font-extrabold leading-tight tracking-tight text-on-surface">
                {greeting}
              </h1>
            </>
          ) : (
            <>
              <h1 className="font-headline-lg text-headline-lg font-extrabold tracking-tight text-on-surface">
                {title ?? t.appName}
              </h1>
              {subtitle && (
                <p className="mt-1 text-body-sm text-on-surface-variant">{subtitle}</p>
              )}
            </>
          )}
        </div>
        <Link
          href="/settings"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface text-on-surface shadow-sm transition-transform active:scale-95"
          aria-label={t.common.notifications}
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden>
            notifications
          </span>
        </Link>
      </div>
    </header>
  );
}