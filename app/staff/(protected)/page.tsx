import { createServiceClient } from "@/lib/supabase/server";
import { decryptField } from "@/lib/crypto/field-encryption";
import { getStaffSession } from "@/lib/auth/getStaffSession";
import { getServerRequestMeta, writeAccessLog } from "@/lib/access-log";
import { AppointmentsTable, type AppointmentRow } from "@/components/staff/AppointmentsTable";
import { AccessLogTable, type AccessLogRow } from "@/components/staff/AccessLogTable";
import { Filters } from "@/components/staff/Filters";
import { SyncButton } from "@/components/staff/SyncButton";
import type { AppointmentStatus, PatientType, Service } from "@/lib/types";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface StaffUserJoin {
  username: string | null;
}

interface RawAccessLogRow {
  id: number;
  event_type: string;
  ip_address: string | null;
  occurred_at: string;
  staff_users: StaffUserJoin | StaffUserJoin[] | null;
}

export default async function StaffDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; patientType?: string; status?: string }>;
}) {
  const params = await searchParams;
  const session = await getStaffSession();
  if (!session) {
    redirect("/staff/login");
  }

  const { ip, userAgent } = await getServerRequestMeta();
  await writeAccessLog({
    staffUserId: session.staffUserId,
    eventType: "view_dashboard",
    ipAddress: ip,
    userAgent,
    detail: { date: params.date ?? null, patientType: params.patientType ?? null },
  });

  const supabase = createServiceClient();

  let query = supabase
    .from("appointments")
    .select(
      "id, appointment_date, appointment_time, service, patient_name, patient_phone_enc, patient_type, symptoms_enc, queue_number, sheets_synced_at, status",
    )
    .order("appointment_date", { ascending: true })
    .order("appointment_time", { ascending: true });

  if (params.date) query = query.eq("appointment_date", params.date);
  if (params.patientType === "new" || params.patientType === "returning") {
    query = query.eq("patient_type", params.patientType);
  }
  if (params.status === "confirmed" || params.status === "cancelled") {
    query = query.eq("status", params.status);
  }

  const { data, error } = await query;

  const rows: AppointmentRow[] = (data ?? []).map((r) => ({
    id: r.id,
    date: r.appointment_date,
    time: String(r.appointment_time).slice(0, 5),
    service: r.service as Service,
    name: r.patient_name,
    phone: decryptField(r.patient_phone_enc),
    patientType: r.patient_type as PatientType,
    symptoms: r.symptoms_enc ? decryptField(r.symptoms_enc) : "",
    queueNumber: r.queue_number,
    synced: !!r.sheets_synced_at,
    status: r.status as AppointmentStatus,
  }));

  const exportParams = new URLSearchParams();
  if (params.date) exportParams.set("date", params.date);
  if (params.patientType) exportParams.set("patientType", params.patientType);
  if (params.status) exportParams.set("status", params.status);
  const exportHref = `/api/appointments/export?${exportParams.toString()}`;

  const { data: logData } = await supabase
    .from("access_log")
    .select("id, event_type, ip_address, occurred_at, staff_users(username)")
    .order("occurred_at", { ascending: false })
    .limit(50);

  const logRows: AccessLogRow[] = ((logData as unknown as RawAccessLogRow[]) ?? []).map((r) => {
    const joined = Array.isArray(r.staff_users) ? r.staff_users[0] : r.staff_users;
    return {
      id: r.id,
      eventType: r.event_type,
      ipAddress: r.ip_address,
      occurredAt: r.occurred_at,
      username: joined?.username ?? null,
    };
  });

  return (
    <>
      <Filters
        date={params.date ?? ""}
        patientType={params.patientType ?? ""}
        status={params.status ?? ""}
      />
      <div className="staff-filters" style={{ justifyContent: "space-between" }}>
        <SyncButton />
        <a className="btn ghost" href={exportHref}>
          ดาวน์โหลด CSV
        </a>
      </div>
      {error ? (
        <div className="error-box">โหลดข้อมูลไม่สำเร็จ</div>
      ) : (
        <AppointmentsTable rows={rows} />
      )}

      <h2 className="panel-title" style={{ marginTop: 32 }}>
        ประวัติการเข้าถึง (Access Log)
      </h2>
      <AccessLogTable rows={logRows} />
    </>
  );
}
