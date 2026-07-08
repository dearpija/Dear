"use client";

import Link from "next/link";

export function ConsentStep({
  consent,
  onChangeConsent,
  onBack,
  onSubmit,
  submitting,
  error,
}: {
  consent: boolean;
  onChangeConsent: (v: boolean) => void;
  onBack: () => void;
  onSubmit: () => void;
  submitting: boolean;
  error: string | null;
}) {
  return (
    <>
      {error && <div className="error-box">{error}</div>}
      <h2 className="panel-title">ความยินยอมในการเก็บข้อมูล</h2>
      <p className="panel-hint">กรุณาอ่านและยินยอมก่อนยืนยันนัดหมาย</p>
      <div className="consent-box">
        คลินิกจะเก็บและใช้ข้อมูลส่วนบุคคลและข้อมูลสุขภาพของท่าน (ชื่อ เบอร์โทร ประเภทคนไข้
        อาการที่ระบุ) เพื่อวัตถุประสงค์ในการนัดหมายและติดต่อเกี่ยวกับการเข้ารับบริการที่คลินิกเท่านั้น
        โดยข้อมูลจะถูกเข้ารหัสและจำกัดการเข้าถึงเฉพาะเจ้าหน้าที่ที่เกี่ยวข้อง อ่านรายละเอียดเพิ่มเติมได้ที่{" "}
        <Link href="/privacy" target="_blank">
          นโยบายความเป็นส่วนตัว
        </Link>
      </div>
      <label className="consent-check">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => onChangeConsent(e.target.checked)}
        />
        <span>
          ข้าพเจ้ายินยอมให้คลินิกเก็บและใช้ข้อมูลส่วนบุคคล/ข้อมูลสุขภาพของข้าพเจ้าตามที่ระบุข้างต้น
        </span>
      </label>
      <div className="actions">
        <button className="btn ghost" type="button" onClick={onBack} disabled={submitting}>
          ย้อนกลับ
        </button>
        <button
          className="btn primary"
          type="button"
          onClick={onSubmit}
          disabled={!consent || submitting}
        >
          {submitting ? "กำลังบันทึก..." : "ยืนยันนัดหมาย"}
        </button>
      </div>
    </>
  );
}
