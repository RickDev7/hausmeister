"use client";

import { useMemo, useState } from "react";
import { addMonths, format, subMonths } from "date-fns";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { buildAddressMap } from "@/lib/address-map";
import { enrichCollections, type EnrichedCollection } from "@/lib/collections";
import { getCalendarDays, getEventsForMonth } from "@/lib/stats";
import { formatLongDate, formatMonthYear, getWeekdayLabels } from "@/lib/format-locale";
import { wasteTypeDotClass } from "@/lib/waste-type-styles";
import { CollectionItem } from "@/components/collections/collection-item";
import { RefCard, SectionTitle } from "@/components/ui/ref-card";
import { cn } from "@/lib/utils";

export function CalendarView() {
  const { addresses, collections, loading } = useApp();
  const { t, locale } = useI18n();
  const [month, setMonth] = useState(() => new Date());
  const [filterAddressId, setFilterAddressId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(() => format(new Date(), "yyyy-MM-dd"));

  const enriched = useMemo(
    () => enrichCollections(collections, buildAddressMap(addresses)),
    [addresses, collections]
  );

  const filteredEnriched = useMemo(() => {
    if (!filterAddressId) return enriched;
    return enriched.filter((e) => e.addressId === filterAddressId);
  }, [enriched, filterAddressId]);

  const eventsByDate = useMemo(
    () => getEventsForMonth(filteredEnriched, month),
    [filteredEnriched, month]
  );

  const totalMonthEvents = useMemo(() => {
    let count = 0;
    eventsByDate.forEach((list) => {
      count += list.length;
    });
    return count;
  }, [eventsByDate]);

  const days = useMemo(() => getCalendarDays(month), [month]);
  const firstWeekday = days[0]?.getDay() ?? 0;
  const padding = firstWeekday === 0 ? 6 : firstWeekday - 1;
  const weekdayLabels = useMemo(() => getWeekdayLabels(locale), [locale]);
  const monthLabel = formatMonthYear(month, locale);

  const selectedDayEvents = useMemo(() => {
    if (!selectedDate) return [];
    return (eventsByDate.get(selectedDate) ?? []) as EnrichedCollection[];
  }, [eventsByDate, selectedDate]);

  const selectedDayLabel = selectedDate ? formatLongDate(selectedDate, locale) : "";

  if (loading) return null;

  return (
    <div className="mt-4 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-headline-lg text-xl font-extrabold capitalize text-on-surface">{monthLabel}</h2>
          <p className="mt-0.5 text-sm text-on-surface-variant">
            {t.calendar.monthEvents.replace("{count}", String(totalMonthEvents))}
          </p>
        </div>
        <RefCard className="flex overflow-hidden p-0">
          <button
            type="button"
            onClick={() => setMonth((m) => subMonths(m, 1))}
            className="px-3 py-2 text-on-surface hover:bg-surface-container-low cursor-pointer"
            aria-label={t.calendar.prevMonth}
          >
            <span className="material-symbols-outlined" aria-hidden>
              chevron_left
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMonth((m) => addMonths(m, 1))}
            className="border-l border-outline-variant px-3 py-2 text-on-surface hover:bg-surface-container-low cursor-pointer"
            aria-label={t.calendar.nextMonth}
          >
            <span className="material-symbols-outlined" aria-hidden>
              chevron_right
            </span>
          </button>
        </RefCard>
      </div>

      {addresses.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          <FilterChip active={filterAddressId === null} onClick={() => setFilterAddressId(null)} label={t.filters.allAddresses} />
          {addresses.map((address) => (
            <FilterChip
              key={address.id}
              active={filterAddressId === address.id}
              onClick={() => setFilterAddressId(filterAddressId === address.id ? null : address.id)}
              label={address.name}
            />
          ))}
        </div>
      )}

      <RefCard className="overflow-hidden p-0">
        <div className="calendar-grid border-b border-outline-variant bg-surface-container-low/80">
          {weekdayLabels.map((d) => (
            <div key={d} className="py-2.5 text-center text-[11px] font-bold uppercase text-on-surface-variant">
              {d.slice(0, 2)}
            </div>
          ))}
        </div>
        <div className="calendar-grid">
          {Array.from({ length: padding }).map((_, i) => (
            <div key={`pad-${i}`} className="aspect-square border-b border-r border-outline-variant/50 bg-surface-container-low/40" />
          ))}
          {days.map((day) => {
            const dateKey = format(day, "yyyy-MM-dd");
            const dayEvents = (eventsByDate.get(dateKey) ?? []) as EnrichedCollection[];
            const isSelected = selectedDate === dateKey;
            const isToday = dateKey === format(new Date(), "yyyy-MM-dd");
            const hasEvents = dayEvents.length > 0;

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => setSelectedDate(dateKey)}
                className={cn(
                  "relative flex aspect-square flex-col items-center justify-center border-b border-r border-outline-variant/50 text-sm transition-colors cursor-pointer",
                  isSelected && "bg-primary-container/80 font-bold text-primary",
                  !isSelected && isToday && "bg-primary-container/30",
                  !isSelected && !isToday && "hover:bg-surface-container-low"
                )}
              >
                <span className={cn(!hasEvents && !isSelected && "text-on-surface-variant")}>
                  {format(day, "d")}
                </span>
                {hasEvents && (
                  <div className="absolute bottom-1.5 flex gap-0.5">
                    {dayEvents.slice(0, 3).map((event) => (
                      <span
                        key={event.id}
                        className={cn("status-dot", wasteTypeDotClass(event.type))}
                      />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </RefCard>

      {selectedDate && (
        <section className="space-y-3">
          <SectionTitle>{selectedDayLabel}</SectionTitle>
          {selectedDayEvents.length === 0 ? (
            <RefCard className="p-6 text-center text-sm text-on-surface-variant">
              {t.calendar.noDayEvents}
            </RefCard>
          ) : (
            <RefCard className="overflow-hidden p-0">
              {selectedDayEvents.map((event) => (
                <CollectionItem key={event.id} event={event} variant="agenda" />
              ))}
            </RefCard>
          )}
        </section>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
        active ? "bg-primary text-on-primary" : "border border-outline-variant bg-surface text-on-surface-variant"
      )}
    >
      {label}
    </button>
  );
}