"use client";

import { useState } from "react";
import { Check, Undo2, XCircle } from "lucide-react";
import type { EnrichedCollection } from "@/lib/collections";
import { getTypeMeta } from "@/lib/collection-types";
import { formatExportDate } from "@/lib/format-locale";
import { getCollectionTypeLabel } from "@/lib/waste-type-labels";
import { wasteTypeAccentClass } from "@/lib/waste-type-styles";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { CheckInDialog, type CheckInDialogMode } from "@/components/collections/check-in-dialog";
import { cn } from "@/lib/utils";

interface AgendaPlacementCardProps {
  event: EnrichedCollection;
}

export function AgendaPlacementCard({ event }: AgendaPlacementCardProps) {
  const {
    completedEventIds,
    missedEventIds,
    checkInForEvent,
    missedCollectionForEvent,
    undoCheckInForEvent,
    settings,
  } = useApp();
  const { t, locale } = useI18n();
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<CheckInDialogMode>("completed");

  const isCompleted = completedEventIds.has(event.id);
  const isMissed = missedEventIds.has(event.id);
  const isResolved = isCompleted || isMissed;
  const meta = getTypeMeta(event.type);
  const typeLabel = getCollectionTypeLabel(event.type, t);

  const statusLabel = isCompleted
    ? t.home.statusDone
    : isMissed
      ? t.home.statusMissed
      : t.home.statusPending;

  const openDialog = (mode: CheckInDialogMode) => {
    setDialogMode(mode);
    setDialogOpen(true);
  };

  const handleCheckIn = async () => {
    if (isResolved || submitting) return;
    if (settings.viewMode === "detailed") {
      openDialog("completed");
      return;
    }
    setSubmitting(true);
    try {
      await checkInForEvent(event);
    } finally {
      setSubmitting(false);
    }
  };

  const handleMissed = () => {
    if (isResolved || submitting) return;
    openDialog("missed");
  };

  const handleConfirmDialog = async (note?: string, photoDataUrl?: string) => {
    if (dialogMode === "missed") {
      if (!note?.trim()) return;
      await missedCollectionForEvent(event, note.trim());
      return;
    }
    await checkInForEvent(event, { note, photoDataUrl });
  };

  const handleUndo = async () => {
    if (!isResolved || submitting) return;
    setSubmitting(true);
    try {
      await undoCheckInForEvent(event.id);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <article className="flex gap-3 p-4">
        <div className={cn("waste-icon-badge h-11 w-11 shrink-0 text-lg", wasteTypeAccentClass(event.type))}>
          <span role="img" aria-hidden>
            {meta.icon}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className={cn("font-bold text-on-surface", isResolved && "line-through opacity-75")}>
            {typeLabel}
          </p>
          <p className="mt-0.5 text-sm text-on-surface-variant">{event.addressName}</p>
          <p className="mt-1 text-xs text-on-surface-variant">
            {t.checkIn.collectionDate}: {formatExportDate(event.collectionDate, locale)}
          </p>
          <p className="mt-0.5 text-xs font-medium text-on-surface">
            {t.home.statusLabel}:{" "}
            <span
              className={cn(
                isCompleted && "text-primary",
                isMissed && "text-error",
                !isResolved && "text-orange-700 dark:text-orange-300"
              )}
            >
              {statusLabel}
            </span>
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end justify-center gap-1">
          {isResolved ? (
            <button
              type="button"
              onClick={handleUndo}
              disabled={submitting}
              className="rounded-full p-2 text-on-surface-variant hover:bg-surface-container-high"
              aria-label={t.checkIn.undo}
            >
              <Undo2 className="h-4 w-4" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCheckIn}
                disabled={submitting}
                className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-on-primary"
              >
                <Check className="h-3.5 w-3.5" />
                {t.checkIn.action}
              </button>
              <button
                type="button"
                onClick={handleMissed}
                disabled={submitting}
                className="rounded-full p-2 text-error hover:bg-error-container/30"
                aria-label={t.checkIn.missed}
              >
                <XCircle className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </article>

      <CheckInDialog
        event={event}
        mode={dialogMode}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onConfirm={handleConfirmDialog}
      />
    </>
  );
}