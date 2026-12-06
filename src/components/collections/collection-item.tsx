"use client";

import { useState } from "react";
import { Check, Undo2, XCircle } from "lucide-react";
import { getTypeMeta } from "@/lib/collection-types";
import { getCollectionTypeLabel } from "@/lib/waste-type-labels";
import { wasteTypeAccentClass, wasteTypeRowAccentClass } from "@/lib/waste-type-styles";
import { formatExportDate } from "@/lib/format-locale";
import type { EnrichedCollection } from "@/lib/collections";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { CheckInDialog, type CheckInDialogMode } from "@/components/collections/check-in-dialog";
import { RefCard } from "@/components/ui/ref-card";
import { cn } from "@/lib/utils";

interface CollectionItemProps {
  event: EnrichedCollection;
  showDate?: boolean;
  variant?: "default" | "agenda";
}

export function CollectionPreviewRow({
  event,
  showPutOutDate,
  showAddress = true,
}: {
  event: EnrichedCollection;
  showPutOutDate?: boolean;
  showAddress?: boolean;
}) {
  const { t, locale } = useI18n();
  const meta = getTypeMeta(event.type);
  const typeLabel = getCollectionTypeLabel(event.type, t);

  return (
    <div className="ref-list-row">
      <div className={cn("waste-icon-badge", wasteTypeAccentClass(event.type))}>
        <span role="img" aria-hidden>
          {meta.icon}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-on-surface">{typeLabel}</p>
        {showAddress && (
          <p className="truncate text-sm text-on-surface-variant">{event.addressName}</p>
        )}
      </div>
      {showPutOutDate && (
        <span className="shrink-0 text-xs font-medium tabular-nums text-on-surface-variant">
          {formatExportDate(event.putOutDate, locale)}
        </span>
      )}
    </div>
  );
}

export function CollectionItem({ event, showDate = false, variant = "default" }: CollectionItemProps) {
  const {
    addresses,
    completedEventIds,
    missedEventIds,
    checkInForEvent,
    missedCollectionForEvent,
    undoCheckInForEvent,
    settings,
  } = useApp();
  const showAddress = addresses.length > 1;
  const { t, locale } = useI18n();
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<CheckInDialogMode>("completed");

  const isCompleted = completedEventIds.has(event.id);
  const isMissed = missedEventIds.has(event.id);
  const isResolved = isCompleted || isMissed;
  const detailed = settings.viewMode === "detailed";
  const meta = getTypeMeta(event.type);
  const typeLabel = getCollectionTypeLabel(event.type, t);
  const putOutLabel = formatExportDate(event.putOutDate, locale);
  const collectionLabel = formatExportDate(event.collectionDate, locale);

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

  if (variant === "agenda") {
    return (
      <>
        <button
          type="button"
          onClick={isResolved ? handleUndo : handleCheckIn}
          disabled={submitting}
          className={cn(
            "ref-list-row w-full cursor-pointer text-left transition-colors hover:bg-surface-container-low",
            wasteTypeRowAccentClass(event.type)
          )}
        >
          <span
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2",
              isCompleted
                ? "border-primary bg-primary text-on-primary"
                : isMissed
                  ? "border-error bg-error-container text-error"
                  : "border-outline-variant bg-surface"
            )}
            aria-hidden
          >
            {isCompleted && <Check className="h-3.5 w-3.5" />}
          </span>
          <div className={cn("waste-icon-badge h-10 w-10 text-lg", wasteTypeAccentClass(event.type))}>
            <span role="img" aria-hidden>
              {meta.icon}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className={cn("font-semibold text-on-surface", isResolved && "line-through opacity-70")}>
              {typeLabel}
            </p>
            {detailed ? (
              <>
                {showAddress && (
                  <p className="text-sm text-on-surface-variant">{event.addressName}</p>
                )}
                <p className="text-xs text-on-surface-variant">
                  {t.checkIn.putOutDate}: {putOutLabel}
                </p>
                <p className="text-xs text-on-surface-variant">
                  {t.checkIn.collectionDate}: {collectionLabel}
                </p>
              </>
            ) : (
              showAddress && (
                <p className="text-sm text-on-surface-variant">{event.addressName}</p>
              )
            )}
          </div>
        </button>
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

  return (
    <>
      <RefCard
        className={cn(
          "flex items-center justify-between gap-3 p-4",
          wasteTypeRowAccentClass(event.type)
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className={cn("waste-icon-badge", wasteTypeAccentClass(event.type))}>
            {isCompleted ? (
              <span className="material-symbols-outlined text-[22px] text-primary">check_circle</span>
            ) : isMissed ? (
              <span className="material-symbols-outlined text-[22px] text-error">cancel</span>
            ) : (
              <span role="img" aria-label={typeLabel}>
                {meta.icon}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                "truncate font-semibold text-on-surface",
                isResolved && "line-through text-on-surface-variant"
              )}
            >
              {typeLabel}
            </p>
            {(showAddress || (!detailed && showDate)) && (
              <p className="mt-0.5 truncate text-sm text-on-surface-variant">
                {showAddress ? event.addressName : null}
                {showAddress && !detailed && showDate ? ` · ${putOutLabel}` : null}
                {!showAddress && !detailed && showDate ? putOutLabel : null}
              </p>
            )}
            {detailed && (
              <>
                <p className="text-xs text-on-surface-variant">
                  {t.checkIn.putOutDate}: {putOutLabel}
                </p>
                <p className="text-xs text-on-surface-variant">
                  {t.checkIn.collectionDate}: {collectionLabel}
                </p>
              </>
            )}
          </div>
        </div>

        {isResolved ? (
          <button
            type="button"
            onClick={handleUndo}
            disabled={submitting}
            className="shrink-0 rounded-full p-2 text-on-surface-variant hover:bg-surface-container cursor-pointer"
            title={t.checkIn.undo}
            aria-label={t.checkIn.undo}
          >
            <Undo2 className="h-4 w-4" />
          </button>
        ) : (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={handleCheckIn}
              disabled={submitting}
              className="rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-on-primary cursor-pointer"
              aria-label={t.checkIn.action}
            >
              {t.checkIn.action}
            </button>
            <button
              type="button"
              onClick={handleMissed}
              disabled={submitting}
              className="rounded-full p-2 text-error hover:bg-error-container/30 cursor-pointer"
              aria-label={t.checkIn.missed}
            >
              <XCircle className="h-4 w-4" />
            </button>
          </div>
        )}
      </RefCard>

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

interface CollectionGroupProps {
  title: string;
  events: EnrichedCollection[];
  showDate?: boolean;
  emptyMessage?: string;
  tone?: "default" | "overdue";
}

export function CollectionGroup({
  title,
  events,
  showDate = false,
  emptyMessage,
  tone = "default",
}: CollectionGroupProps) {
  if (events.length === 0 && !emptyMessage) return null;

  return (
    <section
      className={
        tone === "overdue"
          ? "space-y-2 rounded-2xl border border-orange-200 bg-orange-50/80 p-3 dark:border-orange-900 dark:bg-orange-950/30"
          : "space-y-2"
      }
    >
      {title && (
        <h2
          className={
            tone === "overdue"
              ? "text-base font-bold text-orange-900 dark:text-orange-100"
              : "section-title text-base"
          }
        >
          {title}
        </h2>
      )}
      {events.length === 0 ? (
        <p className="text-sm text-on-surface-variant">{emptyMessage}</p>
      ) : (
        <div className="space-y-2">
          {events.map((event) => (
            <CollectionItem key={event.id} event={event} showDate={showDate} />
          ))}
        </div>
      )}
    </section>
  );
}