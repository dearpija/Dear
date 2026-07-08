import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getClosureConfig } from "@/lib/clinic/closures";
import { generateDaySlots, isDateBookable } from "@/lib/time/slots";

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date");
  if (!date) {
    return NextResponse.json({ error: "missing date" }, { status: 400 });
  }

  const closures = await getClosureConfig();
  if (!isDateBookable(date, closures)) {
    return NextResponse.json({ date, bookable: false, slots: [] });
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("appointments")
    .select("appointment_time")
    .eq("appointment_date", date)
    .eq("status", "confirmed");

  if (error) {
    return NextResponse.json({ error: "failed to load availability" }, { status: 500 });
  }

  const takenTimes = new Set((data ?? []).map((row) => String(row.appointment_time).slice(0, 5)));
  const slots = generateDaySlots().map((time) => ({
    time,
    taken: takenTimes.has(time),
  }));

  return NextResponse.json({ date, bookable: true, slots });
}
