"use client";

import { useI18n } from "@/hooks/use-i18n";

export function HomeTodayEmpty() {
  const { t } = useI18n();

  return (
    <section className="home-today-empty" aria-live="polite">
      <span
        className="material-symbols-outlined home-today-empty__icon"
        style={{ fontVariationSettings: "'FILL' 1" }}
        aria-hidden
      >
        eco
      </span>
      <p className="text-center text-base font-semibold text-on-surface">
        {t.home.dayNotice.noTodayTitle}
      </p>
    </section>
  );
}