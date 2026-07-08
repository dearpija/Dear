"use client";

import { useState } from "react";
import { isValidPhone, PATIENT_TYPE_LABELS, type PatientType } from "@/lib/types";

const PATIENT_TYPES: PatientType[] = ["new", "returning"];

interface Fields {
  name: string;
  phone: string;
  patientType: PatientType;
  symptoms: string;
}

export function PatientInfoStep({
  name,
  phone,
  patientType,
  symptoms,
  onChange,
  onBack,
  onNext,
}: {
  name: string;
  phone: string;
  patientType: PatientType | null;
  symptoms: string;
  onChange: (fields: Partial<Fields>) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [touched, setTouched] = useState(false);

  const nameError = touched && !name.trim();
  const phoneError = touched && !isValidPhone(phone);
  const typeError = touched && !patientType;

  function handleNext() {
    setTouched(true);
    if (!name.trim() || !isValidPhone(phone) || !patientType) return;
    onNext();
  }

  return (
    <>
      <h2 className="panel-title">ข้อมูลผู้จอง</h2>
      <p className="panel-hint">กรอกข้อมูลเพื่อยืนยันการนัดหมาย</p>

      <label className="field-label">ชื่อ-นามสกุล</label>
      <input
        type="text"
        value={name}
        placeholder="กรอกชื่อ-นามสกุล"
        onChange={(e) => onChange({ name: e.target.value })}
        style={nameError ? { borderColor: "var(--rust)" } : undefined}
      />
      {nameError && <div className="field-error">กรุณากรอกชื่อ-นามสกุล</div>}

      <label className="field-label">เบอร์โทรติดต่อ</label>
      <input
        type="tel"
        value={phone}
        placeholder="เช่น 0812345678"
        onChange={(e) => onChange({ phone: e.target.value })}
        style={phoneError ? { borderColor: "var(--rust)" } : undefined}
      />
      {phoneError && <div className="field-error">กรุณากรอกเบอร์โทร 9-10 หลัก</div>}

      <label className="field-label">ประเภทคนไข้</label>
      <div className="radio-row">
        {PATIENT_TYPES.map((pt) => (
          <button
            key={pt}
            type="button"
            className={`radio-card ${patientType === pt ? "selected" : ""}`}
            onClick={() => onChange({ patientType: pt })}
          >
            {PATIENT_TYPE_LABELS[pt]}
          </button>
        ))}
      </div>
      {typeError && <div className="field-error">กรุณาเลือกประเภทคนไข้</div>}

      <label className="field-label">อาการที่ต้องการปรึกษา (ถ้ามี)</label>
      <textarea
        value={symptoms}
        placeholder="อธิบายอาการโดยย่อ"
        onChange={(e) => onChange({ symptoms: e.target.value })}
      />

      <div className="actions">
        <button className="btn ghost" type="button" onClick={onBack}>
          ย้อนกลับ
        </button>
        <button className="btn primary" type="button" onClick={handleNext}>
          ถัดไป
        </button>
      </div>
    </>
  );
}
