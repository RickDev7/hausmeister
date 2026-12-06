import type { WeeklyReport, WeeklyReportRow } from "@/lib/weekly-report";
import { buildWeeklyReportPdfHtml } from "@/lib/weekly-report-pdf-html";
import {
  getGermanPdfReportLabels,
  type PdfReportPeriod,
} from "@/lib/weekly-report-pdf-labels-de";
import { formatExportDate, formatExportDateTime } from "@/lib/format-locale";
import type { Locale } from "@/types";

export const WEEKLY_REPORT_LOGO_PATH = "/branding/kile-logo.png";

export interface WeeklyReportLabels {
  locale: Locale;
  appName: string;
  /** Título principal do documento (PDF alemão). */
  documentTitle?: string;
  title: string;
  scheduled: string;
  checkIns: string;
  missed: string;
  pending: string;
  compliance: string;
  byAddress: string;
  address: string;
  date: string;
  type: string;
  status: string;
  statusDone: string;
  statusMissed: string;
  statusPending: string;
  checkedAt: string;
  note: string;
  pendingSection: string;
  missedSection: string;
  checkInsSection: string;
  period: string;
  value: string;
  allEvents: string;
  printHint: string;
  printButton: string;
  fileName: string;
  addressSummary: string;
  pendingLine: string;
  missedLine: string;
  putOutDate: string;
  collectionDate: string;
  generatedAt: string;
  page: string;
  reportVersion: string;
  /** Rótulo opcional do total (PDF alemão). */
  scheduledTotal?: string;
  /** PDF: legenda «Ort, Datum». */
  signaturePlaceDate?: string;
  /** PDF: legenda «Unterschrift». */
  signature?: string;
}

/** Excel alemão/europeu usa ponto-e-vírgula como separador de colunas. */
const EXCEL_SEP = ";";
const TABLE_COLS = 8;

function escapeCell(value: string): string {
  if (/[;"'\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function row(cells: (string | number)[]): string {
  return cells.map((c) => escapeCell(String(c))).join(EXCEL_SEP);
}

function formatDate(dateStr: string, locale: Locale): string {
  return formatExportDate(dateStr, locale);
}

function formatDateTime(iso: string | undefined, locale: Locale): string {
  return formatExportDateTime(iso, locale);
}

function fillTemplate(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template
  );
}

function blankRow(cols = TABLE_COLS): string {
  return row(Array(cols).fill(""));
}

function sectionTitle(title: string, cols = TABLE_COLS): string {
  return row([title, ...Array(cols - 1).fill("")]);
}

function statusLabel(r: WeeklyReportRow, labels: WeeklyReportLabels): string {
  if (r.status === "done") return labels.statusDone;
  if (r.status === "missed") return labels.statusMissed;
  return labels.statusPending;
}

export function weeklyReportToCsv(report: WeeklyReport, labels: WeeklyReportLabels): string {
  const lines: string[] = [
    `sep=${EXCEL_SEP}`,
    sectionTitle(`${labels.appName} — ${labels.title}`),
    row([
      labels.period,
      formatDate(report.weekStart, labels.locale),
      formatDate(report.weekEnd, labels.locale),
    ]),
    blankRow(),
    sectionTitle(labels.title),
    row([labels.scheduled, report.scheduled]),
    row([labels.checkIns, report.checkIns]),
    row([labels.missed, report.missed]),
    row([labels.pending, report.pending]),
    row([labels.compliance, `${report.complianceRate}%`]),
    blankRow(),
    sectionTitle(labels.byAddress),
    row([labels.address, labels.scheduled, labels.checkIns, labels.missed, labels.pending]),
    ...report.byAddress.map((a) =>
      row([a.addressName, a.scheduled, a.checkIns, a.missed, a.pending])
    ),
    blankRow(),
    sectionTitle(labels.allEvents),
    row([
      labels.putOutDate,
      labels.collectionDate,
      labels.address,
      labels.type,
      labels.status,
      labels.checkedAt,
      labels.note,
    ]),
    ...report.rows.map((r) => eventRow(r, labels)),
  ];

  return `\ufeff${lines.join("\r\n")}`;
}

function eventRow(r: WeeklyReportRow, labels: WeeklyReportLabels): string {
  return row([
    formatDate(r.putOutDate, labels.locale),
    formatDate(r.collectionDate, labels.locale),
    r.addressName,
    r.typeLabel,
    statusLabel(r, labels),
    formatDateTime(r.checkedAt, labels.locale),
    r.note ?? "",
  ]);
}

export function weeklyReportToPlainText(
  report: WeeklyReport,
  labels: WeeklyReportLabels
): string {
  const lines = [
    `${labels.appName} — ${labels.title}`,
    `${formatDate(report.weekStart, labels.locale)} – ${formatDate(report.weekEnd, labels.locale)}`,
    "",
    `${labels.scheduled}: ${report.scheduled}`,
    `${labels.checkIns}: ${report.checkIns}`,
    `${labels.missed}: ${report.missed}`,
    `${labels.pending}: ${report.pending}`,
    `${labels.compliance}: ${report.complianceRate}%`,
    "",
    labels.byAddress,
    ...report.byAddress.map((a) =>
      fillTemplate(labels.addressSummary, {
        name: a.addressName,
        checkIns: a.checkIns,
        scheduled: a.scheduled,
        missed: a.missed,
        pending: a.pending,
      })
    ),
  ];

  const pending = report.rows.filter((r) => r.status === "pending");
  if (pending.length > 0) {
    lines.push("", labels.pendingSection);
    for (const r of pending) {
      lines.push(
        fillTemplate(labels.pendingLine, {
          date: formatDate(r.date, labels.locale),
          address: r.addressName,
          type: r.typeLabel,
        })
      );
    }
  }

  const missed = report.rows.filter((r) => r.status === "missed");
  if (missed.length > 0) {
    lines.push("", labels.missedSection);
    for (const r of missed) {
      lines.push(
        fillTemplate(labels.missedLine, {
          date: formatDate(r.date, labels.locale),
          address: r.addressName,
          type: r.typeLabel,
          note: r.note ?? "",
        })
      );
    }
  }

  return lines.join("\n");
}

export function downloadWeeklyReportCsv(report: WeeklyReport, labels: WeeklyReportLabels): void {
  const csv = weeklyReportToCsv(report, labels);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${labels.fileName}_${report.weekStart}_${report.weekEnd}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function getReportLogoUrl(): string {
  if (typeof window === "undefined") return WEEKLY_REPORT_LOGO_PATH;
  return new URL(WEEKLY_REPORT_LOGO_PATH, window.location.origin).href;
}

function writeHtmlToPrintWindow(html: string): boolean {
  const win = window.open("", "_blank");
  if (!win) return false;
  try {
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
  } catch {
    win.close();
    return false;
  }
  return true;
}

function downloadReportHtml(html: string, labels: WeeklyReportLabels, weekStart: string): void {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${labels.fileName}_${weekStart}.html`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export interface PrintWeeklyReportOptions {
  period?: PdfReportPeriod;
}

/** PDF/Druck immer auf Deutsch — unabhängig von der PWA-Sprache. */
export function printWeeklyReport(
  report: WeeklyReport,
  options: PrintWeeklyReportOptions = {}
): void {
  const period = options.period ?? "weekly";
  const labels = getGermanPdfReportLabels(period);
  const html = buildWeeklyReportPdfHtml(report, labels, getReportLogoUrl());
  if (writeHtmlToPrintWindow(html)) return;
  downloadReportHtml(html, labels, report.weekStart);
}

export function emailWeeklyReport(report: WeeklyReport, labels: WeeklyReportLabels): void {
  const subject = encodeURIComponent(
    `${labels.title} (${formatDate(report.weekStart, labels.locale)} – ${formatDate(report.weekEnd, labels.locale)})`
  );
  const body = encodeURIComponent(weeklyReportToPlainText(report, labels));
  window.location.href = `mailto:?subject=${subject}&body=${body}`;
}

export async function shareWeeklyReport(
  report: WeeklyReport,
  labels: WeeklyReportLabels
): Promise<boolean> {
  if (!navigator.share) return false;

  const text = weeklyReportToPlainText(report, labels);
  try {
    const csv = weeklyReportToCsv(report, labels);
    const file = new File(
      [csv],
      `${labels.fileName}_${report.weekStart}.csv`,
      { type: "text/csv" }
    );
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ title: labels.title, text, files: [file] });
    } else {
      await navigator.share({ title: labels.title, text });
    }
    return true;
  } catch {
    return false;
  }
}
