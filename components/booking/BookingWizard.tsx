"use client";

import { useState } from "react";
import Link from "next/link";
import { Stepper } from "./Stepper";
import { ServiceStep } from "./ServiceStep";
import { DateStep } from "./DateStep";
import { TimeStep } from "./TimeStep";
import { PatientInfoStep } from "./PatientInfoStep";
import { ConsentStep } from "./ConsentStep";
import { Ticket } from "./Ticket";
import type { BookingConfirmation, PatientType, Service } from "@/lib/types";

interface WizardState {
  step: number;
  service: Service | null;
  date: string | null;
  time: string | null;
  name: string;
  phone: string;
  patientType: PatientType | null;
  symptoms: string;
  consent: boolean;
  submitting: boolean;
  error: string | null;
  confirmation: BookingConfirmation | null;
}

const INITIAL_STATE: WizardState = {
  step: 1,
  service: null,
  date: null,
  time: null,
  name: "",
  phone: "",
  patientType: null,
  symptoms: "",
  consent: false,
  submitting: false,
  error: null,
  confirmation: null,
};

export function BookingWizard() {
  const [state, setState] = useState<WizardState>(INITIAL_STATE);

  function patch(fields: Partial<WizardState>) {
    setState((s) => ({ ...s, ...fields }));
  }

  async function handleSubmit() {
    patch({ submitting: true, error: null });
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service: state.service,
          date: state.date,
          time: state.time,
          name: state.name,
          phone: state.phone,
          patientType: state.patientType,
          symptoms: state.symptoms,
          pdpaConsent: state.consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409) {
          patch({ submitting: false, error: data.error, step: 3, time: null });
          return;
        }
        patch({ submitting: false, error: data.error ?? "บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" });
        return;
      }
      patch({ submitting: false, step: 6, confirmation: data });
    } catch {
      patch({ submitting: false, error: "เชื่อมต่อไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" });
    }
  }

  return (
    <div className="wrap">
      <div className="clinic-head">
        <div>
          <div className="clinic-name">คลินิกกระดูกและข้อ นพ.พลัฏฐ์</div>
          <div className="clinic-sub">Palad Orthopedic Clinic — จองคิวออนไลน์ ล่วงหน้าได้ 30 วัน</div>
        </div>
      </div>

      {state.step <= 5 && <Stepper currentStep={state.step} />}

      <div className="panel">
        {state.step === 1 && (
          <ServiceStep
            service={state.service}
            onSelect={(service) => patch({ service })}
            onNext={() => patch({ step: 2 })}
          />
        )}
        {state.step === 2 && (
          <DateStep
            date={state.date}
            onSelect={(date) => patch({ date, time: null })}
            onBack={() => patch({ step: 1 })}
            onNext={() => patch({ step: 3 })}
          />
        )}
        {state.step === 3 && state.date && (
          <TimeStep
            date={state.date}
            time={state.time}
            onSelect={(time) => patch({ time })}
            onBack={() => patch({ step: 2 })}
            onNext={() => patch({ step: 4 })}
          />
        )}
        {state.step === 4 && (
          <PatientInfoStep
            name={state.name}
            phone={state.phone}
            patientType={state.patientType}
            symptoms={state.symptoms}
            onChange={(fields) => patch(fields)}
            onBack={() => patch({ step: 3 })}
            onNext={() => patch({ step: 5 })}
          />
        )}
        {state.step === 5 && (
          <ConsentStep
            consent={state.consent}
            onChangeConsent={(consent) => patch({ consent })}
            onBack={() => patch({ step: 4 })}
            onSubmit={handleSubmit}
            submitting={state.submitting}
            error={state.error}
          />
        )}
        {state.step === 6 && state.confirmation && (
          <Ticket confirmation={state.confirmation} onAgain={() => setState(INITIAL_STATE)} />
        )}
      </div>

      <p className="disclaimer">
        ข้อมูลของท่านจะถูกเข้ารหัสและใช้เพื่อการนัดหมายเท่านั้น ตามนโยบายความเป็นส่วนตัวของคลินิก
        <br />
        มีนัดหมายอยู่แล้ว?{" "}
        <Link href="/manage" style={{ color: "var(--navy)", fontWeight: 600 }}>
          จัดการนัดหมายของท่าน
        </Link>
      </p>
    </div>
  );
}
