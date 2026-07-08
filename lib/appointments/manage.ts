import { DateTime } from "luxon";
import { createServiceClient } from "@/lib/supabase/server";
import { decryptField } from "@/lib/crypto/field-encryption";
import { getClosureConfig } from "@/lib/clinic/closures";
import { isDateBookable, isValidSlotTime, TIMEZONE } from "@/lib/time/slots";
import { normalizePhone, type ManagedAppointment, type PatientType, type Service } from "@/lib/types";

interface AppointmentRow {
  id: string;
  manage_token: string;
  queue_number: string;
  service: string;
  appointment_date: string;
  appointment_time: string;
  patient_name: string;
  patient_phone_enc: string;
  patient_type: string;
  symptoms_enc: string | null;
  status: string;
}

function rowToManaged(row: AppointmentRow): ManagedAppointment {
  return {
    manageToken: row.manage_token,
    queueNumber: row.queue_number,
    service: row.service as Service,
    date: row.appointment_date,
    time: row.appointment_time.slice(0, 5),
    name: row.patient_name,
    phone: decryptField(row.patient_phone_enc),
    patientType: row.patient_type as PatientType,
    symptoms: row.symptoms_enc ? decryptField(row.symptoms_enc) : "",
    status: row.status as "confirmed" | "cancelled",
  };
}

const ROW_COLUMNS =
  "id, manage_token, queue_number, service, appointment_date, appointment_time, patient_name, patient_phone_enc, patient_type, symptoms_enc, status";

export async function getAppointmentByToken(token: string): Promise<ManagedAppointment | null> {
  const supabase = createServiceClient();
  const { data } = await supabase.from("appointments").select(ROW_COLUMNS).eq("manage_token", token).maybeSingle();
  return data ? rowToManaged(data as AppointmentRow) : null;
}

/** Resolves a public manage_token to the internal row id, for use with cancelAppointment/
 * rescheduleAppointment which operate by id (shared with the staff-gated routes). */
export async function getIdByToken(token: string): Promise<string | null> {
  const supabase = createServiceClient();
  const { data } = await supabase.from("appointments").select("id").eq("manage_token", token).maybeSingle();
  return data?.id ?? null;
}

export async function getAppointmentById(id: string): Promise<ManagedAppointment | null> {
  const supabase = createServiceClient();
  const { data } = await supabase.from("appointments").select(ROW_COLUMNS).eq("id", id).maybeSingle();
  return data ? rowToManaged(data as AppointmentRow) : null;
}

export async function findAppointmentsByPhoneAndQueue(
  phone: string,
  queueNumber: string,
): Promise<ManagedAppointment[]> {
  const cleanPhone = normalizePhone(phone);
  const today = DateTime.now().setZone(TIMEZONE).toISODate();

  const supabase = createServiceClient();
  const { data } = await supabase
    .from("appointments")
    .select(ROW_COLUMNS)
    .eq("queue_number", queueNumber)
    .eq("status", "confirmed")
    .gte("appointment_date", today ?? "1970-01-01")
    .order("appointment_date", { ascending: true });

  return ((data as AppointmentRow[]) ?? [])
    .map(rowToManaged)
    .filter((a) => normalizePhone(a.phone) === cleanPhone);
}

export type CancelResult = { ok: true } | { ok: false; error: string };

export async function cancelAppointment(id: string): Promise<CancelResult> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("appointments")
    .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "confirmed")
    .select("id")
    .maybeSingle();

  if (error) return { ok: false, error: "ยกเลิกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" };
  if (!data) return { ok: false, error: "นัดหมายนี้ถูกยกเลิกไปแล้ว หรือไม่พบนัดหมาย" };
  return { ok: true };
}

export type RescheduleResult = { ok: true } | { ok: false; conflict?: boolean; error: string };

export async function rescheduleAppointment(
  id: string,
  date: string,
  time: string,
): Promise<RescheduleResult> {
  if (!isValidSlotTime(time)) {
    return { ok: false, error: "ช่วงเวลาที่เลือกไม่ถูกต้อง" };
  }

  const closures = await getClosureConfig();
  if (!isDateBookable(date, closures)) {
    return { ok: false, error: "วันที่เลือกไม่สามารถจองได้แล้ว กรุณาเลือกวันที่ใหม่" };
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("appointments")
    .update({ appointment_date: date, appointment_time: time })
    .eq("id", id)
    .eq("status", "confirmed");

  if (error) {
    if (error.code === "23505") {
      return { ok: false, conflict: true, error: "ขออภัย ช่วงเวลานี้ถูกจองไปแล้ว กรุณาเลือกเวลาใหม่" };
    }
    return { ok: false, error: "เปลี่ยนแปลงนัดหมายไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" };
  }

  return { ok: true };
}
