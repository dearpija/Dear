import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { encryptField } from "@/lib/crypto/field-encryption";
import { getClosureConfig } from "@/lib/clinic/closures";
import { generateDaySlots, isDateBookable, isValidSlotTime } from "@/lib/time/slots";
import type { BookingRequest } from "@/lib/types";
import { syncAppointmentToSheet } from "@/lib/sheets/client";
import { getRequestMeta } from "@/lib/access-log";
import { checkBookingRateLimit } from "@/lib/rate-limit";

function queueNumberForTime(time: string): string {
  const idx = generateDaySlots().indexOf(time);
  const n = idx >= 0 ? idx + 1 : 0;
  return "Q" + String(n).padStart(2, "0");
}

export async function POST(req: NextRequest) {
  let body: BookingRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }

  const { ip } = getRequestMeta(req);
  const withinRateLimit = await checkBookingRateLimit(ip);
  if (!withinRateLimit) {
    return NextResponse.json(
      { error: "มีการจองจากอุปกรณ์นี้บ่อยเกินไป กรุณาลองใหม่อีกครั้งในอีกสักครู่" },
      { status: 429 },
    );
  }

  const { service, date, time, name, patientType, symptoms, pdpaConsent } = body;

  if (service !== "new_consult" && service !== "follow_up") {
    return NextResponse.json({ error: "invalid service" }, { status: 400 });
  }
  const closures = await getClosureConfig();
  if (!date || !isDateBookable(date, closures)) {
    return NextResponse.json({ error: "วันที่เลือกไม่สามารถจองได้แล้ว กรุณาเลือกวันที่ใหม่" }, { status: 400 });
  }
  if (!time || !isValidSlotTime(time)) {
    return NextResponse.json({ error: "invalid time slot" }, { status: 400 });
  }
  if (!name || !name.trim()) {
    return NextResponse.json({ error: "กรุณากรอกชื่อ-นามสกุล" }, { status: 400 });
  }
  if (patientType !== "new" && patientType !== "returning") {
    return NextResponse.json({ error: "กรุณาเลือกประเภทคนไข้" }, { status: 400 });
  }
  if (pdpaConsent !== true) {
    return NextResponse.json({ error: "กรุณายินยอมให้เก็บข้อมูลก่อนยืนยันนัดหมาย" }, { status: 400 });
  }

  const queueNumber = queueNumberForTime(time);
  const nowIso = new Date().toISOString();

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("appointments")
    .insert({
      appointment_date: date,
      appointment_time: time,
      service,
      patient_name: name.trim(),
      patient_type: patientType,
      symptoms_enc: symptoms?.trim() ? encryptField(symptoms.trim()) : null,
      queue_number: queueNumber,
      pdpa_consent: true,
      pdpa_consent_at: nowIso,
    })
    .select("id, queue_number, manage_token")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "ขออภัย ช่วงเวลานี้เพิ่งถูกจองไปแล้วโดยผู้ใช้อื่น กรุณาเลือกเวลาใหม่", conflict: true },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: "บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" }, { status: 500 });
  }

  // Best-effort Google Sheets sync — never blocks or fails the booking response.
  syncAppointmentToSheet({
    id: data.id,
    date,
    time,
    service,
    name: name.trim(),
    patientType,
    symptoms: symptoms?.trim() ?? "",
    queueNumber: data.queue_number,
    bookedAt: nowIso,
  }).catch(() => {
    /* logged inside syncAppointmentToSheet via sheets_sync_error column */
  });

  return NextResponse.json({
    queueNumber: data.queue_number,
    service,
    date,
    time,
    name: name.trim(),
    manageToken: data.manage_token,
  });
}
