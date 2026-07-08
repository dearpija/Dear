"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DateStep } from "@/components/booking/DateStep";
import { TimeStep } from "@/components/booking/TimeStep";
import { formatThaiDate } from "@/lib/time/format";
import { PATIENT_TYPE_LABELS, SERVICE_LABELS, type ManagedAppointment } from "@/lib/types";

type Mode = "view" | "cancel-confirm" | "reschedule-date" | "reschedule-time";

export function ManageAppointment({
  token,
  initial,
}: {
  token: string;
  initial: ManagedAppointment;
}) {
  const router = useRouter();
  const [appt, setAppt] = useState(initial);
  const [mode, setMode] = useState<Mode>("view");
  const [newDate, setNewDate] = useState<string | null>(null);
  const [newTime, setNewTime] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleCancel() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/appointments/manage/${token}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "ยกเลิกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
        setSubmitting(false);
        return;
      }
      setAppt((a) => ({ ...a, status: "cancelled" }));
      setMode("view");
    } catch {
      setError("เชื่อมต่อไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmReschedule() {
    if (!newDate || !newTime) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/appointments/manage/${token}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: newDate, time: newTime }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "เปลี่ยนแปลงไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
        setMode(data.conflict ? "reschedule-time" : "view");
        setSubmitting(false);
        return;
      }
      setAppt((a) => ({ ...a, date: newDate, time: newTime }));
      setMode("view");
      setNewDate(null);
      setNewTime(null);
      router.refresh();
    } catch {
      setError("เชื่อมต่อไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setSubmitting(false);
    }
  }

  if (appt.status === "cancelled") {
    return (
      <>
        <h2 className="panel-title">นัดหมายนี้ถูกยกเลิกแล้ว</h2>
        <p className="panel-hint">
          หมายเลขคิว {appt.queueNumber} · {formatThaiDate(appt.date)} · {appt.time} น.
        </p>
        <p className="panel-hint">หากต้องการนัดหมายใหม่ กรุณาจองผ่านหน้าแรกของเว็บไซต์</p>
      </>
    );
  }

  if (mode === "reschedule-date") {
    return (
      <DateStep
        date={newDate}
        onSelect={(d) => setNewDate(d)}
        onBack={() => setMode("view")}
        onNext={() => setMode("reschedule-time")}
      />
    );
  }

  if (mode === "reschedule-time" && newDate) {
    return (
      <>
        {error && <div className="error-box">{error}</div>}
        <TimeStep
          date={newDate}
          time={newTime}
          onSelect={(t) => setNewTime(t)}
          onBack={() => setMode("reschedule-date")}
          onNext={handleConfirmReschedule}
        />
      </>
    );
  }

  return (
    <>
      {error && <div className="error-box">{error}</div>}
      <h2 className="panel-title">จัดการนัดหมาย</h2>
      <div className="confirm-row">
        <span className="k">บริการ</span>
        <span className="v">{SERVICE_LABELS[appt.service]}</span>
      </div>
      <div className="confirm-row">
        <span className="k">วันที่</span>
        <span className="v">{formatThaiDate(appt.date)}</span>
      </div>
      <div className="confirm-row">
        <span className="k">เวลา</span>
        <span className="v">{appt.time} น.</span>
      </div>
      <div className="confirm-row">
        <span className="k">หมายเลขคิว</span>
        <span className="v">{appt.queueNumber}</span>
      </div>
      <div className="confirm-row">
        <span className="k">ผู้จอง</span>
        <span className="v">{appt.name}</span>
      </div>
      <div className="confirm-row">
        <span className="k">ประเภทคนไข้</span>
        <span className="v">{PATIENT_TYPE_LABELS[appt.patientType]}</span>
      </div>

      {mode === "cancel-confirm" ? (
        <div className="error-box">
          ยืนยันยกเลิกนัดหมายนี้ใช่หรือไม่? การยกเลิกไม่สามารถย้อนกลับได้
          <div className="actions">
            <button
              className="btn ghost"
              type="button"
              onClick={() => setMode("view")}
              disabled={submitting}
            >
              ไม่ยกเลิก
            </button>
            <button className="btn primary" type="button" onClick={handleCancel} disabled={submitting}>
              {submitting ? "กำลังยกเลิก..." : "ยืนยันยกเลิก"}
            </button>
          </div>
        </div>
      ) : (
        <div className="actions">
          <button className="btn ghost" type="button" onClick={() => setMode("cancel-confirm")}>
            ยกเลิกนัดหมาย
          </button>
          <button className="btn primary" type="button" onClick={() => setMode("reschedule-date")}>
            เปลี่ยนวันเวลา
          </button>
        </div>
      )}
    </>
  );
}
