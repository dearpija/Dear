"use client";

import { useEffect, useState } from "react";
import { DOW_SHORT_TH, dayOfWeek } from "@/lib/time/format";
import type { BookableDate } from "@/lib/time/slots";

export function DateStep({
  date,
  onSelect,
  onBack,
  onNext,
}: {
  date: string | null;
  onSelect: (d: string) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [days, setDays] = useState<BookableDate[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/appointments/bookable-dates")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setDays(data.dates);
      })
      .catch(() => {
        if (!cancelled) setError("โหลดข้อมูลวันที่ไม่สำเร็จ กรุณาลองใหม่");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <>
        <div className="error-box">{error}</div>
        <div className="actions">
          <button className="btn ghost" type="button" onClick={onBack}>
            ย้อนกลับ
          </button>
          <span></span>
        </div>
      </>
    );
  }

  if (!days) {
    return <div className="loading">กำลังโหลดวันที่ว่าง...</div>;
  }

  const leadCells = days.length ? dayOfWeek(days[0].date) : 0;

  return (
    <>
      <h2 className="panel-title">เลือกวันที่สะดวก</h2>
      <p className="panel-hint">จองล่วงหน้าได้สูงสุด 30 วัน (คลินิกปิดบางวันตามปกติ)</p>
      <div className="cal-grid">
        {DOW_SHORT_TH.map((d) => (
          <div className="dow" key={d}>
            {d}
          </div>
        ))}
        {Array.from({ length: leadCells }).map((_, i) => (
          <div className="date-cell empty" key={`empty-${i}`}></div>
        ))}
        {days.map(({ date: d, bookable }) => {
          const dayNum = Number(d.slice(-2));
          return (
            <button
              key={d}
              type="button"
              className={`date-cell ${date === d ? "selected" : ""}`}
              disabled={!bookable}
              onClick={() => onSelect(d)}
            >
              <div className="d-num">{dayNum}</div>
            </button>
          );
        })}
      </div>
      <div className="actions">
        <button className="btn ghost" type="button" onClick={onBack}>
          ย้อนกลับ
        </button>
        <button className="btn primary" type="button" disabled={!date} onClick={onNext}>
          ถัดไป
        </button>
      </div>
    </>
  );
}
