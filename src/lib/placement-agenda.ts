import { groupByDate, type EnrichedCollection } from "@/lib/collections";

/** Início: só hoje e futuro, sem pendências passadas (passado fica no calendário). */
export function filterEventsForPlacementAgenda(
  events: EnrichedCollection[],
  todayKey: string,
  checkedEventIds: Set<string>
): EnrichedCollection[] {
  return events.filter(
    (e) => e.putOutDate >= todayKey && !checkedEventIds.has(e.id)
  );
}

export function sortAgendaEvents(events: EnrichedCollection[]): EnrichedCollection[] {
  return [...events].sort(
    (a, b) =>
      a.putOutDate.localeCompare(b.putOutDate) ||
      a.addressName.localeCompare(b.addressName) ||
      a.id.localeCompare(b.id)
  );
}

/** Apenas datas com pelo menos um compromisso — sem seções vazias. */
export function groupAgendaByPutOutDate(
  events: EnrichedCollection[]
): { dateKey: string; events: EnrichedCollection[] }[] {
  const sorted = sortAgendaEvents(events);
  const map = groupByDate(sorted);
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, dayEvents]) => ({ dateKey, events: dayEvents }));
}