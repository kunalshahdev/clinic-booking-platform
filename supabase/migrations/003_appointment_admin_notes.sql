-- Adds internal staff remarks for appointment operations.

alter table appointments
  add column if not exists admin_notes text not null default '';
