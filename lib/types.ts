export type Service = "new_consult" | "follow_up";
export type PatientType = "new" | "returning";
export type AppointmentStatus = "confirmed" | "cancelled";

export const SERVICE_LABELS: Record<Service, string> = {
  new_consult: "ปรึกษาใหม่",
  follow_up: "นัดติดตามอาการ",
};

export const PATIENT_TYPE_LABELS: Record<PatientType, string> = {
  new: "คนไข้ใหม่",
  returning: "คนไข้เก่า",
};

export interface BookingRequest {
  service: Service;
  date: string; // ISO yyyy-MM-dd
  time: string; // HH:mm
  name: string;
  patientType: PatientType;
  symptoms: string;
  pdpaConsent: boolean;
}

export interface BookingConfirmation {
  queueNumber: string;
  service: Service;
  date: string;
  time: string;
  name: string;
  manageToken: string;
}

export interface ManagedAppointment {
  manageToken: string;
  queueNumber: string;
  service: Service;
  date: string;
  time: string;
  name: string;
  patientType: PatientType;
  symptoms: string;
  status: AppointmentStatus;
}
