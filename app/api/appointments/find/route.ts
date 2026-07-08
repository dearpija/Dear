import { NextRequest, NextResponse } from "next/server";
import { findAppointmentsByPhoneAndQueue } from "@/lib/appointments/manage";
import { isValidPhone } from "@/lib/types";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { phone, queueNumber } = body as { phone?: string; queueNumber?: string };

  if (!phone || !isValidPhone(phone) || !queueNumber) {
    return NextResponse.json({ error: "กรุณากรอกเบอร์โทรและหมายเลขคิวให้ถูกต้อง" }, { status: 400 });
  }

  const matches = await findAppointmentsByPhoneAndQueue(phone, queueNumber.toUpperCase());

  return NextResponse.json({
    matches: matches.map((m) => ({
      manageToken: m.manageToken,
      date: m.date,
      time: m.time,
      service: m.service,
      queueNumber: m.queueNumber,
    })),
  });
}
