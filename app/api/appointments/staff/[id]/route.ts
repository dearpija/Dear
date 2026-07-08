import { NextRequest, NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth/requireStaffApi";
import { cancelAppointment, rescheduleAppointment } from "@/lib/appointments/manage";
import { getRequestMeta, writeAccessLog } from "@/lib/access-log";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireStaffSession(req);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const { date, time } = body as { date?: string; time?: string };
  if (!date || !time) {
    return NextResponse.json({ error: "invalid request" }, { status: 400 });
  }

  const result = await rescheduleAppointment(id, date, time);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, conflict: result.conflict },
      { status: result.conflict ? 409 : 400 },
    );
  }

  const { ip, userAgent } = getRequestMeta(req);
  await writeAccessLog({
    staffUserId: session.staffUserId,
    eventType: "reschedule_appointment",
    ipAddress: ip,
    userAgent,
    detail: { appointmentId: id, date, time },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireStaffSession(req);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const result = await cancelAppointment(id);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const { ip, userAgent } = getRequestMeta(req);
  await writeAccessLog({
    staffUserId: session.staffUserId,
    eventType: "cancel_appointment",
    ipAddress: ip,
    userAgent,
    detail: { appointmentId: id },
  });

  return NextResponse.json({ ok: true });
}
