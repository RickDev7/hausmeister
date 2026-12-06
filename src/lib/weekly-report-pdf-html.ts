import type { WeeklyReport, WeeklyReportRow } from "@/lib/weekly-report";
import type { WeeklyReportLabels } from "@/lib/weekly-report-export";
import { formatExportDate, formatExportDateTime } from "@/lib/format-locale";
import type { CollectionType } from "@/types";

const PRIMARY = "#166534";
const PRIMARY_SOFT = "#dcfce7";
const BORDER = "#e2e8e4";

const PDF_LOCALE = "de" as const;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function wasteTypeClass(type: CollectionType): string {
  switch (type) {
    case "papier":
      return "waste-papier";
    case "biomuell":
      return "waste-bio";
    case "gelbe_tonne":
      return "waste-yellow";
    case "restmuell":
      return "waste-rest";
    case "sondermuell":
      return "waste-special";
    case "glas":
      return "waste-glass";
    default:
      return "waste-unknown";
  }
}

function statusLabel(r: WeeklyReportRow, labels: WeeklyReportLabels): string {
  if (r.status === "done") return labels.statusDone;
  if (r.status === "missed") return labels.statusMissed;
  return labels.statusPending;
}

function formatDate(dateStr: string): string {
  return formatExportDate(dateStr, PDF_LOCALE);
}

function formatDateTime(iso: string | undefined): string {
  return formatExportDateTime(iso, PDF_LOCALE);
}

function renderRepeatHeader(
  logoBlock: string,
  labels: WeeklyReportLabels,
  period: string,
  docTitle: string
): string {
  return `<div class="repeat-header">
    <div class="repeat-header__brand">${logoBlock}</div>
    <div class="repeat-header__meta">
      <strong class="repeat-header__doc">${escapeHtml(docTitle)}</strong>
      <span class="repeat-header__title">${escapeHtml(labels.title)}</span>
      <span class="repeat-header__period">${escapeHtml(period)}</span>
    </div>
  </div>`;
}

export function buildWeeklyReportPdfHtml(
  report: WeeklyReport,
  labels: WeeklyReportLabels,
  logoSrc: string
): string {
  const period = `${formatDate(report.weekStart)} – ${formatDate(report.weekEnd)}`;
  const logoAttr = logoSrc ? escapeAttr(logoSrc) : "";
  const docTitle = labels.documentTitle ?? "Abfallentsorgungsbericht";
  const scheduledLabel = labels.scheduledTotal ?? labels.scheduled;

  const addressRows = report.byAddress
    .map(
      (a) => `<tr>
        <td class="cell-address">${escapeHtml(a.addressName)}</td>
        <td class="num">${a.scheduled}</td>
        <td class="num ok">${a.checkIns}</td>
        <td class="num warn">${a.missed}</td>
        <td class="num pending">${a.pending}</td>
      </tr>`
    )
    .join("");

  const eventRows = report.rows
    .map((r) => {
      const wasteClass = wasteTypeClass(r.wasteType);
      return `<tr>
        <td class="cell-date">${escapeHtml(formatDate(r.putOutDate))}</td>
        <td class="cell-date">${escapeHtml(formatDate(r.collectionDate))}</td>
        <td class="cell-address">${escapeHtml(r.addressName)}</td>
        <td class="cell-type"><span class="waste-tag ${wasteClass}"><span class="waste-dot" aria-hidden="true"></span><span class="waste-label">${escapeHtml(r.typeLabel)}</span></span></td>
        <td class="cell-status"><span class="status-badge ${r.status}">${escapeHtml(statusLabel(r, labels))}</span></td>
        <td class="cell-date cell-muted">${escapeHtml(formatDateTime(r.checkedAt))}</td>
        <td class="cell-note">${escapeHtml(r.note ?? "")}</td>
      </tr>`;
    })
    .join("");

  const logoBlock = logoAttr
    ? `<img src="${logoAttr}" alt="KILE Gebäudereinigung" class="brand-logo" />`
    : "";

  const repeatHeader = renderRepeatHeader(logoBlock, labels, period, docTitle);

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(docTitle)} — ${escapeHtml(labels.title)} — ${escapeHtml(period)}</title>
  <style>
    * { box-sizing: border-box; }
    html { background: #eef1ee; }
    body {
      margin: 0;
      font-family: "Segoe UI", system-ui, -apple-system, Arial, sans-serif;
      font-size: 9.5pt;
      line-height: 1.35;
      color: #0c1a14;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .toolbar {
      position: sticky; top: 0; z-index: 30;
      background: ${PRIMARY}; color: #fff;
      padding: 12px 16px; display: flex; flex-direction: column; gap: 8px;
    }
    .toolbar p { margin: 0; font-size: 12px; line-height: 1.45; }
    .toolbar button {
      background: #fff; color: ${PRIMARY}; border: none; border-radius: 10px;
      padding: 12px 18px; font-size: 14px; font-weight: 700; cursor: pointer; width: 100%;
    }

    .page-frame { width: 100%; border-collapse: collapse; border: 0; table-layout: fixed; }
    .page-frame > thead > tr > td,
    .page-frame > tfoot > tr > td,
    .page-frame > tbody > tr > td {
      border: 0; padding: 0; vertical-align: top;
    }
    .page-frame .frame-cell { width: 100%; overflow: visible; }

    .sheet {
      width: 100%;
      max-width: 210mm;
      margin: 0 auto;
      background: #fff;
      padding: 0 12px 16px;
    }

    .page-frame thead,
    .page-frame tfoot { display: none; }

    .repeat-header {
      display: flex; align-items: flex-start; justify-content: space-between; gap: 8px;
      width: 100%;
    }
    .repeat-header__brand {
      flex: 0 0 36mm;
      width: 36mm;
      max-width: 36mm;
    }
    .repeat-header__meta {
      flex: 1 1 auto;
      text-align: right;
      min-width: 0;
      padding-top: 1px;
    }
    .repeat-header__doc {
      display: block; font-size: 6.5pt; font-weight: 800; color: ${PRIMARY};
      text-transform: uppercase; letter-spacing: 0.03em; line-height: 1.35;
      overflow-wrap: anywhere;
      word-break: normal;
    }
    .repeat-header__title {
      display: block; font-size: 10pt; font-weight: 700; color: #14532d;
      margin-top: 1.5mm; line-height: 1.35;
      overflow-wrap: anywhere; word-break: normal;
    }
    .repeat-header__period {
      display: block; font-size: 7.5pt; color: #5c6b62; margin-top: 1mm;
      line-height: 1.35; overflow-wrap: anywhere;
    }

    .repeat-footer {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      width: 100%; min-height: 8mm; padding-top: 2mm;
      font-size: 7.5pt; color: #64756a;
      border-top: 1px solid ${BORDER};
    }
    .repeat-footer .page::after { content: counter(page); }
    .repeat-footer .pages::after { content: counter(pages); }

    .brand-logo {
      display: block;
      height: auto;
      width: auto;
      max-height: 13mm;
      max-width: 100%;
      object-fit: contain;
      object-position: left center;
    }

    .cover-header {
      display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
      padding: 16px 0 14px;
      border-bottom: 2px solid ${PRIMARY};
      margin-bottom: 16px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .cover-header .brand-logo { max-height: 14mm; max-width: 46mm; }
    .header-meta { text-align: right; flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .app-name { margin: 0; font-size: 8.5pt; font-weight: 700; color: ${PRIMARY}; letter-spacing: 0.04em; text-transform: uppercase; }
    .document-title { margin: 2px 0 0; font-size: 13pt; font-weight: 800; color: #0c1a14; line-height: 1.2; overflow-wrap: anywhere; }
    .report-title { margin: 4px 0 0; font-size: 10.5pt; font-weight: 700; color: #14532d; }
    .meta-line { margin: 5px 0 0; font-size: 9pt; color: #5c6b62; overflow-wrap: anywhere; }
    .meta-line strong { color: #0c1a14; font-weight: 600; }

    .kpi-section {
      margin-bottom: 16px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 6px;
    }
    .kpi {
      border: 1px solid ${BORDER}; border-radius: 8px; padding: 8px 4px; text-align: center;
      background: #fafcfa;
      break-inside: avoid;
      page-break-inside: avoid;
      min-width: 0;
    }
    .kpi .value { display: block; font-size: 16pt; font-weight: 800; color: ${PRIMARY}; line-height: 1; font-variant-numeric: tabular-nums; }
    .kpi .label { display: block; margin-top: 4px; font-size: 6.5pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.02em; color: #5c6b62; line-height: 1.25; hyphens: auto; overflow-wrap: anywhere; }
    .kpi.warn .value { color: #c2410c; }
    .kpi.kpi-pending .value { color: #b91c1c; }
    .kpi.compliance { background: ${PRIMARY_SOFT}; border-color: #86efac; }
    .kpi.compliance .value { color: #14532d; }
    .compliance-caption { text-align: center; font-size: 8.5pt; color: #14532d; font-weight: 600; margin: 8px 0 0; }

    h2.section-title {
      font-size: 8.5pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;
      color: ${PRIMARY}; margin: 16px 0 8px; padding-bottom: 4px;
      border-bottom: 1px solid ${BORDER};
      break-after: avoid;
      page-break-after: avoid;
    }

    table.data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.5pt;
      table-layout: fixed;
    }
    table.data-table th, table.data-table td {
      border: 1px solid ${BORDER};
      padding: 4px 3px;
      vertical-align: top;
      overflow-wrap: anywhere;
      word-wrap: break-word;
      word-break: break-word;
      hyphens: auto;
    }
    table.data-table th {
      background: #f4f7f5; color: #0c1a14; font-weight: 700; font-size: 6.5pt;
      text-transform: uppercase; letter-spacing: 0.02em;
      line-height: 1.2;
    }
    table.data-table td.num { text-align: center; font-variant-numeric: tabular-nums; font-weight: 600; }
    table.data-table td.num.ok { color: ${PRIMARY}; }
    table.data-table td.num.warn { color: #c2410c; }
    table.data-table td.num.pending { color: #b91c1c; }
    table.data-table tbody tr:nth-child(even) td { background: #fafcfa; }
    table.data-table tbody tr { break-inside: avoid; page-break-inside: avoid; }

    .cell-date { font-size: 7pt; line-height: 1.25; }
    .cell-muted { color: #5c6b62; }
    .cell-address { font-size: 7.5pt; }
    .cell-type { font-size: 7.5pt; }
    .cell-status { font-size: 7pt; }
    .cell-note { font-size: 7pt; color: #5c6b62; }

    .waste-tag { display: flex; align-items: flex-start; gap: 3px; font-weight: 600; max-width: 100%; }
    .waste-label { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .waste-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; margin-top: 3px; }
    .waste-bio .waste-dot { background: #166534; }
    .waste-papier .waste-dot { background: #2563eb; }
    .waste-yellow .waste-dot { background: #ca8a04; }
    .waste-rest .waste-dot { background: #64748b; }
    .waste-special .waste-dot { background: #ea580c; }
    .waste-glass .waste-dot { background: #0d9488; }
    .waste-unknown .waste-dot { background: #94a3b8; }
    .status-badge {
      display: inline-block; padding: 2px 5px; border-radius: 999px; font-size: 6.5pt; font-weight: 700;
      max-width: 100%; overflow-wrap: anywhere; line-height: 1.25;
    }
    .status-badge.done { background: ${PRIMARY_SOFT}; color: #14532d; }
    .status-badge.pending { background: #fee2e2; color: #991b1b; }
    .status-badge.missed { background: #ffedd5; color: #9a3412; }

    .print-intro { display: none; }

    .signature-section {
      margin-top: 20px;
      padding-top: 8px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .signature-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 16px 24px;
      align-items: flex-end;
      justify-content: space-between;
    }
    .signature-field {
      flex: 1 1 40%;
      min-width: 62mm;
      max-width: 100%;
    }
    .signature-field--wide {
      flex: 1 1 55%;
    }
    .signature-line {
      display: block;
      width: 100%;
      height: 14mm;
      border-bottom: 1px solid #0c1a14;
      margin-bottom: 3px;
    }
    .signature-caption {
      display: block;
      font-size: 7.5pt;
      color: #5c6b62;
      font-weight: 600;
    }

    .screen-footer {
      margin-top: 16px; padding-top: 10px; border-top: 1px solid ${BORDER};
      font-size: 8pt; color: #94a3b8; text-align: center;
    }

    @page {
      size: A4 portrait;
      margin: 14mm 12mm 16mm 12mm;
    }

    @media print {
      html, body { background: #fff; overflow-x: hidden; }
      .toolbar { display: none !important; }
      .sheet { max-width: none; margin: 0; padding: 0; }

      .page-frame thead { display: table-header-group; }
      .page-frame tfoot { display: table-footer-group; }
      .page-frame tbody { display: table-row-group; }

      .page-frame > thead > tr > td {
        padding-bottom: 3mm;
        overflow: visible;
      }
      .page-frame > tfoot > tr > td { overflow: visible; }

      .repeat-header {
        border-bottom: 1px solid ${BORDER};
        padding: 1mm 0 2.5mm;
        margin-bottom: 2mm;
        overflow: visible;
      }
      .repeat-header .brand-logo {
        max-height: 11mm;
        max-width: 36mm;
      }

      .cover-header { display: none; }
      .print-intro {
        display: block;
        margin: 0 0 12px;
        font-size: 9pt;
        color: #5c6b62;
        break-inside: avoid;
        page-break-inside: avoid;
        overflow: visible;
      }
      .print-intro__title {
        margin: 0 0 6px;
        font-size: 12pt;
        font-weight: 700;
        color: #14532d;
        line-height: 1.35;
        overflow-wrap: anywhere;
      }
      .print-intro p { margin: 0 0 4px; overflow-wrap: anywhere; }

      .kpi-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
      .kpi-grid .kpi:nth-child(4) { grid-column: 1; }
      .kpi-grid .kpi:nth-child(5) { grid-column: 2; }

      table.data-table { page-break-inside: auto; }
      table.data-table thead { display: table-header-group; }
      .screen-footer { display: none; }
    }

    @media (max-width: 640px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <p>${escapeHtml(labels.printHint)}</p>
    <button type="button" onclick="window.print()">${escapeHtml(labels.printButton)}</button>
  </div>

  <table class="page-frame" role="presentation">
    <thead>
      <tr>
        <td class="frame-cell">${repeatHeader}</td>
      </tr>
    </thead>
    <tfoot>
      <tr>
        <td class="frame-cell">
          <div class="repeat-footer">
            <span>KILE Gebäudereinigung · ${escapeHtml(labels.appName)}</span>
            <span>${escapeHtml(labels.page)} <span class="page"></span> / <span class="pages"></span></span>
          </div>
        </td>
      </tr>
    </tfoot>
    <tbody>
      <tr>
        <td class="frame-cell">
          <div class="sheet">
            <header class="cover-header">
              ${logoBlock}
              <div class="header-meta">
                <p class="app-name">${escapeHtml(labels.appName)}</p>
                <h1 class="document-title">${escapeHtml(docTitle)}</h1>
                <p class="report-title">${escapeHtml(labels.title)}</p>
                <p class="meta-line"><strong>${escapeHtml(labels.period)}:</strong> ${escapeHtml(period)}</p>
              </div>
            </header>

            <main>
              <div class="print-intro">
                <p class="print-intro__title">${escapeHtml(labels.title)}</p>
                <p><strong>${escapeHtml(labels.period)}:</strong> ${escapeHtml(period)}</p>
              </div>

              <section class="kpi-section" aria-label="Kennzahlen">
                <div class="kpi-grid">
                  <div class="kpi"><span class="value">${report.scheduled}</span><span class="label">${escapeHtml(scheduledLabel)}</span></div>
                  <div class="kpi"><span class="value">${report.checkIns}</span><span class="label">${escapeHtml(labels.checkIns)}</span></div>
                  <div class="kpi warn"><span class="value">${report.missed}</span><span class="label">${escapeHtml(labels.missed)}</span></div>
                  <div class="kpi kpi-pending"><span class="value">${report.pending}</span><span class="label">${escapeHtml(labels.pending)}</span></div>
                  <div class="kpi compliance"><span class="value">${report.complianceRate}%</span><span class="label">${escapeHtml(labels.compliance)}</span></div>
                </div>
                <p class="compliance-caption">${escapeHtml(labels.compliance)}: ${report.complianceRate}%</p>
              </section>

              <h2 class="section-title">${escapeHtml(labels.byAddress)}</h2>
              <table class="data-table address-table">
                <thead>
                  <tr>
                    <th style="width:34%">${escapeHtml(labels.address)}</th>
                    <th style="width:16.5%">${escapeHtml(labels.scheduled)}</th>
                    <th style="width:16.5%">${escapeHtml(labels.checkIns)}</th>
                    <th style="width:16.5%">${escapeHtml(labels.missed)}</th>
                    <th style="width:16.5%">${escapeHtml(labels.pending)}</th>
                  </tr>
                </thead>
                <tbody>${addressRows || `<tr><td colspan="5">—</td></tr>`}</tbody>
              </table>

              <h2 class="section-title">${escapeHtml(labels.allEvents)}</h2>
              <table class="data-table events-table">
                <thead>
                  <tr>
                    <th style="width:9%">${escapeHtml(labels.putOutDate)}</th>
                    <th style="width:9%">${escapeHtml(labels.collectionDate)}</th>
                    <th style="width:24%">${escapeHtml(labels.address)}</th>
                    <th style="width:14%">${escapeHtml(labels.type)}</th>
                    <th style="width:12%">${escapeHtml(labels.status)}</th>
                    <th style="width:12%">${escapeHtml(labels.checkedAt)}</th>
                    <th style="width:20%">${escapeHtml(labels.note)}</th>
                  </tr>
                </thead>
                <tbody>${eventRows || `<tr><td colspan="7">—</td></tr>`}</tbody>
              </table>

              ${
                labels.signature && labels.signaturePlaceDate
                  ? `<section class="signature-section" aria-label="${escapeAttr(labels.signature)}">
                <div class="signature-grid">
                  <div class="signature-field">
                    <span class="signature-line" aria-hidden="true"></span>
                    <span class="signature-caption">${escapeHtml(labels.signaturePlaceDate)}</span>
                  </div>
                  <div class="signature-field signature-field--wide">
                    <span class="signature-line" aria-hidden="true"></span>
                    <span class="signature-caption">${escapeHtml(labels.signature)}</span>
                  </div>
                </div>
              </section>`
                  : ""
              }

              <footer class="screen-footer">${escapeHtml(docTitle)} · ${escapeHtml(period)}</footer>
            </main>
          </div>
        </td>
      </tr>
    </tbody>
  </table>

  <script>
    (function () {
      function whenImagesReady(cb) {
        var imgs = document.images;
        if (!imgs.length) { cb(); return; }
        var pending = 0;
        function done() { pending--; if (pending <= 0) cb(); }
        for (var i = 0; i < imgs.length; i++) {
          if (imgs[i].complete) continue;
          pending++;
          imgs[i].addEventListener("load", done);
          imgs[i].addEventListener("error", done);
        }
        if (pending === 0) cb();
      }
      function maybeAutoPrint() {
        if (/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)) return;
        whenImagesReady(function () { setTimeout(function () { window.print(); }, 600); });
      }
      if (document.readyState === "complete") maybeAutoPrint();
      else window.addEventListener("load", maybeAutoPrint);
    })();
  </script>
</body>
</html>`;
}