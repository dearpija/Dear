import { PATIENT_TYPE_LABELS, SERVICE_LABELS, type AppointmentStatus, type PatientType, type Service } from "@/lib/types";
import { formatThaiDate } from "@/lib/time/format";
import { AppointmentRowActions } from "./AppointmentRowActions";

export interface AppointmentRow {
  id: string;
  date: string;
  time: string;
  service: Service;
  name: string;
  phone: string;
  patientType: PatientType;
  symptoms: string;
  queueNumber: string;
  synced: boolean;
  status: AppointmentStatus;
}

export function AppointmentsTable({ rows }: { rows: AppointmentRow[] }) {
  if (rows.length === 0) {
    return <p className="panel-hint">ไม่พบนัดหมายตามเงื่อนไขที่เลือก</p>;
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table className="staff-table">
        <thead>
          <tr>
            <th>คิว</th>
            <th>วันที่</th>
            <th>เวลา</th>
            <th>บริการ</th>
            <th>ชื่อผู้จอง</th>
            <th>เบอร์โทร</th>
            <th>ประเภท</th>
            <th>อาการ</th>
            <th>สถานะ</th>
            <th>Sheets</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} style={r.status === "cancelled" ? { opacity: 0.5 } : undefined}>
              <td>{r.queueNumber}</td>
              <td>{formatThaiDate(r.date)}</td>
              <td>{r.time}</td>
              <td>{SERVICE_LABELS[r.service]}</td>
              <td>{r.name}</td>
              <td>{r.phone}</td>
              <td>{PATIENT_TYPE_LABELS[r.patientType]}</td>
              <td>{r.symptoms || "—"}</td>
              <td>{r.status === "cancelled" ? "ยกเลิกแล้ว" : "ยืนยันแล้ว"}</td>
              <td>{r.synced ? "✓" : "—"}</td>
              <td>
                {r.status === "confirmed" ? (
                  <AppointmentRowActions id={r.id} date={r.date} time={r.time} />
                ) : (
                  "—"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
