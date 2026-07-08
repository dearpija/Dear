"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { generateDaySlots } from "@/lib/time/slots";

type Mode = "idle" | "reschedule" | "cancel-confirm";

const SLOTS = generateDaySlots();

export function AppointmentRowActions({
  id,
  date,
  time,
}: {
  id: string;
  date: string;
  time: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("idle");
  const [newDate, setNewDate] = useState(date);
  const [newTime, setNewTime] = useState(time);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleCancel() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/appointments/staff/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "ยกเลิกไม่สำเร็จ");
        setSubmitting(false);
        return;
      }
      router.refresh();
    } catch {
      setError("เชื่อมต่อไม่สำเร็จ");
      setSubmitting(false);
    }
  }

  async function handleReschedule() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/appointments/staff/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: newDate, time: newTime }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "เปลี่ยนแปลงไม่สำเร็จ");
        setSubmitting(false);
        return;
      }
      setMode("idle");
      router.refresh();
    } catch {
      setError("เชื่อมต่อไม่สำเร็จ");
      setSubmitting(false);
    }
  }

  if (mode === "reschedule") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 160 }}>
        {error && <span style={{ color: "var(--rust)", fontSize: 12 }}>{error}</span>}
        <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
        <select value={newTime} onChange={(e) => setNewTime(e.target.value)}>
          {SLOTS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <div style={{ display: "flex", gap: 6 }}>
          <button className="btn ghost" type="button" onClick={() => setMode("idle")} disabled={submitting}>
            ยกเลิก
          </button>
          <button className="btn primary" type="button" onClick={handleReschedule} disabled={submitting}>
            {submitting ? "กำลังบันทึก..." : "บันทึก"}
          </button>
        </div>
      </div>
    );
  }

  if (mode === "cancel-confirm") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 140 }}>
        {error && <span style={{ color: "var(--rust)", fontSize: 12 }}>{error}</span>}
        <span style={{ fontSize: 12 }}>ยืนยันยกเลิก?</span>
        <div style={{ display: "flex", gap: 6 }}>
          <button className="btn ghost" type="button" onClick={() => setMode("idle")} disabled={submitting}>
            ไม่
          </button>
          <button className="btn primary" type="button" onClick={handleCancel} disabled={submitting}>
            {submitting ? "..." : "ยืนยัน"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", gap: 6 }}>
      <button className="btn ghost" type="button" onClick={() => setMode("reschedule")}>
        แก้ไข
      </button>
      <button className="btn ghost" type="button" onClick={() => setMode("cancel-confirm")}>
        ยกเลิก
      </button>
    </div>
  );
}
