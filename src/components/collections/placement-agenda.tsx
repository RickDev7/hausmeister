"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { useBerlinTodayKey } from "@/hooks/use-berlin-today";
import {
  filterCollections,
  hasActiveCollectionFilters,
  type CollectionFilters,
  type EnrichedCollection,
} from "@/lib/collections";
import {
  filterEventsForPlacementAgenda,
  groupAgendaByPutOutDate,
} from "@/lib/placement-agenda";
import { formatAgendaCurrentDate, formatAgendaDayHeader } from "@/lib/format-locale";
import {
  AgendaSearchBar,
  CollectionFiltersSheet,
} from "@/components/collections/collection-filters-sheet";
import { AgendaPlacementCard } from "@/components/collections/agenda-placement-card";
import { RefCard } from "@/components/ui/ref-card";
import type { Address } from "@/types";

interface PlacementAgendaProps {
  events: EnrichedCollection[];
  addresses: Address[];
}

export function PlacementAgenda({ events, addresses }: PlacementAgendaProps) {
  const { checkedEventIds } = useApp();
  const { t, locale } = useI18n();
  const berlinToday = useBerlinTodayKey();
  const [filters, setFilters] = useState<CollectionFilters>({});
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(
    () => filterCollections(events, filters),
    [events, filters]
  );

  const agendaEvents = useMemo(
    () => filterEventsForPlacementAgenda(filtered, berlinToday, checkedEventIds),
    [filtered, berlinToday, checkedEventIds]
  );

  const days = useMemo(() => groupAgendaByPutOutDate(agendaEvents), [agendaEvents]);

  const hasToday = useMemo(
    () => days.some((d) => d.dateKey === berlinToday),
    [days, berlinToday]
  );

  const filterActive = hasActiveCollectionFilters(filters);
  const currentDateLabel = formatAgendaCurrentDate(locale, berlinToday);

  const placementCountLabel = (count: number) =>
    count === 1 ? t.home.placementCountOne : t.home.placementCount.replace("{count}", String(count));

  return (
    <section className="mt-4 space-y-4" aria-labelledby="agenda-heading">
      <header className="space-y-1">
        <h2 id="agenda-heading" className="font-headline-md text-2xl font-extrabold tracking-tight text-on-surface">
          {t.home.agendaTitle}
        </h2>
        <p className="text-sm capitalize text-on-surface-variant">{currentDateLabel}</p>
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          {t.home.agendaPlacementTitle}
        </p>
      </header>

      <AgendaSearchBar
        filters={filters}
        onChange={setFilters}
        onOpenFilters={() => setFiltersOpen(true)}
        filterActive={filterActive}
      />

      {hasToday && days.length > 0 && (
        <p
          className="rounded-xl border border-primary/25 bg-primary/10 px-3 py-2 text-center text-sm font-semibold text-primary"
          role="status"
        >
          {t.home.todayPutOutBanner}
        </p>
      )}

      {days.length === 0 ? (
        <p className="py-10 text-center text-sm text-on-surface-variant">
          {filtered.length === 0 && events.length > 0
            ? t.home.noFilterResults
            : t.home.dayNotice.noTodayTitle}
        </p>
      ) : (
        <div className="space-y-6">
          {days.map(({ dateKey, events: dayEvents }) => (
              <div key={dateKey} className="space-y-2">
                <header className="space-y-0.5">
                  <h3 className="text-sm font-extrabold tracking-wide text-on-surface">
                    {formatAgendaDayHeader(dateKey, locale, {
                      today: t.home.today,
                      tomorrow: t.home.tomorrow,
                    })}
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    {placementCountLabel(dayEvents.length)}
                  </p>
                </header>
                <RefCard className="divide-y divide-outline-variant/40 overflow-hidden p-0">
                  {dayEvents.map((event) => (
                    <AgendaPlacementCard key={event.id} event={event} />
                  ))}
                </RefCard>
              </div>
          ))}
        </div>
      )}

      <CollectionFiltersSheet
        filters={filters}
        addresses={addresses}
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        onChange={setFilters}
      />
    </section>
  );
}