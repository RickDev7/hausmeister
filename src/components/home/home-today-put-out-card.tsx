"use client";

import { useState } from "react";
import type { EnrichedCollection } from "@/lib/collections";
import { getTypeMeta } from "@/lib/collection-types";
import { formatExportDate, formatPutOutCardDate } from "@/lib/format-locale";
import { getCollectionTypeLabel } from "@/lib/waste-type-labels";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { CheckInDialog } from "@/components/collections/check-in-dialog";
import { wasteTypeHomeCardClass } from "@/lib/waste-type-styles";
import { cn } from "@/lib/utils";

interface HomeTodayPutOutCardProps {
  event: EnrichedCollection;
  showDayTitle?: boolean;
}

export function HomeTodayPutOutCard({ event, showDayTitle = true }: HomeTodayPutOutCardProps) {
  const { addresses, checkInForEvent, checkedEventIds, settings } = useApp();
  const showAddress = addresses.length > 1;
  const { t, locale } = useI18n();
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const done = checkedEventIds.has(event.id);
  const typeLabel = getCollectionTypeLabel(event.type, t);
  const meta = getTypeMeta(event.type);
  const dateLabel = formatPutOutCardDate(event.putOutDate, locale);
  const detailed = settings.viewMode === "detailed";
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

  return (
    <>
      <article className={cn("home-today-card", wasteTypeHomeCardClass(event.type))}>
        <div className="home-today-card__top">
          <span className="material-symbols-outlined text-[22px] text-white/90" aria-hidden>
            calendar_clock
          </span>
          <div className="min-w-0 flex-1 px-2">
            {showDayTitle && (
              <p className="text-sm font-bold leading-snug text-white">{t.home.todayCardTitle}</p>
            )}
            <p className="text-xs font-medium capitalize text-white/85">{dateLabel}</p>
          </div>
          {done && (
            <span className="material-symbols-outlined text-[22px] text-white/80" aria-hidden>
              check_circle
            </span>
          )}
        </div>

        <div className="home-today-card__body">
          <div className="home-today-card__info">
            <div className="home-today-card__type-icon" aria-hidden>
              <span className="text-2xl">{meta.icon}</span>
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-extrabold tracking-tight text-white">{typeLabel}</h2>
              {showAddress && (
                <p className="mt-1 truncate text-sm text-white/90">{event.addressName}</p>
              )}
              <p className="mt-0.5 text-xs font-medium text-white/85">
                {t.checkIn.collectionDate}: {collectionLabel}
              </p>
              {detailed && (
                <p className="text-xs text-white/75">
                  {t.checkIn.putOutDate}: {formatPutOutCardDate(event.putOutDate, locale)}
                </p>
              )}
            </div>
          </div>
          <div className="home-today-card__bin" aria-hidden>
            <span className="text-[4.5rem] leading-none drop-shadow-md">{meta.icon}</span>
          </div>
        </div>

        {!done ? (
          <button
            type="button"
            disabled={submitting}
            onClick={runCheckIn}
            className="btn-hero-checkin mt-4 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden>
              check_circle
            </span>
            {t.checkIn.action}
          </button>
        ) : (
          <p className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white/20 py-3 text-sm font-bold text-white">
            <span className="material-symbols-outlined text-[20px]" aria-hidden>
              done_all
            </span>
            {t.checkIn.done}
          </p>
        )}
      </article>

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