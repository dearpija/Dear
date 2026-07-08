-- Palad Orthopedic Clinic booking system — initial schema
create extension if not exists pgcrypto;

create table appointments (
  id                 uuid primary key default gen_random_uuid(),
  appointment_date   date not null,
  appointment_time   time not null,
  service            text not null check (service in ('new_consult', 'follow_up')),
  patient_name       text not null,
  patient_phone_enc  text not null,
  patient_type       text not null check (patient_type in ('new', 'returning')),
  symptoms_enc       text,
  queue_number       text not null,
  pdpa_consent       boolean not null default false,
  pdpa_consent_at    timestamptz,
  sheets_synced_at   timestamptz,
  sheets_sync_error  text,
  created_at         timestamptz not null default now(),
  constraint uq_appointment_slot unique (appointment_date, appointment_time)
);

create index idx_appointments_date on appointments (appointment_date);
create index idx_appointments_sync_pending on appointments (sheets_synced_at) where sheets_synced_at is null;

create table staff_users (
  id             uuid primary key default gen_random_uuid(),
  username       text unique not null,
  password_hash  text not null,
  display_name   text,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now()
);

create table access_log (
  id             bigint generated always as identity primary key,
  staff_user_id  uuid references staff_users(id),
  event_type     text not null check (event_type in
                   ('login', 'login_failed', 'view_dashboard', 'export_csv', 'sheets_sync', 'logout')),
  ip_address     text,
  user_agent     text,
  detail         jsonb,
  occurred_at    timestamptz not null default now()
);

create index idx_access_log_occurred_at on access_log (occurred_at desc);

-- All access goes through the server via the service_role key, which bypasses RLS.
-- Enabling RLS with zero policies means anon/authenticated keys can never read/write these tables.
alter table appointments enable row level security;
alter table staff_users  enable row level security;
alter table access_log   enable row level security;
