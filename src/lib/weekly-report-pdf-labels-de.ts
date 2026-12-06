import type { WeeklyReportLabels } from "@/lib/weekly-report-export";

export type PdfReportPeriod = "weekly" | "monthly";

/** Textos fixos do PDF — sempre alemão, independente do idioma do PWA. */
export function getGermanPdfReportLabels(period: PdfReportPeriod): WeeklyReportLabels {
  const isWeek = period === "weekly";
  return {
    locale: "de",
    appName: "MüllPlan",
    documentTitle: "Abfallentsorgungsbericht",
    title: isWeek ? "Wochenübersicht" : "Monatsübersicht",
    scheduled: "Geplante Abholungen",
    checkIns: "Erledigte Bereitstellungen",
    missed: "Nicht bereitgestellt",
    pending: "Ausstehend",
    compliance: "Erfüllungsquote",
    byAddress: "Zusammenfassung nach Adresse",
    address: "Adresse",
    date: "Datum",
    type: "Abfallart",
    status: "Status",
    statusDone: "Erledigt",
    statusMissed: "Nicht bereitgestellt",
    statusPending: "Ausstehend",
    checkedAt: "Erfasst am",
    note: "Notiz",
    pendingSection: "Ausstehende Termine",
    missedSection: "Nicht bereitgestellt",
    checkInsSection: "Erledigte Bereitstellungen",
    period: "Zeitraum",
    value: "Wert",
    allEvents: isWeek ? "Alle Abholungen der Woche" : "Alle Abholungen des Monats",
    printHint:
      "Zum Speichern: Drucken oder Browser-Menü → Drucken → Als PDF speichern. Das Dokument ist vollständig auf Deutsch.",
    printButton: "Drucken / PDF speichern",
    fileName: isWeek ? "wochenbericht" : "monatsbericht",
    addressSummary:
      "{name}: {checkIns}/{scheduled} erledigt ({missed} nicht bereitgestellt, {pending} ausstehend)",
    pendingLine: "• {date} — {address} ({type})",
    missedLine: "• {date} — {address} ({type}): {note}",
    putOutDate: "Bereitstellungsdatum",
    collectionDate: "Abholtermin",
    generatedAt: "Erstellt am",
    page: "Seite",
    reportVersion: "Abfallentsorgungsbericht",
    scheduledTotal: "Gesamtanzahl der Abholungen",
    signaturePlaceDate: "Ort, Datum",
    signature: "Unterschrift",
  };
}