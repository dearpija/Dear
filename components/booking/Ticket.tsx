"use client";

import Link from "next/link";
import { formatThaiDate } from "@/lib/time/format";
import { SERVICE_LABELS, type BookingConfirmation } from "@/lib/types";

export function Ticket({
  confirmation,
  onAgain,
}: {
  confirmation: BookingConfirmation;
  onAgain: () => void;
}) {
  return (
    <>
      <div className="ticket-wrap">
        <div className="ticket">
          <div className="ticket-top">
            <div className="ticket-eyebrow">บัตรคิวนัดหมาย · คลินิกหมอพลัฏฐ์</div>
            <div className="ticket-service">{SERVICE_LABELS[confirmation.service]}</div>
          </div>
          <div className="ticket-perf"></div>
          <div className="ticket-bottom">
            <div className="ticket-num">
              <div className="small">หมายเลขคิว</div>
              <div className="big">{confirmation.queueNumber}</div>
            </div>
            <div className="ticket-detail">
              <div>
                <span className="lbl">ผู้จอง</span> {confirmation.name}
              </div>
              <div>
                <span className="lbl">วันเวลา</span> {formatThaiDate(confirmation.date)} ·{" "}
                {confirmation.time} น.
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="success-note">กรุณามาก่อนเวลานัด 10 นาที และแสดงหมายเลขคิวที่เคาน์เตอร์</p>
      <p className="success-note">
        ต้องการยกเลิกหรือเปลี่ยนวันเวลา?{" "}
        <Link href={`/manage/${confirmation.manageToken}`}>จัดการนัดหมายนี้</Link>
        <br />
        แนะนำให้บันทึกลิงก์นี้ไว้ หากลิงก์หายกรุณาติดต่อเจ้าหน้าที่คลินิกโดยตรง
      </p>
      <button className="again" type="button" onClick={onAgain}>
        จองนัดหมายอีกครั้ง
      </button>
    </>
  );
}
