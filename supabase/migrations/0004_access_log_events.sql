-- Extends access_log.event_type to cover staff-initiated cancel/reschedule actions.
alter table access_log drop constraint if exists access_log_event_type_check;

alter table access_log add constraint access_log_event_type_check check (event_type in (
  'login', 'login_failed', 'view_dashboard', 'export_csv', 'sheets_sync', 'logout',
  'cancel_appointment', 'reschedule_appointment'
));
