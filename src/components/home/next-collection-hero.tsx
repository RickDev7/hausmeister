"use client";

import { useState } from "react";
import type { EnrichedCollection } from "@/lib/collections";
import { getTypeMeta } from "@/lib/collection-types";
import { formatLongDate } from "@/lib/format-locale";
import { getCollectionTypeLabel } from "@/lib/waste-type-labels";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { CheckInDialog } from "@/components/collections/check-in-dialog";

interface NextCollectionHeroProps {
  event: EnrichedCollection;
}

export function NextCollectionHero({ event }: NextCollectionHeroProps) {
  const { checkInForEvent, completedEventIds, settings } = useApp();
  const { t, locale } = useI18n();
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const done = completedEventIds.has(event.id);
  const typeLabel = getCollectionTypeLabel(event.type, t);
  const meta = getTypeMeta(event.type);
  const dateLabel = formatLongDate(event.putOutDate, locale);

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
      <section className="hero-next-collection">
        <HeroContent>
          <p className="text-sm font-semibold uppercase tracking-wide text-white/80">
            {t.home.nextCollection}
          </p>
          <p className="mt-2 text-lg font-medium capitalize text-white/90">{dateLabel}</p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-white">{typeLabel}</h2>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-white/85">
            <span className="material-symbols-outlined text-[18px]" aria-hidden>
              location_on
            </span>
            <span className="truncate">{event.addressName}</span>
          </p>

          {!done && (
            <button
              type="button"
              disabled={submitting}
              onClick={runCheckIn}
              className="btn-hero-checkin mt-6 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden>
                check_circle
              </span>
              {t.checkIn.action}
            </button>
          )}
          {done && (
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white">
              <span className="material-symbols-outlined text-[20px]" aria-hidden>
                done_all
              </span>
              {t.checkIn.done}
            </p>
          )}
        </HeroContent>

        <div className="hero-next-visual" aria-hidden>
          <span className="text-7xl drop-shadow-lg">{meta.icon}</span>
        </div>
      </section>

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

function HeroContent({ children }: { children: React.ReactNode }) {
  return <div className="relative z-10 max-w-[72%]">{children}</div>;
}