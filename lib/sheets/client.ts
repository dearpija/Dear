import { google } from "googleapis";
import { createServiceClient } from "@/lib/supabase/server";
import { decryptField } from "@/lib/crypto/field-encryption";
import { SERVICE_LABELS, PATIENT_TYPE_LABELS, type Service, type PatientType } from "@/lib/types";

export interface AppointmentSheetRecord {
  id: string;
  date: string;
  time: string;
  service: Service;
  name: string;
  patientType: PatientType;
  symptoms: string;
  queueNumber: string;
  bookedAt: string;
}

// The clinic's spreadsheet already has a hand-maintained per-day queue grid (separate tab per
// clinic day, merged cells, walk-in tracking) that our booking data must never overwrite.
// Instead, sync appends to its own dedicated tab as a simple flat log.
const SHEET_TAB_NAME = "บันทึกอัตโนมัติ";
const HEADER_ROW = [
  "วันที่",
  "เวลา",
  "หมายเลขคิว",
  "ชื่อผู้จอง",
  "บริการ",
  "ประเภทคนไข้",
  "อาการ",
  "เวลาที่จอง",
];

function getSheetsClient() {
  const keyB64 = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64;
  if (!keyB64) {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_KEY_BASE64 is not set");
  }
  const credentials = JSON.parse(Buffer.from(keyB64, "base64").toString("utf8"));
  const auth = new google.auth.JWT({
    email: credentials.client_email,
    key: credentials.private_key,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return google.sheets({ version: "v4", auth });
}

async function ensureLogSheetExists(
  sheets: ReturnType<typeof getSheetsClient>,
  spreadsheetId: string,
): Promise<void> {
  const meta = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "sheets.properties.title",
  });
  const exists = meta.data.sheets?.some((s) => s.properties?.title === SHEET_TAB_NAME);

  if (!exists) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [{ addSheet: { properties: { title: SHEET_TAB_NAME } } }],
      },
    });
  }

  // Always (re)write the header row so a column-set change (like removing phone) stays in
  // sync even for a tab created by an older version of this code.
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `'${SHEET_TAB_NAME}'!A1:H1`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [HEADER_ROW] },
  });
}

function recordToRow(r: AppointmentSheetRecord): (string | number)[] {
  return [
    r.date,
    r.time,
    r.queueNumber,
    r.name,
    SERVICE_LABELS[r.service],
    PATIENT_TYPE_LABELS[r.patientType],
    r.symptoms,
    r.bookedAt,
  ];
}

/** Appends one row for a freshly booked appointment. Never throws to the caller in a way that
 * should block the booking response — failures are recorded on the row itself. */
export async function syncAppointmentToSheet(record: AppointmentSheetRecord): Promise<void> {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  if (!sheetId) return; // sheets sync not configured; booking still succeeds

  const supabase = createServiceClient();
  try {
    const sheets = getSheetsClient();
    await ensureLogSheetExists(sheets, sheetId);
    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: `'${SHEET_TAB_NAME}'!A:H`,
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [recordToRow(record)] },
    });
    await supabase
      .from("appointments")
      .update({ sheets_synced_at: new Date().toISOString(), sheets_sync_error: null })
      .eq("id", record.id);
  } catch (err) {
    await supabase
      .from("appointments")
      .update({ sheets_sync_error: err instanceof Error ? err.message : String(err) })
      .eq("id", record.id);
  }
}

/** Re-syncs every appointment that hasn't successfully synced yet. Used by the manual
 * staff "sync" button and the Vercel Cron safety net. */
export async function resyncPendingAppointments(): Promise<{ synced: number; failed: number }> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("appointments")
    .select(
      "id, appointment_date, appointment_time, service, patient_name, patient_type, symptoms_enc, queue_number, created_at",
    )
    .is("sheets_synced_at", null)
    .order("appointment_date", { ascending: true })
    .order("appointment_time", { ascending: true });

  if (error || !data) return { synced: 0, failed: 0 };

  let synced = 0;
  let failed = 0;
  for (const row of data) {
    try {
      await syncAppointmentToSheet({
        id: row.id,
        date: row.appointment_date,
        time: String(row.appointment_time).slice(0, 5),
        service: row.service as Service,
        name: row.patient_name,
        patientType: row.patient_type as PatientType,
        symptoms: row.symptoms_enc ? decryptField(row.symptoms_enc) : "",
        queueNumber: row.queue_number,
        bookedAt: row.created_at,
      });
      synced++;
    } catch {
      failed++;
    }
  }
  return { synced, failed };
}
