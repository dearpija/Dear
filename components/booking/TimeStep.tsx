"use client";

import { useEffect, useState } from "react";
import { formatThaiDate } from "@/lib/time/format";

interface SlotInfo {
  time: string;
  taken: boolean;
}

interface Availability {
  date: string;
  slots: SlotInfo[] | null;
  error: string | null;
}

export function TimeStep({
  date,
  time,
  onSelect,
  onBack,
  onNext,
}: {
  date: string;
  time: string | null;
  onSelect: (t: string) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [availability, setAvailability] = useState<Availability>({
    date: "",
    slots: null,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/appointments/availability?date=${date}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (!data.bookable) {
          setAvailability({
            date,
            slots: [],
            error: "วันที่นี้ไม่สามารถจองได้แล้ว กรุณาเลือกวันที่ใหม่",
          });
        } else {
          setAvailability({ date, slots: data.slots, error: null });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAvailability({ date, slots: [], error: "โหลดข้อมูลช่วงเวลาไม่สำเร็จ กรุณาลองใหม่" });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [date]);

  const loading = availability.date !== date;

  if (loading || availability.slots === null) {
    return <div className="loading">กำลังตรวจสอบคิวว่าง...</div>;
  }

  const { slots, error } = availability;

  return (
    <>
      <h2 className="panel-title">เวลาไหนสะดวก</h2>
      <p className="panel-hint">
        {formatThaiDate(date)} — ช่องที่ขีดฆ่าถูกจองแล้ว
      </p>
      {error && <div className="error-box">{error}</div>}
      <div className="time-grid">
        {slots.map(({ time: t, taken }) => (
          <button
            key={t}
            type="button"
            className={`slot ${taken ? "taken" : time === t ? "selected" : ""}`}
            disabled={taken}
            onClick={() => onSelect(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="actions">
        <button className="btn ghost" type="button" onClick={onBack}>
          ย้อนกลับ
        </button>
        <button className="btn primary" type="button" disabled={!time} onClick={onNext}>
          ถัดไป
        </button>
      </div>
    </>
  );
}
