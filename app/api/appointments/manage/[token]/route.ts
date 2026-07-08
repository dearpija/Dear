import { NextRequest, NextResponse } from "next/server";
import {
  cancelAppointment,
  getAppointmentByToken,
  getIdByToken,
  rescheduleAppointment,
} from "@/lib/appointments/manage";

/**
 * Token-gated (not staff-gated): the manage_token itself is the capability credential,
 * shown only to the patient on their ticket. Anyone with the token can view/cancel/
 * reschedule that one appointment — same trust model as a physical queue ticket.
 */

export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const appt = await getAppointmentByToken(token);
  if (!appt) {
    return NextResponse.json({ error: "ไม่พบนัดหมาย" }, { status: 404 });
  }
  return NextResponse.json({ appointment: appt });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const id = await getIdByToken(token);
  if (!id) {
    return NextResponse.json({ error: "ไม่พบนัดหมาย" }, { status: 404 });
  }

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
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const id = await getIdByToken(token);
  if (!id) {
    return NextResponse.json({ error: "ไม่พบนัดหมาย" }, { status: 404 });
  }

  const result = await cancelAppointment(id);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
