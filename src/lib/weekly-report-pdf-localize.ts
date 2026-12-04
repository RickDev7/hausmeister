import { de } from "@/i18n/messages/de";
import { getCollectionTypeLabel } from "@/lib/waste-type-labels";
import type { WeeklyReport } from "@/lib/weekly-report";
import type { CollectionType } from "@/types";

const UNKNOWN_ADDRESS_DE = "Unbekannt";

/** Tipos e textos do relatório em alemão para exportação PDF. */
export function localizeReportForGermanPdf(
  report: WeeklyReport,
  typeByEventId: Map<string, CollectionType>
): WeeklyReport {
  return {
    ...report,
    byAddress: report.byAddress.map((a) => ({
      ...a,
      addressName:
        a.addressName === "Desconhecido" ? UNKNOWN_ADDRESS_DE : a.addressName,
    })),
    rows: report.rows.map((row) => ({
      ...row,
      addressName:
        row.addressName === "Desconhecido" ? UNKNOWN_ADDRESS_DE : row.addressName,
      typeLabel: getCollectionTypeLabel(
        typeByEventId.get(row.eventId) ?? "unknown",
        de
      ),
    })),
  };
}