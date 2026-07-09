import Link from "next/link";

export const metadata = {
  title: "จัดการนัดหมาย — คลินิกกระดูกและข้อ นพ.พลัฏฐ์",
};

export default function ManageLookupPage() {
  return (
    <div className="wrap">
      <div className="clinic-head">
        <div>
          <div className="clinic-name">จัดการนัดหมายของท่าน</div>
          <div className="clinic-sub">คลินิกกระดูกและข้อ นพ.พลัฏฐ์</div>
        </div>
      </div>
      <div className="panel">
        <h2 className="panel-title">ใช้ลิงก์จากบัตรคิวของท่าน</h2>
        <p className="panel-hint">
          เมื่อจองนัดหมายสำเร็จ ระบบจะแสดงลิงก์ &quot;จัดการนัดหมายนี้&quot; ไว้ในหน้าบัตรคิว
          กรุณาใช้ลิงก์นั้นเพื่อยกเลิกหรือเปลี่ยนวันเวลานัดหมาย
        </p>
        <p className="panel-hint">
          หากลิงก์หาย กรุณาติดต่อเจ้าหน้าที่คลินิกโดยตรงเพื่อขอความช่วยเหลือ
        </p>
        <div className="actions">
          <span></span>
          <Link href="/" className="btn primary" style={{ display: "inline-block" }}>
            กลับไปหน้าจองคิว
          </Link>
        </div>
      </div>
    </div>
  );
}
