"use client";

import { useMemo, useState } from "react";
import { Undo2 } from "lucide-react";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import {
  filterCheckIns,
  groupCheckInsByDate,
  type CheckInFilters,
} from "@/lib/check-ins";
import { formatCheckInDate, formatCheckInTime } from "@/lib/format-locale";
import { getWasteTypeLabel } from "@/lib/waste-type-labels";
import type { CheckIn } from "@/types";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { RefCard, SectionTitle } from "@/components/ui/ref-card";
import { cn } from "@/lib/utils";

export function CheckInHistory() {
  const { checkIns, loading } = useApp();
  const { locale, t } = useI18n();
  const [filters, setFilters] = useState<CheckInFilters>({});

  const filtered = useMemo(() => filterCheckIns(checkIns, filters), [checkIns, filters]);
  const grouped = useMemo(() => groupCheckInsByDate(filtered), [filtered]);

  const wasteTypesPills: Array<{ key: CheckInFilters["wasteType"]; label: string }> = [
    { key: undefined, label: t.filters.allTypes },
    { key: "Papier", label: getWasteTypeLabel("Papier", t) },
    { key: "Gelbe Tonne", label: getWasteTypeLabel("Gelbe Tonne", t) },
    { key: "Biomüll", label: getWasteTypeLabel("Biomüll", t) },
    { key: "Restmüll", label: getWasteTypeLabel("Restmüll", t) },
  ];

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (checkIns.length === 0) {
    return (
      <RefCard className="flex flex-col items-center p-8 text-center">
        <span className="material-symbols-outlined text-5xl text-primary" aria-hidden>
          history
        </span>
        <h3 className="mt-3 font-bold text-on-surface">{t.history.empty}</h3>
        <p className="mt-1 text-sm text-on-surface-variant">{t.history.emptyHint}</p>
      </RefCard>
    );
  }

  return (
    <div className="space-y-4">
      <SectionTitle>{t.history.title}</SectionTitle>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {wasteTypesPills.map(({ key, label }) => {
          const active = filters.wasteType === key;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setFilters({ ...filters, wasteType: key })}
              className={cn(
                "whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer",
                active
                  ? "bg-primary text-on-primary"
                  : "border border-outline-variant bg-surface text-on-surface-variant"
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-on-surface-variant">{t.history.noFilterResults}</p>
      ) : (
        <div className="space-y-5">
          {Array.from(grouped.entries()).map(([dateKey, items]) => (
            <div key={dateKey} className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">
                {formatCheckInDate(items[0].checkedAt, locale)}
              </p>
              <RefCard className="overflow-hidden p-0">
                {items.map((checkIn) => (
                  <CheckInHistoryRow key={checkIn.id} checkIn={checkIn} />
                ))}
              </RefCard>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CheckInHistoryRow({ checkIn }: { checkIn: CheckIn }) {
  const { undoCheckInForEvent } = useApp();
  const { t } = useI18n();
  const [submitting, setSubmitting] = useState(false);
  const isMissed = checkIn.status === "missed";
  const wasteLabel = getWasteTypeLabel(checkIn.wasteType, t);

  const handleUndo = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await undoCheckInForEvent(checkIn.collectionEventId);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ref-list-row">
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
          isMissed ? "bg-error-container/40 text-error" : "bg-primary-container text-primary"
        )}
      >
        <span className="material-symbols-outlined text-[24px]" aria-hidden>
          {isMissed ? "cancel" : "check_circle"}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-on-surface">{wasteLabel}</p>
        <p className="truncate text-sm text-on-surface-variant">
          {formatCheckInTime(checkIn.checkedAt)} · {checkIn.addressName}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className={cn("text-xs font-bold", isMissed ? "text-error" : "text-primary")}>
          {isMissed ? t.checkIn.missedDone : t.checkIn.done}
        </span>
        <button
          type="button"
          onClick={handleUndo}
          disabled={submitting}
          className="rounded-full p-1.5 text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
          title={t.checkIn.undo}
          aria-label={t.checkIn.undo}
        >
          <Undo2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}