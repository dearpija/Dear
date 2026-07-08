import { createServiceClient } from "@/lib/supabase/server";

/** Fallback only, used if the clinic_weekly_closures table is unreachable. The real
 * source of truth is always the database, since staff can edit this. */
const DEFAULT_CLOSED_WEEKDAYS = [2, 4, 6]; // Tue, Thu, Sat

export interface ClosureConfig {
  closedWeekdays: Set<number>;
  closedDates: Set<string>;
}

export interface WeeklyClosureRow {
  weekday: number;
  isClosed: boolean;
}

export interface HolidayRow {
  id: string;
  date: string;
  label: string | null;
}

/** Used by the public booking flow to determine which dates are bookable. */
export async function getClosureConfig(): Promise<ClosureConfig> {
  const supabase = createServiceClient();
  const [{ data: weeklyData, error: weeklyError }, { data: holidayData }] = await Promise.all([
    supabase.from("clinic_weekly_closures").select("weekday, is_closed"),
    supabase.from("clinic_holidays").select("holiday_date"),
  ]);

  const closedWeekdays =
    weeklyError || !weeklyData
      ? new Set(DEFAULT_CLOSED_WEEKDAYS)
      : new Set(weeklyData.filter((r) => r.is_closed).map((r) => r.weekday));

  const closedDates = new Set((holidayData ?? []).map((r) => String(r.holiday_date)));

  return { closedWeekdays, closedDates };
}

/** Used by the staff settings page — full editable rows, not just the closed set. */
export async function listWeeklyClosures(): Promise<WeeklyClosureRow[]> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("clinic_weekly_closures")
    .select("weekday, is_closed")
    .order("weekday", { ascending: true });
  return (data ?? []).map((r) => ({ weekday: r.weekday, isClosed: r.is_closed }));
}

export async function listHolidays(): Promise<HolidayRow[]> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("clinic_holidays")
    .select("id, holiday_date, label")
    .order("holiday_date", { ascending: true });
  return (data ?? []).map((r) => ({ id: r.id, date: r.holiday_date, label: r.label }));
}

/** Replaces the full weekly closure set — body is the list of weekdays (0-6) that should be closed. */
export async function setWeeklyClosures(closedWeekdays: number[]): Promise<void> {
  const supabase = createServiceClient();
  const closedSet = new Set(closedWeekdays);
  const rows = Array.from({ length: 7 }, (_, weekday) => ({
    weekday,
    is_closed: closedSet.has(weekday),
  }));
  await supabase.from("clinic_weekly_closures").upsert(rows, { onConflict: "weekday" });
}

export async function addHoliday(date: string, label: string | null): Promise<HolidayRow> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("clinic_holidays")
    .upsert({ holiday_date: date, label }, { onConflict: "holiday_date" })
    .select("id, holiday_date, label")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "failed to add holiday");
  }

  return { id: data.id, date: data.holiday_date, label: data.label };
}

export async function removeHoliday(id: string): Promise<void> {
  const supabase = createServiceClient();
  await supabase.from("clinic_holidays").delete().eq("id", id);
}
