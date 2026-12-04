import { addDaysToDateKey, getBerlinTodayKey } from "@/lib/berlin-date";
import type { CollectionEvent, CollectionType } from "@/types";

export interface CollectionFilters {
  addressId?: string;
  type?: CollectionType;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export interface GroupedCollections {
  overdue: EnrichedCollection[];
  today: EnrichedCollection[];
  tomorrow: EnrichedCollection[];
  upcoming: EnrichedCollection[];
}

export interface EnrichedCollection extends CollectionEvent {
  addressName: string;
}

export function filterCollections(
  events: EnrichedCollection[],
  filters: CollectionFilters
): EnrichedCollection[] {
  return events.filter((event) => {
    if (filters.addressId && event.addressId !== filters.addressId) return false;
    if (filters.type && event.type !== filters.type) return false;
    if (filters.dateFrom && event.putOutDate < filters.dateFrom) return false;
    if (filters.dateTo && event.putOutDate > filters.dateTo) return false;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!event.addressName.toLowerCase().includes(q)) return false;
    }
    return true;
  });
}

export function enrichCollections(
  events: CollectionEvent[],
  addressMap: Map<string, string>
): EnrichedCollection[] {
  return events.map((event) => ({
    ...event,
    addressName: addressMap.get(event.addressId) ?? "Desconhecido",
  }));
}

function sortByPutOut(a: EnrichedCollection, b: EnrichedCollection): number {
  return (
    a.putOutDate.localeCompare(b.putOutDate) ||
    a.addressName.localeCompare(b.addressName)
  );
}

/** Agrupa pela data de colocar na rua (putOutDate), fuso Europe/Berlin. */
export function groupCollections(
  events: EnrichedCollection[],
  todayKey: string = getBerlinTodayKey()
): GroupedCollections {
  const tomorrowStr = addDaysToDateKey(todayKey, 1);
  const sorted = [...events].sort(sortByPutOut);

  const overdue = sorted.filter((e) => e.putOutDate < todayKey);
  const future = sorted.filter((e) => e.putOutDate >= todayKey);

  return {
    overdue,
    today: future.filter((e) => e.putOutDate === todayKey),
    tomorrow: future.filter((e) => e.putOutDate === tomorrowStr),
    upcoming: future.filter((e) => e.putOutDate > tomorrowStr),
  };
}

export function hasActiveCollectionFilters(filters: CollectionFilters): boolean {
  return Boolean(
    filters.addressId || filters.type || filters.dateFrom || filters.dateTo
  );
}

export function groupByDate(
  events: EnrichedCollection[]
): Map<string, EnrichedCollection[]> {
  const map = new Map<string, EnrichedCollection[]>();
  for (const event of events) {
    const existing = map.get(event.putOutDate) ?? [];
    existing.push(event);
    map.set(event.putOutDate, existing);
  }
  return map;
}
