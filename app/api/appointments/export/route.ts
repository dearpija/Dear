import { NextRequest, NextResponse } from "next/server";
import { requireStaffSession } from "@/lib/auth/requireStaffApi";
import { createServiceClient } from "@/lib/supabase/server";
import { decryptField } from "@/lib/crypto/field-encryption";
import { buildCsv } from "@/lib/csv/build";
import { getRequestMeta, writeAccessLog } from "@/lib/access-log";
import { PATIENT_TYPE_LABELS, SERVICE_LABELS, type PatientType, type Service } from "@/lib/types";

export async function GET(req: NextRequest) {
  const session = await requireStaffSession(req);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const date = req.nextUrl.searchParams.get("date");
  const patientType = req.nextUrl.searchParams.get("patientType");
  const status = req.nextUrl.searchParams.get("status");

  const supabase = createServiceClient();
  let query = supabase
    .from("appointments")
    .select(
      "appointment_date, appointment_time, service, patient_name, patient_phone_enc, patient_type, symptoms_enc, queue_number, created_at, status",
    )
    .order("appointment_date", { ascending: true })
    .order("appointment_time", { ascending: true });

  if (date) query = query.eq("appointment_date", date);
  if (patientType === "new" || patientType === "returning") {
    query = query.eq("patient_type", patientType);
  }
  if (status === "confirmed" || status === "cancelled") {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error || !data) {
    return NextResponse.json({ error: "export failed" }, { status: 500 });
  }

  const rows: (string | number)[][] = [
    ["วันที่", "เวลา", "หมายเลขคิว", "ชื่อผู้จอง", "เบอร์โทร", "บริการ", "ประเภทคนไข้", "อาการ", "สถานะ", "เวลาที่จอง"],
    ...data.map((r) => [
      r.appointment_date,
      String(r.appointment_time).slice(0, 5),
      r.queue_number,
      r.patient_name,
      decryptField(r.patient_phone_enc),
      SERVICE_LABELS[r.service as Service],
      PATIENT_TYPE_LABELS[r.patient_type as PatientType],
      r.symptoms_enc ? decryptField(r.symptoms_enc) : "",
      r.status === "cancelled" ? "ยกเลิกแล้ว" : "ยืนยันแล้ว",
      r.created_at,
    ]),
  ];

  const { ip, userAgent } = getRequestMeta(req);
  await writeAccessLog({
    staffUserId: session.staffUserId,
    eventType: "export_csv",
    ipAddress: ip,
    userAgent,
    detail: { date, patientType, status },
  });

  const csv = buildCsv(rows);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="appointments-palad-clinic.csv"',
    },
  });
}
