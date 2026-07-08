"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function SyncButton() {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/sheets-sync", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setStatus(data.error ?? "sync ไม่สำเร็จ");
      } else {
        setStatus(
          `sync สำเร็จ ${data.synced} รายการ${data.failed ? `, ล้มเหลว ${data.failed} รายการ` : ""}`,
        );
        router.refresh();
      }
    } catch {
      setStatus("sync ไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <button className="btn ghost" type="button" onClick={handleClick} disabled={loading}>
        {loading ? "กำลัง sync..." : "Sync Google Sheets"}
      </button>
      {status && (
        <span className="panel-hint" style={{ margin: 0 }}>
          {status}
        </span>
      )}
    </div>
  );
}
