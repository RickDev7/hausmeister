import type { EnrichedCollection } from "@/lib/collections";
import type { CollectionType } from "@/types";

const BANNER_TYPE_ORDER: CollectionType[] = [
  "biomuell",
  "papier",
  "gelbe_tonne",
  "restmuell",
  "glas",
  "sondermuell",
  "unknown",
];

export type HomeBannerScene = "empty" | "single" | "multi";

export interface HomeBannerState {
  scene: HomeBannerScene;
  /** Tipos únicos de hoje (putOutDate), ordenados. */
  types: CollectionType[];
  primaryType: CollectionType | null;
}

export function resolveHomeBannerState(todayEvents: EnrichedCollection[]): HomeBannerState {
  const unique = [...new Set(todayEvents.map((e) => e.type))];
  const types = unique.sort(
    (a, b) => BANNER_TYPE_ORDER.indexOf(a) - BANNER_TYPE_ORDER.indexOf(b)
  );

  if (types.length === 0) {
    return { scene: "empty", types: [], primaryType: null };
  }
  if (types.length === 1) {
    return { scene: "single", types, primaryType: types[0] };
  }
  return { scene: "multi", types, primaryType: null };
}

export type HomeBannerMessageKey =
  | "bannerEmpty"
  | "bannerBio"
  | "bannerPaper"
  | "bannerYellow"
  | "bannerRest"
  | "bannerGlass"
  | "bannerSpecial"
  | "bannerMulti";

export function homeBannerMessageKey(state: HomeBannerState): HomeBannerMessageKey {
  if (state.scene === "empty") return "bannerEmpty";
  if (state.scene === "multi") return "bannerMulti";
  switch (state.primaryType) {
    case "biomuell":
      return "bannerBio";
    case "papier":
      return "bannerPaper";
    case "gelbe_tonne":
      return "bannerYellow";
    case "restmuell":
      return "bannerRest";
    case "glas":
      return "bannerGlass";
    case "sondermuell":
      return "bannerSpecial";
    default:
      return "bannerMulti";
  }
}

export function homeBannerCssModifier(type: CollectionType): string {
  switch (type) {
    case "biomuell":
      return "bio";
    case "papier":
      return "paper";
    case "gelbe_tonne":
      return "yellow";
    case "restmuell":
      return "rest";
    case "glas":
      return "glass";
    case "sondermuell":
      return "special";
    default:
      return "rest";
  }
}