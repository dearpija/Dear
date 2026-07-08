export interface AccessLogRow {
  id: number;
  eventType: string;
  username: string | null;
  ipAddress: string | null;
  occurredAt: string;
}

const EVENT_LABELS: Record<string, string> = {
  login: "เข้าสู่ระบบ",
  login_failed: "เข้าสู่ระบบไม่สำเร็จ",
  view_dashboard: "ดูตารางนัดหมาย",
  export_csv: "ดาวน์โหลด CSV",
  sheets_sync: "sync Google Sheets",
  logout: "ออกจากระบบ",
  cancel_appointment: "ยกเลิกนัดหมาย",
  reschedule_appointment: "เปลี่ยนวันเวลานัดหมาย",
};

export function AccessLogTable({ rows }: { rows: AccessLogRow[] }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="staff-table">
        <thead>
          <tr>
            <th>เวลา</th>
            <th>ผู้ใช้</th>
            <th>เหตุการณ์</th>
            <th>IP</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{new Date(r.occurredAt).toLocaleString("th-TH")}</td>
              <td>{r.username ?? "—"}</td>
              <td>{EVENT_LABELS[r.eventType] ?? r.eventType}</td>
              <td>{r.ipAddress ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
