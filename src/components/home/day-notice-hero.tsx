"use client";

import { useMemo, useState } from "react";
import type { DayNoticeState } from "@/lib/day-notice";
import type { EnrichedCollection } from "@/lib/collections";
import { getTypeMeta } from "@/lib/collection-types";
import { formatExportDate, formatLongDate } from "@/lib/format-locale";
import { getCollectionTypeLabel } from "@/lib/waste-type-labels";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { CheckInDialog } from "@/components/collections/check-in-dialog";

interface DayNoticeHeroProps {
  notice: DayNoticeState;
}

export function DayNoticeHero({ notice }: DayNoticeHeroProps) {
  const { t, locale } = useI18n();
  const showOverdue =
    notice.overdueEvents.length > 0 && notice.mode !== "today-all-done";

  const title = useMemo(() => {
    switch (notice.mode) {
      case "today-action":
        return t.home.dayNotice.todayTitle;
      case "today-all-done":
        return t.home.dayNotice.allDoneTitle;
      case "overdue":
        return t.home.dayNotice.overdueTitle;
      default:
        return t.home.dayNotice.noTodayTitle;
    }
  }, [notice.mode, t]);

  const subtitle = useMemo(() => {
    if (notice.mode === "today-action") {
      return t.home.dayNotice.todayCount.replace("{count}", String(notice.todayEvents.length));
    }
    if (notice.mode === "no-today" && notice.nextPutOutDate) {
      return t.home.dayNotice.nextPutOut.replace(
        "{date}",
        formatLongDate(notice.nextPutOutDate, locale)
      );
    }
    if (notice.mode === "overdue") {
      return t.home.dayNotice.overdueHint;
    }
    return null;
  }, [notice, t, locale]);

  const mainEvents =
    notice.mode === "today-action" || notice.mode === "today-all-done"
      ? notice.todayEvents
      : notice.mode === "no-today"
        ? notice.nextPutOutEvents
        : [];

  return (
    <div className="space-y-3">
      <section className="hero-next-collection flex items-start justify-between gap-3">
        <div className="relative z-10 min-w-0 flex-1 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-white/75">
            {t.home.dayNotice.badge}
          </p>
          <h2 className="text-xl font-extrabold leading-snug tracking-tight text-white sm:text-2xl">
            {title}
          </h2>
          {subtitle && <p className="text-sm font-medium text-white/90">{subtitle}</p>}

          {mainEvents.length > 0 && (
            <ul className="mt-2 space-y-2">
              {mainEvents.map((event) => (
                <DayNoticeEventCard key={event.id} event={event} variant="hero" />
              ))}
            </ul>
          )}
        </div>
        <HeroAccent mode={notice.mode} />
      </section>

      {showOverdue && (
        <section className="rounded-2xl border border-orange-300/80 bg-orange-50 p-4 dark:border-orange-800 dark:bg-orange-950/40">
          <h3 className="text-sm font-bold text-orange-900 dark:text-orange-100">
            {t.home.dayNotice.overdueTitle}
          </h3>
          <p className="mt-0.5 text-xs text-orange-800/90 dark:text-orange-200/90">
            {t.home.dayNotice.overdueHint}
          </p>
          <ul className="mt-3 space-y-2">
            {notice.overdueEvents.map((event) => (
              <DayNoticeEventCard key={event.id} event={event} variant="overdue" />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function HeroAccent({ mode }: { mode: DayNoticeState["mode"] }) {
  const icon =
    mode === "today-all-done"
      ? "done_all"
      : mode === "no-today"
        ? "event_available"
        : mode === "overdue"
          ? "warning"
          : "recycling";
  return (
    <div className="hero-next-visual shrink-0" aria-hidden>
      <span
        className="material-symbols-outlined text-[4.5rem] text-white/25 sm:text-7xl"
        style={{ fontVariationSettings: "'FILL' 1" }}
      >
        {icon}
      </span>
    </div>
  );
}

function DayNoticeEventCard({
  event,
  variant,
}: {
  event: EnrichedCollection;
  variant: "hero" | "overdue";
}) {
  const { checkInForEvent, checkedEventIds, settings } = useApp();
  const { t, locale } = useI18n();
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const done = checkedEventIds.has(event.id);
  const typeLabel = getCollectionTypeLabel(event.type, t);
  const meta = getTypeMeta(event.type);
  const putOutLabel = formatExportDate(event.putOutDate, locale);
  const collectionLabel = formatExportDate(event.collectionDate, locale);

  const runCheckIn = async () => {
    if (done || submitting) return;
    if (settings.viewMode === "detailed") {
      setDialogOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      await checkInForEvent(event);
    } finally {
      setSubmitting(false);
    }
  };

  const baseClass =
    variant === "hero"
      ? "rounded-xl bg-white/15 p-3 text-white backdrop-blur-sm"
      : "rounded-xl border border-orange-200 bg-white p-3 dark:border-orange-900 dark:bg-surface-container-low";

  return (
    <>
      <li className={baseClass}>
        <div className="flex items-start gap-2">
          <span className="text-2xl" aria-hidden>
            {meta.icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold leading-tight">{typeLabel}</p>
            <p
              className={
                variant === "hero"
                  ? "mt-0.5 truncate text-sm text-white/85"
                  : "mt-0.5 truncate text-sm text-on-surface-variant"
              }
            >
              {event.addressName}
            </p>
            <p
              className={
                variant === "hero"
                  ? "mt-1 text-xs text-white/75"
                  : "mt-1 text-xs text-on-surface-variant"
              }
            >
              {t.home.dayNotice.putOut}: {putOutLabel}
              <span className="mx-1" aria-hidden>
                ·
              </span>
              {t.checkIn.collectionDate}: {collectionLabel}
            </p>
          </div>
        </div>
        {!done && (
          <button
            type="button"
            disabled={submitting}
            onClick={runCheckIn}
            className={
              variant === "hero"
                ? "btn-hero-checkin mt-3 w-full cursor-pointer py-2.5 text-sm"
                : "mt-3 w-full cursor-pointer rounded-xl bg-primary px-3 py-2.5 text-sm font-semibold text-white"
            }
          >
            {t.checkIn.action}
          </button>
        )}
        {done && (
          <p
            className={
              variant === "hero"
                ? "mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white/90"
                : "mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary"
            }
          >
            <span className="material-symbols-outlined text-base" aria-hidden>
              check_circle
            </span>
            {t.checkIn.done}
          </p>
        )}
      </li>

      <CheckInDialog
        event={event}
        mode="completed"
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onConfirm={async (note, photo) => {
          await checkInForEvent(event, { note, photoDataUrl: photo });
        }}
      />
    </>
  );
}