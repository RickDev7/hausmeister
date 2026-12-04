"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { useBerlinTodayKey } from "@/hooks/use-berlin-today";
import { buildAddressMap } from "@/lib/address-map";
import { enrichCollections } from "@/lib/collections";
import { getTimeGreeting } from "@/lib/greeting";
import { getAllProfiles } from "@/lib/db";
import { HomeRefHeader } from "@/components/home/home-ref-header";
import { HomeDynamicBanner } from "@/components/home/home-dynamic-banner";
import { HomeTodayPutOutCard } from "@/components/home/home-today-put-out-card";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { RefCard } from "@/components/ui/ref-card";

export function CollectionDashboard() {
  const { addresses, collections, loading, settings } = useApp();
  const { t } = useI18n();
  const berlinToday = useBerlinTodayKey();
  const [profileFirstName, setProfileFirstName] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getAllProfiles().then((profiles) => {
      if (!active) return;
      const profile = profiles.find((p) => p.id === settings.activeProfileId);
      const name = profile?.name?.trim();
      if (name && name !== "Principal") setProfileFirstName(name);
      else setProfileFirstName(null);
    });
    return () => {
      active = false;
    };
  }, [settings.activeProfileId]);

  const enriched = useMemo(
    () => enrichCollections(collections, buildAddressMap(addresses)),
    [addresses, collections]
  );

  const todayPutOut = useMemo(
    () =>
      enriched
        .filter((e) => e.putOutDate === berlinToday)
        .sort((a, b) => a.addressName.localeCompare(b.addressName)),
    [enriched, berlinToday]
  );

  const greetingBase = getTimeGreeting({
    greetingMorning: t.home.greetingMorning,
    greetingAfternoon: t.home.greetingAfternoon,
    greetingEvening: t.home.greetingEvening,
  });

  const greetingLine = profileFirstName
    ? t.home.greetingWithName.replace("{greeting}", greetingBase).replace("{name}", profileFirstName)
    : `${greetingBase}! 👋`;

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <LoadingSpinner />
      </div>
    );
  }

  if (addresses.length === 0) {
    return <EmptyOnboarding />;
  }

  return (
    <div className="home-ref-screen space-y-5 pb-8">
      <HomeRefHeader
        greetingLine={greetingLine}
        notificationsEnabled={settings.notifications.enabled}
      />
      <HomeDynamicBanner todayEvents={todayPutOut} />
      {todayPutOut.length > 0 && (
        <div className="space-y-4">
          {todayPutOut.map((event, index) => (
            <HomeTodayPutOutCard key={event.id} event={event} showDayTitle={index === 0} />
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyOnboarding() {
  const { t } = useI18n();
  return (
    <RefCard className="mt-6 space-y-4 p-8 text-center">
      <span
        className="material-symbols-outlined text-[56px] text-primary"
        style={{ fontVariationSettings: "'FILL' 1" }}
        aria-hidden
      >
        recycling
      </span>
      <h2 className="font-headline-md text-xl font-bold">{t.home.welcome}</h2>
      <p className="text-sm text-on-surface-variant">{t.home.welcomeHint}</p>
      <Link href="/addresses" className="btn-primary mx-auto mt-2 inline-flex">
        <span className="material-symbols-outlined text-[20px]" aria-hidden>
          add
        </span>
        {t.addresses.import}
      </Link>
    </RefCard>
  );
}