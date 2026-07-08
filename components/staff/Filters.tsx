export function Filters({
  date,
  patientType,
  status,
}: {
  date: string;
  patientType: string;
  status: string;
}) {
  return (
    <form method="get" className="staff-filters">
      <input type="date" name="date" defaultValue={date} />
      <select name="patientType" defaultValue={patientType}>
        <option value="">ทุกประเภท</option>
        <option value="new">คนไข้ใหม่</option>
        <option value="returning">คนไข้เก่า</option>
      </select>
      <select name="status" defaultValue={status}>
        <option value="">ทุกสถานะ</option>
        <option value="confirmed">ยืนยันแล้ว</option>
        <option value="cancelled">ยกเลิกแล้ว</option>
      </select>
      <button className="btn ghost" type="submit">
        กรอง
      </button>
      {(date || patientType || status) && (
        <a className="btn ghost" href="/staff">
          ล้างตัวกรอง
        </a>
      )}
    </form>
  );
}
