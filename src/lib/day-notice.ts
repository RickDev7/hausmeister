import type { EnrichedCollection } from "@/lib/collections";

export type DayNoticeMode = "today-action" | "today-all-done" | "no-today" | "overdue";

export interface DayNoticeState {
  mode: DayNoticeMode;
  todayEvents: EnrichedCollection[];
  todayPending: EnrichedCollection[];
  overdueEvents: EnrichedCollection[];
  nextPutOutDate: string | null;
  nextPutOutEvents: EnrichedCollection[];
}

function sortPutOut(a: EnrichedCollection, b: EnrichedCollection): number {
  return (
    a.putOutDate.localeCompare(b.putOutDate) ||
    a.addressName.localeCompare(b.addressName) ||
    a.id.localeCompare(b.id)
  );
}

/**
 * Aviso do dia com base em Bereitstellungsdatum (putOutDate).
 * `checkedEventIds`: qualquer check-in (incl. «não saiu») conta como tratado.
 */
export function computeDayNotice(
  events: EnrichedCollection[],
  checkedEventIds: Set<string>,
  todayKey: string
): DayNoticeState {
  const sorted = [...events].sort(sortPutOut);

  const todayEvents = sorted.filter((e) => e.putOutDate === todayKey);
  const todayPending = todayEvents.filter((e) => !checkedEventIds.has(e.id));
  const overdueEvents = sorted.filter(
    (e) => e.putOutDate < todayKey && !checkedEventIds.has(e.id)
  );

  const nextCandidates = sorted.filter(
    (e) => e.putOutDate > todayKey && !checkedEventIds.has(e.id)
  );
  const nextPutOutDate = nextCandidates[0]?.putOutDate ?? null;
  const nextPutOutEvents = nextPutOutDate
    ? nextCandidates.filter((e) => e.putOutDate === nextPutOutDate)
    : [];

  let mode: DayNoticeMode;
  if (todayPending.length > 0) {
    mode = "today-action";
  } else if (todayEvents.length > 0) {
    mode = "today-all-done";
  } else if (overdueEvents.length > 0) {
    mode = "overdue";
  } else {
    mode = "no-today";
  }

  return {
    mode,
    todayEvents,
    todayPending,
    overdueEvents,
    nextPutOutDate,
    nextPutOutEvents,
  };
}