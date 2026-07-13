-- Enforce one active appointment per doctor/date/time at the database level.
-- Cancelled appointments are excluded so a freed slot can be booked again.
create unique index if not exists appointments_active_slot_unique
  on appointments (doctor_id, date, time)
  where status <> 'Cancelled';
