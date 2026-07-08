-- Weekly recurring closures + ad-hoc holiday dates, both editable by staff.
-- weekday: 0=Sunday .. 6=Saturday (matches Luxon's `date.weekday % 7` used in lib/time/slots.ts).

create table clinic_weekly_closures (
  weekday    smallint primary key check (weekday between 0 and 6),
  is_closed  boolean not null default false
);

insert into clinic_weekly_closures (weekday, is_closed) values
  (0, false), -- Sunday
  (1, false), -- Monday
  (2, true),  -- Tuesday
  (3, false), -- Wednesday
  (4, true),  -- Thursday
  (5, false), -- Friday
  (6, true)   -- Saturday
on conflict (weekday) do nothing;

create table clinic_holidays (
  id            uuid primary key default gen_random_uuid(),
  holiday_date  date unique not null,
  label         text,
  created_at    timestamptz not null default now()
);

create index idx_clinic_holidays_date on clinic_holidays (holiday_date);

alter table clinic_weekly_closures enable row level security;
alter table clinic_holidays         enable row level security;
