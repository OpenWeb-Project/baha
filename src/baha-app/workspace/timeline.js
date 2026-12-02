// Plan dates are calendar days. UTC keeps daylight-saving changes out of bar widths.
const day = 86400000;
function calendarDay(text) {
  if (!text) return null;
  const raw = String(text).trim();
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const us = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (iso) return Date.UTC(+iso[1], +iso[2] - 1, +iso[3]);
  if (us) return Date.UTC(+us[3], +us[1] - 1, +us[2]);
  if (!/^[A-Za-z]{3,9} \d{1,2}, \d{4}$/.test(raw)) return null;
  const parsed = Date.parse(raw + " UTC");
  return Number.isFinite(parsed) ? parsed : null;
}

export function recordRange(record, reference) {
  const parts = String(
    record.type === "Initiative" || record.type === "Release phase"
      ? record.date || ""
      : reference?.fields?.["Date range"] || "",
  ).split(" — ");
  const start = calendarDay(parts[0]);
  const end =
    (record.type === "Release" ? calendarDay(record.date) : null) ??
    calendarDay(parts[1]);
  if (start === null && end === null) return null;
  return [Math.min(start ?? end, end ?? start), end ?? start];
}

export function timeWindow(ranges, zoom, offset = 0, customMonths = 6) {
  const known = ranges.filter(Boolean);
  const first = new Date(
    known.length ? Math.min(...known.map((r) => r[0])) : Date.now(),
  );
  const last = new Date(
    known.length ? Math.max(...known.map((r) => r[1])) : first,
  );
  const span =
    zoom === "Fit"
      ? (last.getUTCFullYear() - first.getUTCFullYear()) * 12 +
        last.getUTCMonth() -
        first.getUTCMonth() +
        1
      : { "3M": 3, "6M": 6, "1Y": 12, Custom: customMonths }[zoom] || 6;
  const monthStart = (i) =>
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + offset + i, 1);
  const start = monthStart(0),
    end = monthStart(span);
  const months = Array.from({ length: span }, (_, i) => ({
    date: new Date(monthStart(i)),
    days: (monthStart(i + 1) - monthStart(i)) / day,
  }));
  return { start, end, months };
}

export function barPlacement(range, period) {
  if (!range || range[1] + day <= period.start || range[0] >= period.end)
    return null;
  const from = Math.max(period.start, range[0]),
    to = Math.min(period.end, range[1] + day);
  return {
    left: (100 * (from - period.start)) / (period.end - period.start) + "%",
    width: (100 * (to - from)) / (period.end - period.start) + "%",
  };
}
