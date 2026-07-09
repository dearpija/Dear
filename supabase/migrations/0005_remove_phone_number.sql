-- The clinic doesn't use phone contact/SMS for this single-location booking system, and
-- removing it also eliminates a weak identity-lookup surface (phone + queue number was
-- guessable within ~16 attempts). Patients now identify their booking solely via the
-- unguessable manage_token capability link shown on their ticket.
alter table appointments drop column patient_phone_enc;

grant all on all tables in schema public to service_role;
