import { NextRequest, NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth/requireStaffApi";
import { listWeeklyClosures, setWeeklyClosures } from "@/lib/clinic/closures";

export async function GET(req: NextRequest) {
  const session = await requireStaffSession(req);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const weeklyClosures = await listWeeklyClosures();
  return NextResponse.json({ weeklyClosures });
}

export async function PUT(req: NextRequest) {
  const session = await requireStaffSession(req);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const closedWeekdays: number[] = Array.isArray(body.closedWeekdays)
    ? body.closedWeekdays.filter((n: unknown) => typeof n === "number" && n >= 0 && n <= 6)
    : [];

  await setWeeklyClosures(closedWeekdays);
  return NextResponse.json({ ok: true });
}
