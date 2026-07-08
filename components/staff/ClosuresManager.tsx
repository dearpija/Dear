"use client";

import { useState } from "react";
import { DOW_SHORT_TH } from "@/lib/time/format";

interface WeeklyClosure {
  weekday: number;
  isClosed: boolean;
}

interface Holiday {
  id: string;
  date: string;
  label: string | null;
}

export function ClosuresManager({
  initialWeeklyClosures,
  initialHolidays,
}: {
  initialWeeklyClosures: WeeklyClosure[];
  initialHolidays: Holiday[];
}) {
  const [weeklyClosures, setWeeklyClosures] = useState(initialWeeklyClosures);
  const [holidays, setHolidays] = useState(initialHolidays);
  const [savingWeekly, setSavingWeekly] = useState(false);
  const [weeklyStatus, setWeeklyStatus] = useState<string | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [addingHoliday, setAddingHoliday] = useState(false);
  const [holidayError, setHolidayError] = useState<string | null>(null);

  function toggleWeekday(weekday: number) {
    setWeeklyClosures((prev) =>
      prev.map((w) => (w.weekday === weekday ? { ...w, isClosed: !w.isClosed } : w)),
    );
  }

  async function saveWeeklyClosures() {
    setSavingWeekly(true);
    setWeeklyStatus(null);
    try {
      const closedWeekdays = weeklyClosures.filter((w) => w.isClosed).map((w) => w.weekday);
      const res = await fetch("/api/clinic/closures", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ closedWeekdays }),
      });
      setWeeklyStatus(res.ok ? "บันทึกแล้ว" : "บันทึกไม่สำเร็จ กรุณาลองใหม่");
    } catch {
      setWeeklyStatus("บันทึกไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setSavingWeekly(false);
    }
  }

  async function handleAddHoliday() {
    if (!newDate) return;
    setAddingHoliday(true);
    setHolidayError(null);
    try {
      const res = await fetch("/api/clinic/closures/holidays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: newDate, label: newLabel }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setHolidayError(data.error ?? "เพิ่มไม่สำเร็จ");
        return;
      }
      setHolidays((prev) => [...prev, data.holiday].sort((a, b) => a.date.localeCompare(b.date)));
      setNewDate("");
      setNewLabel("");
    } catch {
      setHolidayError("เพิ่มไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setAddingHoliday(false);
    }
  }

  async function handleRemoveHoliday(id: string) {
    setHolidays((prev) => prev.filter((h) => h.id !== id));
    await fetch(`/api/clinic/closures/holidays?id=${id}`, { method: "DELETE" }).catch(() => {});
  }

  return (
    <>
      <h2 className="panel-title">วันปิดคลินิกประจำสัปดาห์</h2>
      <p className="panel-hint">เลือกวันที่คลินิกปิดตามปกติ</p>
      <div className="radio-row" style={{ flexWrap: "wrap" }}>
        {weeklyClosures.map((w) => (
          <button
            key={w.weekday}
            type="button"
            className={`radio-card ${w.isClosed ? "selected" : ""}`}
            onClick={() => toggleWeekday(w.weekday)}
            style={{ flex: "0 0 auto", minWidth: 60 }}
          >
            {DOW_SHORT_TH[w.weekday]}
          </button>
        ))}
      </div>
      <div className="actions" style={{ justifyContent: "flex-end", alignItems: "center", gap: 12 }}>
        {weeklyStatus && (
          <span className="panel-hint" style={{ margin: 0 }}>
            {weeklyStatus}
          </span>
        )}
        <button className="btn primary" type="button" onClick={saveWeeklyClosures} disabled={savingWeekly}>
          {savingWeekly ? "กำลังบันทึก..." : "บันทึก"}
        </button>
      </div>

      <h2 className="panel-title" style={{ marginTop: 32 }}>
        วันหยุดพิเศษ (วันที่เฉพาะ)
      </h2>
      <p className="panel-hint">เพิ่มวันหยุดนอกเหนือจากวันปิดประจำสัปดาห์ เช่น วันหยุดนักขัตฤกษ์</p>
      {holidayError && <div className="error-box">{holidayError}</div>}
      <div className="staff-filters">
        <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
        <input
          type="text"
          placeholder="หมายเหตุ (ถ้ามี) เช่น วันสงกรานต์"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          style={{ minWidth: 200 }}
        />
        <button
          className="btn primary"
          type="button"
          onClick={handleAddHoliday}
          disabled={!newDate || addingHoliday}
        >
          {addingHoliday ? "กำลังเพิ่ม..." : "เพิ่มวันหยุด"}
        </button>
      </div>
      {holidays.length === 0 ? (
        <p className="panel-hint">ยังไม่มีวันหยุดพิเศษ</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="staff-table">
            <thead>
              <tr>
                <th>วันที่</th>
                <th>หมายเหตุ</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {holidays.map((h) => (
                <tr key={h.id}>
                  <td>{h.date}</td>
                  <td>{h.label || "—"}</td>
                  <td>
                    <button className="btn ghost" type="button" onClick={() => handleRemoveHoliday(h.id)}>
                      ลบ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
