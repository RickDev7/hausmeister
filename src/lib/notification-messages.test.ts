import { describe, expect, it } from "vitest";
import { getNotificationAlertCopy } from "./notification-messages";

describe("getNotificationAlertCopy", () => {
  const event = {
    type: "biomuell" as const,
    typeLabel: "Orgânico",
    collectionDate: "2026-12-07",
  };

  it("uses German strings when locale is de", () => {
    const copy = getNotificationAlertCopy("de", "day_of", event, "Casa");
    expect(copy.title).toContain("Heute:");
    expect(copy.body).toContain("offizielle Abholung 2026-12-07");
  });

  it("uses Portuguese strings when locale is pt-BR", () => {
    const copy = getNotificationAlertCopy("pt-BR", "day_before", event, "Casa");
    expect(copy.title).toContain("Amanhã:");
    expect(copy.body).toContain("coleta oficial 2026-12-07");
  });
});