import { describe, expect, it } from "vitest";
import type { EnrichedCollection } from "@/lib/collections";
import { computeDayNotice } from "@/lib/day-notice";

function event(id: string, putOut: string): EnrichedCollection {
  return {
    id,
    addressId: "a1",
    profileId: "p1",
    type: "restmuell",
    typeLabel: "Rest",
    originalTitle: "Rest",
    collectionDate: putOut,
    putOutDate: putOut,
    addressName: "Rua 1",
  };
}

describe("computeDayNotice", () => {
  const today = "2026-12-04";

  it("detects today action when putOutDate is today and unchecked", () => {
    const state = computeDayNotice([event("e1", today)], new Set(), today);
    expect(state.mode).toBe("today-action");
    expect(state.todayPending).toHaveLength(1);
  });

  it("detects all done when today events are checked", () => {
    const state = computeDayNotice([event("e1", today)], new Set(["e1"]), today);
    expect(state.mode).toBe("today-all-done");
  });

  it("detects no today with next put-out", () => {
    const state = computeDayNotice([event("e1", "2026-12-10")], new Set(), today);
    expect(state.mode).toBe("no-today");
    expect(state.nextPutOutDate).toBe("2026-12-10");
  });

  it("detects overdue separately from future", () => {
    const state = computeDayNotice(
      [event("e-old", "2026-12-01"), event("e-future", "2026-12-10")],
      new Set(),
      today
    );
    expect(state.mode).toBe("overdue");
    expect(state.overdueEvents).toHaveLength(1);
    expect(state.nextPutOutDate).toBe("2026-12-10");
  });
});