"use client";

import { useMemo } from "react";
import type { EnrichedCollection } from "@/lib/collections";
import {
  homeBannerCssModifier,
  homeBannerMessageKey,
  resolveHomeBannerState,
} from "@/lib/home-banner";
import type { CollectionType } from "@/types";
import { useI18n } from "@/hooks/use-i18n";

interface HomeDynamicBannerProps {
  todayEvents: EnrichedCollection[];
}

export function HomeDynamicBanner({ todayEvents }: HomeDynamicBannerProps) {
  const { t } = useI18n();

  const state = useMemo(() => resolveHomeBannerState(todayEvents), [todayEvents]);
  const messageKey = homeBannerMessageKey(state);
  const bannerText = t.home[messageKey];

  const sceneClass =
    state.scene === "empty"
      ? "home-dynamic-banner--empty"
      : state.scene === "multi"
        ? "home-dynamic-banner--multi"
        : `home-dynamic-banner--${homeBannerCssModifier(state.primaryType!)}`;

  return (
    <section
      className={`home-dynamic-banner ${sceneClass}`}
      aria-label={bannerText}
      role="status"
    >
      <div className="home-dynamic-banner__backdrop" aria-hidden />
      <div className="home-dynamic-banner__decor" aria-hidden>
        {state.scene === "empty" ? <EmptyDecor /> : <TypeDecor types={state.types} />}
      </div>
      <h2 className="home-dynamic-banner__text">{bannerText}</h2>
    </section>
  );
}

function TypeDecor({ types }: { types: CollectionType[] }) {
  return (
    <div className="home-dynamic-banner__bins">
      {types.map((type) => (
        <BannerBin key={type} type={type} compact={types.length > 2} />
      ))}
    </div>
  );
}

function EmptyDecor() {
  return (
    <div className="home-dynamic-banner__empty-art">
      <span className="home-dynamic-banner__leaf home-dynamic-banner__leaf--1" aria-hidden>
        🍃
      </span>
      <span className="home-dynamic-banner__leaf home-dynamic-banner__leaf--2" aria-hidden>
        🌿
      </span>
      <span
        className="material-symbols-outlined home-dynamic-banner__eco"
        style={{ fontVariationSettings: "'FILL' 1" }}
        aria-hidden
      >
        eco
      </span>
    </div>
  );
}

function binGlyph(type: CollectionType): string {
  switch (type) {
    case "biomuell":
      return "🌿";
    case "papier":
      return "📄";
    case "gelbe_tonne":
      return "📦";
    case "restmuell":
      return "🗑️";
    case "glas":
      return "🫙";
    case "sondermuell":
      return "⚠️";
    default:
      return "♻️";
  }
}

function BannerBin({ type, compact }: { type: CollectionType; compact?: boolean }) {
  const modifier = homeBannerCssModifier(type);
  return (
    <div className={`banner-bin banner-bin--${modifier}${compact ? " banner-bin--compact" : ""}`}>
      <div className="banner-bin__wheel" aria-hidden />
      <div className="banner-bin__body">
        <span className="banner-bin__glyph" aria-hidden>
          {binGlyph(type)}
        </span>
      </div>
      <div className="banner-bin__lid" aria-hidden />
    </div>
  );
}