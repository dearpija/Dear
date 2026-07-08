import { DateTime } from "luxon";

export const DOW_SHORT_TH = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];
export const MONTH_SHORT_TH = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

export function formatThaiDate(dateISO: string): string {
  const d = DateTime.fromISO(dateISO, { zone: "Asia/Bangkok" });
  return `${d.day} ${MONTH_SHORT_TH[d.month - 1]}`;
}

/** 0 = Sunday .. 6 = Saturday, to line up with DOW_SHORT_TH ordering. */
export function dayOfWeek(dateISO: string): number {
  const d = DateTime.fromISO(dateISO, { zone: "Asia/Bangkok" });
  return d.weekday % 7;
}
