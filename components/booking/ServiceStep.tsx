"use client";

import { SERVICE_LABELS, type Service } from "@/lib/types";

const SERVICES: Service[] = ["new_consult", "follow_up"];

export function ServiceStep({
  service,
  onSelect,
  onNext,
}: {
  service: Service | null;
  onSelect: (s: Service) => void;
  onNext: () => void;
}) {
  return (
    <>
      <h2 className="panel-title">อยากมาพบแพทย์เรื่องอะไร</h2>
      <p className="panel-hint">เลือกบริการที่ต้องการนัดหมาย</p>
      <div className="service-grid">
        {SERVICES.map((s) => (
          <button
            key={s}
            type="button"
            className={`service-card ${service === s ? "selected" : ""}`}
            onClick={() => onSelect(s)}
          >
            <div className="s-name">{SERVICE_LABELS[s]}</div>
          </button>
        ))}
      </div>
      <div className="actions">
        <span></span>
        <button className="btn primary" type="button" disabled={!service} onClick={onNext}>
          ถัดไป
        </button>
      </div>
    </>
  );
}
