import { describe, expect, it } from "vitest";
import { buildWeeklyReportPdfHtml } from "./weekly-report-pdf-html";
import { getGermanPdfReportLabels } from "./weekly-report-pdf-labels-de";
import type { WeeklyReport } from "./weekly-report";

function makeRow(
  id: string,
  putOut: string,
  address: string,
  wasteType: WeeklyReport["rows"][0]["wasteType"] = "biomuell"
): WeeklyReport["rows"][0] {
  return {
    eventId: id,
    date: putOut,
    putOutDate: putOut,
    collectionDate: putOut,
    addressName: address,
    typeLabel: "Biomüll",
    wasteType,
    status: "done",
    checkedAt: `${putOut}T10:00:00.000Z`,
  };
}

const weeklyLabels = getGermanPdfReportLabels("weekly");
const monthlyLabels = getGermanPdfReportLabels("monthly");

describe("buildWeeklyReportPdfHtml", () => {
  it("renders professional German copy for weekly report", () => {
    const report: WeeklyReport = {
      weekStart: "2026-07-06",
      weekEnd: "2026-07-12",
      scheduled: 1,
      checkIns: 1,
      missed: 0,
      pending: 0,
      complianceRate: 100,
      byAddress: [{ addressName: "Hauptstraße 1", scheduled: 1, checkIns: 1, missed: 0, pending: 0 }],
      rows: [makeRow("e1", "2026-07-06", "Hauptstraße 1")],
    };

    const html = buildWeeklyReportPdfHtml(report, weeklyLabels, "/branding/kile-logo.png");
    expect(html).toContain('lang="de"');
    expect(html).toContain("Abfallentsorgungsbericht");
    expect(html).toContain("repeat-header__title");
    expect(html).toContain("Wochenübersicht");
    expect(html).toContain("print-intro__title");
    expect(html).toContain("Bereitstellungsdatum");
    expect(html).toContain("Abholtermin");
    expect(html).toContain("Geplante Abholungen");
    expect(html).toContain("Erledigte Bereitstellungen");
    expect(html).toContain("Nicht bereitgestellt");
    expect(html).toContain("Ausstehend");
    expect(html).toContain("Erfüllungsquote");
    expect(html).toContain("Seite");
    expect(html).not.toContain("Erstellt am:");
    expect(html).not.toContain("Coleta");
    expect(html).not.toContain("Pendente");
    expect(html).not.toContain(">Check-ins<");
    expect(html).toContain('alt="KILE Gebäudereinigung"');
    expect(html).toContain("cell-address");
    expect(html).toContain("overflow-wrap: anywhere");
    expect(html).toContain("table-header-group");
    expect(html).toContain("@page");
  });

  it("uses Monatsübersicht for monthly period labels", () => {
    const report: WeeklyReport = {
      weekStart: "2026-07-01",
      weekEnd: "2026-07-31",
      scheduled: 0,
      checkIns: 0,
      missed: 0,
      pending: 0,
      complianceRate: 100,
      byAddress: [],
      rows: [],
    };
    const html = buildWeeklyReportPdfHtml(report, monthlyLabels, "");
    expect(html).toContain("Monatsübersicht");
    expect(html).toContain("Alle Abholungen des Monats");
  });

  it("wraps long addresses and supports multi-page table rows", () => {
    const rows = Array.from({ length: 45 }, (_, i) =>
      makeRow(
        `e${i}`,
        `2026-07-${String((i % 28) + 1).padStart(2, "0")}`,
        "Am very long street name and building complex number 12345, München-Grünwald, Bayern"
      )
    );
    const report: WeeklyReport = {
      weekStart: "2026-07-01",
      weekEnd: "2026-07-31",
      scheduled: rows.length,
      checkIns: rows.length,
      missed: 0,
      pending: 0,
      complianceRate: 100,
      byAddress: [
        {
          addressName: rows[0].addressName,
          scheduled: rows.length,
          checkIns: rows.length,
          missed: 0,
          pending: 0,
        },
      ],
      rows,
    };
    const html = buildWeeklyReportPdfHtml(report, monthlyLabels, "/logo.png");
    expect(html).toContain("Am very long street name");
    expect(html.match(/<tr>/g)?.length).toBeGreaterThan(45);
    expect(html).toContain("page-frame");
    expect(html).toContain("repeat-header");
    expect(html).toContain("repeat-footer");
    expect(html).toContain("signature-section");
    expect(html).toContain("Unterschrift");
    expect(html).not.toContain("position: fixed");
  });
});