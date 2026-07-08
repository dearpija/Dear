"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { formatThaiDate } from "@/lib/time/format";
import { SERVICE_LABELS, type Service } from "@/lib/types";

interface Match {
  manageToken: string;
  date: string;
  time: string;
  service: Service;
  queueNumber: string;
}

export default function ManageLookupPage() {
  const [phone, setPhone] = useState("");
  const [queueNumber, setQueueNumber] = useState("");
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMatches(null);
    try {
      const res = await fetch("/api/appointments/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, queueNumber }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "ค้นหาไม่สำเร็จ");
        return;
      }
      setMatches(data.matches);
    } catch {
      setError("เชื่อมต่อไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wrap">
      <div className="clinic-head">
        <div>
          <div className="clinic-name">ค้นหานัดหมายของท่าน</div>
          <div className="clinic-sub">คลินิกกระดูกและข้อ นพ.พลัฏฐ์</div>
        </div>
      </div>
      <div className="panel">
        {error && <div className="error-box">{error}</div>}
        <p className="panel-hint">กรอกเบอร์โทรและหมายเลขคิวที่ระบุในบัตรคิว เพื่อค้นหานัดหมาย</p>
        <form onSubmit={handleSubmit}>
          <label className="field-label">เบอร์โทรติดต่อ</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="เช่น 0812345678"
          />
          <label className="field-label">หมายเลขคิว</label>
          <input
            type="text"
            value={queueNumber}
            onChange={(e) => setQueueNumber(e.target.value)}
            placeholder="เช่น Q04"
          />
          <div className="actions" style={{ justifyContent: "flex-end" }}>
            <button className="btn primary" type="submit" disabled={loading}>
              {loading ? "กำลังค้นหา..." : "ค้นหา"}
            </button>
          </div>
        </form>

        {matches && matches.length === 0 && (
          <p className="panel-hint">ไม่พบนัดหมายที่ตรงกัน กรุณาตรวจสอบเบอร์โทรและหมายเลขคิวอีกครั้ง</p>
        )}
        {matches && matches.length > 0 && (
          <div style={{ marginTop: 20 }}>
            {matches.map((m) => (
              <Link
                key={m.manageToken}
                href={`/manage/${m.manageToken}`}
                className="service-card"
                style={{ display: "block", marginBottom: 10 }}
              >
                <div className="s-name">
                  {SERVICE_LABELS[m.service]} · {m.queueNumber}
                </div>
                <div className="s-meta">
                  {formatThaiDate(m.date)} · {m.time} น.
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
