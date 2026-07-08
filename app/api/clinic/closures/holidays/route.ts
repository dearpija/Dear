import { NextRequest, NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth/requireStaffApi";
import { addHoliday, listHolidays, removeHoliday } from "@/lib/clinic/closures";

export async function GET(req: NextRequest) {
  const session = await requireStaffSession(req);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const holidays = await listHolidays();
  return NextResponse.json({ holidays });
}

export async function POST(req: NextRequest) {
  const session = await requireStaffSession(req);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const { date, label } = body as { date?: string; label?: string };
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "invalid date" }, { status: 400 });
  }

  try {
    const holiday = await addHoliday(date, label?.trim() || null);
    return NextResponse.json({ holiday });
  } catch {
    return NextResponse.json({ error: "เพิ่มวันหยุดไม่สำเร็จ" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await requireStaffSession(req);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "missing id" }, { status: 400 });
  }

  await removeHoliday(id);
  return NextResponse.json({ ok: true });
}
