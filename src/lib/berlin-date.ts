const BERLIN_TZ = "Europe/Berlin";

/** Data civil atual em Berlim (yyyy-MM-dd). */
export function getBerlinTodayKey(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BERLIN_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Hora local em Berlim (0–23), para saudações e lógica diária. */
export function getBerlinHour(now: Date = new Date()): number {
  const part = new Intl.DateTimeFormat("en-GB", {
    timeZone: BERLIN_TZ,
    hour: "numeric",
    hour12: false,
  }).formatToParts(now);
  const hour = part.find((p) => p.type === "hour")?.value;
  return hour ? Number(hour) : now.getHours();
}

/** Soma dias civis a uma chave yyyy-MM-dd (sem conversão de fuso na data em si). */
export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  const y2 = dt.getUTCFullYear();
  const m2 = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d2 = String(dt.getUTCDate()).padStart(2, "0");
  return `${y2}-${m2}-${d2}`;
}