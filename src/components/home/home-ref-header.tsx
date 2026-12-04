"use client";

import Link from "next/link";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

interface HomeRefHeaderProps {
  greetingLine: string;
  className?: string;
  notificationsEnabled?: boolean;
}

export function HomeRefHeader({
  greetingLine,
  className,
  notificationsEnabled,
}: HomeRefHeaderProps) {
  const { t } = useI18n();

  return (
    <header className={cn("pt-1", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary"
            aria-hidden
          >
            <span
              className="material-symbols-outlined text-[26px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              recycling
            </span>
          </div>
          <div className="min-w-0">
            <p className="truncate font-headline-md text-lg font-extrabold tracking-tight text-on-surface">
              {t.appName}
            </p>
          </div>
        </div>
        <Link
          href="/settings"
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-outline-variant/80 bg-surface text-on-surface shadow-sm"
          aria-label={t.common.notifications}
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden>
            notifications
          </span>
          {notificationsEnabled && (
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-error ring-2 ring-surface" />
          )}
        </Link>
      </div>
      <h1 className="mt-4 font-headline-lg text-[1.65rem] font-extrabold leading-tight tracking-tight text-on-surface">
        {greetingLine}
      </h1>
      <p className="mt-1 text-sm text-on-surface-variant">{t.home.nextCollectionsIntro}</p>
    </header>
  );
}