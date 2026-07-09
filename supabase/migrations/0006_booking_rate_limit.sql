-- Tracks booking attempts per IP only (no patient data) so the public booking endpoint can
-- reject bursts that would otherwise let someone script-fill every slot and lock out real
-- patients. Old rows are harmless to accumulate at clinic-scale traffic; a periodic cleanup
-- can be added later if needed.
create table booking_rate_limit (
  id           bigint generated always as identity primary key,
  ip_address   text not null,
  occurred_at  timestamptz not null default now()
);

create index idx_booking_rate_limit_ip_time on booking_rate_limit (ip_address, occurred_at);

alter table booking_rate_limit enable row level security;

grant all on all tables in schema public to service_role;
