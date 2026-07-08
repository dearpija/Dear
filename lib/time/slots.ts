import { DateTime } from "luxon";

export const TIMEZONE = "Asia/Bangkok";
export const DAYS_AHEAD = 30;
export const CUTOFF_HOUR = 15;
export const CUTOFF_MINUTE = 30;
export const SLOT_START_HOUR = 16;
export const SLOT_START_MINUTE = 30;
export const SLOT_END_HOUR = 19;
export const SLOT_END_MINUTE = 0;
export const SLOT_INTERVAL_MINUTES = 10;

export function bangkokNow(): DateTime {
  return DateTime.now().setZone(TIMEZONE);
}

/** Fixed list of bookable time-of-day slots, e.g. ["16:30", "16:40", ..., "19:00"]. Same every day. */
export function generateDaySlots(): string[] {
  const slots: string[] = [];
  let cursor = DateTime.fromObject(
    { hour: SLOT_START_HOUR, minute: SLOT_START_MINUTE },
    { zone: TIMEZONE },
  );
  const end = DateTime.fromObject(
    { hour: SLOT_END_HOUR, minute: SLOT_END_MINUTE },
    { zone: TIMEZONE },
  );
  while (cursor <= end) {
    slots.push(cursor.toFormat("HH:mm"));
    cursor = cursor.plus({ minutes: SLOT_INTERVAL_MINUTES });
  }
  return slots;
}

export function isValidSlotTime(time: string): boolean {
  return generateDaySlots().includes(time);
}

export interface ClosureInput {
  closedWeekdays: Set<number>; // 0=Sun..6=Sat
  closedDates: Set<string>; // ISO yyyy-MM-dd, ad-hoc holidays
}

/**
 * A date is bookable if: it falls within [today, today+DAYS_AHEAD-1], its weekday is not one
 * of the clinic's recurring closed weekdays, it isn't an ad-hoc holiday, and — if it IS today —
 * the current Bangkok time has not yet passed the 15:30 cutoff. Once 15:30 passes, same-day
 * booking closes entirely for the rest of that day (confirmed product behavior — not just
 * individual slots that have already elapsed).
 */
export function isDateBookable(
  dateISO: string,
  closures: ClosureInput,
  now: DateTime = bangkokNow(),
): boolean {
  const date = DateTime.fromISO(dateISO, { zone: TIMEZONE }).startOf("day");
  if (!date.isValid) return false;

  const today = now.startOf("day");
  const maxDate = today.plus({ days: DAYS_AHEAD - 1 });

  if (date < today || date > maxDate) return false;

  const weekday = date.weekday % 7; // 0=Sun..6=Sat
  if (closures.closedWeekdays.has(weekday)) return false;
  if (closures.closedDates.has(dateISO)) return false;

  if (date.hasSame(today, "day")) {
    const cutoff = today.set({
      hour: CUTOFF_HOUR,
      minute: CUTOFF_MINUTE,
      second: 0,
      millisecond: 0,
    });
    if (now > cutoff) return false;
  }

  return true;
}

export interface BookableDate {
  date: string; // ISO yyyy-MM-dd
  bookable: boolean;
}

export function generateBookableDateRange(
  closures: ClosureInput,
  now: DateTime = bangkokNow(),
): BookableDate[] {
  const today = now.startOf("day");
  const days: BookableDate[] = [];
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const date = today.plus({ days: i }).toISODate();
    if (!date) continue;
    days.push({ date, bookable: isDateBookable(date, closures, now) });
  }
  return days;
}
