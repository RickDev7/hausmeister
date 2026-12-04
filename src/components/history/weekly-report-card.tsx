"use client";

import { useMemo, useState } from "react";
import { parseISO } from "date-fns";
import { ChevronLeft, ChevronRight, Download, FileText, Mail, Share2 } from "lucide-react";
import { useApp } from "@/hooks/use-app";
import { useI18n } from "@/hooks/use-i18n";
import { buildAddressMap } from "@/lib/address-map";
import { formatMonthYear, formatWeekRange, getWeekdayLabels } from "@/lib/format-locale";
import { localizeReportForGermanPdf } from "@/lib/weekly-report-pdf-localize";
import type { PdfReportPeriod } from "@/lib/weekly-report-pdf-labels-de";
import { getCollectionTypeLabel } from "@/lib/waste-type-labels";
import {
  downloadWeeklyReportCsv,
  emailWeeklyReport,
  printWeeklyReport,
  shareWeeklyReport,
  type WeeklyReportLabels,
} from "@/lib/weekly-report-export";
import {
  computeMonthlyReport,
  computeWeeklyReport,
  shiftMonth,
  shiftWeek,
  type WeeklyReport,
} from "@/lib/weekly-report";
import { ComplianceRing } from "@/components/ui/compliance-ring";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function localizeReport(
  report: WeeklyReport,
  typeByEventId: Map<string, Parameters<typeof getCollectionTypeLabel>[0]>,
  t: Parameters<typeof getCollectionTypeLabel>[1]
): WeeklyReport {
  return {
    ...report,
    rows: report.rows.map((row) => ({
      ...row,
      typeLabel: getCollectionTypeLabel(typeByEventId.get(row.eventId) ?? "unknown", t),
    })),
  };
}

function useWeekChart(report: WeeklyReport, locale: Parameters<typeof getWeekdayLabels>[0]) {
  return useMemo(() => {
    const labels = getWeekdayLabels(locale);
    const scheduled = Array.from({ length: 7 }, () => 0);
    const done = Array.from({ length: 7 }, () => 0);

    for (const row of report.rows) {
      const day = parseISO(row.date);
      const idx = (day.getDay() + 6) % 7;
      scheduled[idx]++;
      if (row.status === "done") done[idx]++;
    }

    const max = Math.max(1, ...scheduled);
    return { labels, scheduled, done, max };
  }, [report.rows, locale]);
}

export function WeeklyReportCard() {
  const { collections, checkIns, addresses, loading } = useApp();
  const { t, locale } = useI18n();
  const [periodRef, setPeriodRef] = useState(() => new Date());
  const [reportRange, setReportRange] = useState<PdfReportPeriod>("weekly");

  const addressMap = useMemo(() => buildAddressMap(addresses), [addresses]);

  const typeByEventId = useMemo(
    () => new Map(collections.map((c) => [c.id, c.type])),
    [collections]
  );

  const rawReport = useMemo(() => {
    return reportRange === "weekly"
      ? computeWeeklyReport(collections, checkIns, addressMap, periodRef)
      : computeMonthlyReport(collections, checkIns, addressMap, periodRef);
  }, [collections, checkIns, addressMap, periodRef, reportRange]);

  const report = useMemo(() => {
    return localizeReport(rawReport, typeByEventId, t);
  }, [rawReport, typeByEventId, t]);

  const periodLabel =
    reportRange === "weekly"
      ? formatWeekRange(report.weekStart, report.weekEnd, locale)
      : formatMonthYear(periodRef, locale);
  const chart = useWeekChart(report, locale);

  const labels: WeeklyReportLabels = useMemo(
    () => ({
      locale,
      appName: t.appName,
      title: t.history.report.title,
      scheduled: t.history.report.scheduled,
      checkIns: t.history.report.checkIns,
      missed: t.history.report.missed,
      pending: t.history.report.pending,
      compliance: t.history.report.compliance,
      byAddress: t.history.report.byAddress,
      address: t.history.report.address,
      date: t.history.report.date,
      type: t.history.report.type,
      status: t.history.report.status,
      statusDone: t.history.report.statusDone,
      statusMissed: t.history.report.statusMissed,
      statusPending: t.history.report.statusPending,
      checkedAt: t.history.report.checkedAt,
      note: t.history.report.note,
      pendingSection: t.history.report.pendingSection,
      missedSection: t.history.report.missedSection,
      checkInsSection: t.history.report.checkInsSection,
      period: t.history.report.period,
      value: t.history.report.value,
      allEvents: t.history.report.allEvents,
      printHint: t.history.report.printHint,
      printButton: t.history.report.printButton,
      fileName: t.history.report.fileName,
      addressSummary: t.history.report.addressSummary,
      pendingLine: t.history.report.pendingLine,
      missedLine: t.history.report.missedLine,
      putOutDate: t.history.report.putOutDate,
      collectionDate: t.history.report.collectionDate,
      generatedAt: t.history.report.generatedAt,
      page: t.history.report.page,
      reportVersion: t.history.report.reportVersion,
    }),
    [t, locale]
  );

  if (loading || addresses.length === 0) return null;

  return (
    <div className="ref-card space-y-4 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-headline-md text-headline-md text-on-surface">
            {reportRange === "weekly" ? t.history.report.title : t.history.report.titleMonth}
          </h2>
          <p className="mt-0.5 text-body-sm capitalize text-on-surface-variant">{periodLabel}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() =>
              setPeriodRef((d) =>
                reportRange === "weekly" ? shiftWeek(d, -1) : shiftMonth(d, -1)
              )
            }
            className="rounded-lg p-2 text-on-surface hover:bg-surface-container-high"
            aria-label={
              reportRange === "weekly" ? t.history.report.prevWeek : t.history.report.prevMonth
            }
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              setPeriodRef((d) =>
                reportRange === "weekly" ? shiftWeek(d, 1) : shiftMonth(d, 1)
              )
            }
            className="rounded-lg p-2 text-on-surface hover:bg-surface-container-high"
            aria-label={
              reportRange === "weekly" ? t.history.report.nextWeek : t.history.report.nextMonth
            }
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex gap-2 rounded-xl bg-surface-container-low p-1">
        {(["weekly", "monthly"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setReportRange(mode)}
            className={cn(
              "flex-1 rounded-lg px-3 py-2 text-body-sm font-medium transition-colors",
              reportRange === mode
                ? "bg-surface text-on-surface shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            )}
          >
            {mode === "weekly" ? t.history.report.rangeWeek : t.history.report.rangeMonth}
          </button>
        ))}
      </div>

      {report.scheduled === 0 ? (
        <p className="py-6 text-center text-body-sm text-on-surface-variant">
          {reportRange === "weekly" ? t.history.report.noData : t.history.report.noDataMonth}
        </p>
      ) : (
        <>
          <div className="flex flex-col items-center gap-md sm:flex-row sm:items-start">
            <ComplianceRing
              rate={report.complianceRate}
              label={t.history.report.compliance}
              className="shrink-0"
            />
            <ReportStatGrid report={report} t={t} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-body-sm">
              <span className="font-medium text-on-surface">{t.history.report.weekChart}</span>
              <span className="text-on-surface-variant">
                <span className="mr-3 inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-sm bg-surface-container-highest" />
                  {t.history.report.chartScheduled}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-sm bg-primary" />
                  {t.history.report.chartDone}
                </span>
              </span>
            </div>
            <WeekChartBars chart={chart} />
          </div>

          {report.byAddress.length > 1 && (
            <ul className="space-y-1 text-body-sm">
              {report.byAddress.map((a) => (
                <li
                  key={a.addressName}
                  className="flex justify-between gap-2 rounded-xl bg-surface-container-low px-3 py-2"
                >
                  <span className="truncate font-medium text-on-surface">{a.addressName}</span>
                  <span className="shrink-0 tabular-nums text-on-surface-variant">
                    {a.checkIns}/{a.scheduled}
                    {a.missed > 0 && ` · ${a.missed} ✗`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <ExportActionsGrid>
        <Button
          variant="outline"
          size="sm"
          disabled={report.scheduled === 0}
          onClick={() => downloadWeeklyReportCsv(report, labels)}
        >
          <Download className="h-4 w-4" />
          {t.history.report.excel}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={report.scheduled === 0}
          onClick={() =>
            printWeeklyReport(localizeReportForGermanPdf(rawReport, typeByEventId), {
              period: reportRange,
            })
          }
        >
          <FileText className="h-4 w-4" />
          {t.history.report.pdf}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={report.scheduled === 0}
          onClick={() => emailWeeklyReport(report, labels)}
        >
          <Mail className="h-4 w-4" />
          {t.history.report.email}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={report.scheduled === 0}
          onClick={() => shareWeeklyReport(report, labels)}
        >
          <Share2 className="h-4 w-4" />
          {t.history.report.share}
        </Button>
      </ExportActionsGrid>
    </div>
  );
}

function ReportStatGrid({
  report,
  t,
}: {
  report: WeeklyReport;
  t: ReturnType<typeof useI18n>["t"];
}) {
  return (
    <div className="grid w-full flex-1 grid-cols-2 gap-2">
      <StatCell label={t.history.report.scheduled} value={report.scheduled} />
      <StatCell label={t.history.report.checkIns} value={report.checkIns} highlight />
      <StatCell label={t.history.report.missed} value={report.missed} tone="warn" />
      <StatCell label={t.history.report.pending} value={report.pending} tone="pending" />
    </div>
  );
}

function StatCell({
  label,
  value,
  highlight,
  tone,
}: {
  label: string;
  value: number;
  highlight?: boolean;
  tone?: "warn" | "pending";
}) {
  return (
    <div
      className={cn(
        "rounded-xl p-3 text-center",
        tone === "warn" && "bg-orange-500/10",
        tone === "pending" && "bg-error-container/50",
        !tone && "bg-surface-container-low"
      )}
    >
      <p
        className={cn(
          "text-2xl font-bold tabular-nums",
          highlight && "text-primary",
          tone === "warn" && "text-orange-700 dark:text-orange-200"
        )}
      >
        {value}
      </p>
      <p className="text-xs text-on-surface-variant">{label}</p>
    </div>
  );
}

function WeekChartBars({
  chart,
}: {
  chart: {
    labels: string[];
    scheduled: number[];
    done: number[];
    max: number;
  };
}) {
  return (
    <div className="flex items-end justify-between gap-1 rounded-xl bg-surface-container-low px-2 pb-2 pt-4">
      {chart.labels.map((label, i) => {
        const schedH = Math.round((chart.scheduled[i] / chart.max) * 48);
        const doneH = Math.round((chart.done[i] / chart.max) * 48);
        return (
          <div key={label} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex h-12 w-full items-end justify-center gap-0.5">
              <div
                className="w-2 rounded-t bg-surface-container-highest"
                style={{ height: `${schedH}px` }}
                title={String(chart.scheduled[i])}
              />
              <div
                className="w-2 rounded-t bg-primary"
                style={{ height: `${doneH}px` }}
                title={String(chart.done[i])}
              />
            </div>
            <span className="text-[10px] text-on-surface-variant">{label.charAt(0)}</span>
          </div>
        );
      })}
    </div>
  );
}

function ExportActionsGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-2">{children}</div>;
}