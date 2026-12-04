import { describe, expect, it } from "vitest";
import type { EnrichedCollection } from "@/lib/collections";
import { homeBannerMessageKey, resolveHomeBannerState } from "@/lib/home-banner";

function ev(type: EnrichedCollection["type"]): EnrichedCollection {
  return {
    id: type,
    addressId: "a",
    profileId: "p",
    type,
    typeLabel: type,
    originalTitle: type,
    collectionDate: "2026-12-07",
    putOutDate: "2026-12-06",
    addressName: "X",
  };
}

describe("resolveHomeBannerState", () => {
  it("returns empty when no events today", () => {
    expect(resolveHomeBannerState([]).scene).toBe("empty");
  });

  it("returns single type for one waste stream", () => {
    const state = resolveHomeBannerState([ev("biomuell")]);
    expect(state.scene).toBe("single");
    expect(homeBannerMessageKey(state)).toBe("bannerBio");
  });

  it("returns multi for several types", () => {
    const state = resolveHomeBannerState([ev("papier"), ev("biomuell")]);
    expect(state.scene).toBe("multi");
    expect(state.types).toEqual(["biomuell", "papier"]);
    expect(homeBannerMessageKey(state)).toBe("bannerMulti");
  });
});