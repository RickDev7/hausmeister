import { describe, expect, it } from "vitest";
import type { EnrichedCollection } from "@/lib/collections";
import {
  filterEventsForPlacementAgenda,
  groupAgendaByPutOutDate,
} from "@/lib/placement-agenda";

function ev(id: string, putOut: string): EnrichedCollection {
  return {
    id,
    addressId: "a",
    profileId: "p",
    type: "restmuell",
    typeLabel: "Rest",
    originalTitle: "Rest",
    collectionDate: putOut,
    putOutDate: putOut,
    addressName: "Addr",
  };
}

describe("placement agenda", () => {
  const today = "2026-12-06";

  it("omits empty days and groups chronologically", () => {
    const entries = groupAgendaByPutOutDate([
      ev("2", "2026-12-07"),
      ev("1", "2026-12-06"),
    ]);
    expect(entries.map((e) => e.dateKey)).toEqual(["2026-12-06", "2026-12-07"]);
    expect(entries[0].events).toHaveLength(1);
  });

  it("excludes past dates and already checked put-outs", () => {
    const list = filterEventsForPlacementAgenda(
      [
        ev("old", "2026-12-01"),
        ev("today-done", today),
        ev("today-open", today),
        ev("future", "2026-12-10"),
      ],
      today,
      new Set(["today-done"])
    );
    expect(list.map((e) => e.id)).toEqual(["today-open", "future"]);
  });
});