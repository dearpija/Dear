-- Adds cancellation/reschedule support: patients get a secret manage_token capability link
-- shown on their ticket; status tracks whether a booking is still active. Cancelling must free
-- the slot back up, so the old plain unique(date,time) constraint is replaced with a partial
-- unique index that only applies to still-confirmed rows.

alter table appointments
  add column status        text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  add column cancelled_at  timestamptz,
  add column manage_token  uuid not null default gen_random_uuid();

create unique index uq_appointment_manage_token on appointments (manage_token);

alter table appointments drop constraint uq_appointment_slot;

create unique index uq_appointment_slot_active on appointments (appointment_date, appointment_time)
  where status = 'confirmed';

grant all on all tables in schema public to service_role;
