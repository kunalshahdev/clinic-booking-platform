-- Normalize patient phone numbers and enforce appointment availability in PostgreSQL.
-- These checks protect the booking rules even when requests bypass the web UI.

create or replace function normalize_nepal_phone(value text)
returns text
language sql
immutable
set search_path = public
as $$
  select case
    when regexp_replace(coalesce(value, ''), '[^0-9]', '', 'g') ~ '^9779[78][0-9]{8}$'
      then substring(regexp_replace(value, '[^0-9]', '', 'g') from 4)
    else regexp_replace(coalesce(value, ''), '[^0-9]', '', 'g')
  end;
$$;

create or replace function normalize_contact_phone()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.phone := normalize_nepal_phone(new.phone);
  return new;
end;
$$;

drop trigger if exists trg_normalize_appointment_phone on appointments;
create trigger trg_normalize_appointment_phone
before insert or update of phone on appointments
for each row execute function normalize_contact_phone();

drop trigger if exists trg_normalize_enquiry_phone on enquiries;
create trigger trg_normalize_enquiry_phone
before insert or update of phone on enquiries
for each row execute function normalize_contact_phone();

drop trigger if exists trg_normalize_patient_phone on patients;
create trigger trg_normalize_patient_phone
before insert or update of phone on patients
for each row execute function normalize_contact_phone();

create or replace function enforce_appointment_availability()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  selected_doctor doctors%rowtype;
  clinic_today date := (now() at time zone 'Asia/Kathmandu')::date;
  appointment_day text;
begin
  if new.status = 'Cancelled' then
    return new;
  end if;

  if new.date < clinic_today then
    raise exception using errcode = '23514', message = 'Appointment date cannot be in the past';
  end if;

  if exists (select 1 from blackout_dates where date = new.date) then
    raise exception using errcode = '23514', message = 'Clinic is closed on the selected date';
  end if;

  select * into selected_doctor from doctors where id = new.doctor_id;
  if not found then
    raise exception using errcode = '23503', message = 'Selected doctor does not exist';
  end if;

  if not (new.service_id = any(selected_doctor.service_ids)) then
    raise exception using errcode = '23514', message = 'Selected doctor does not provide this service';
  end if;

  appointment_day := trim(to_char(new.date, 'Dy'));
  if not (appointment_day = any(selected_doctor.available_days)) then
    raise exception using errcode = '23514', message = 'Selected doctor is unavailable on this day';
  end if;

  if not (new.time = any(selected_doctor.available_slots)) then
    raise exception using errcode = '23514', message = 'Selected time is outside the doctor schedule';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_appointment_availability on appointments;
create trigger trg_enforce_appointment_availability
before insert or update of doctor_id, service_id, date, time, status on appointments
for each row execute function enforce_appointment_availability();

-- Public submissions may create only clean pending requests. Admin policies remain
-- permissive for authorized staff because PostgreSQL combines permissive policies.
drop policy if exists "Public create pending appointments" on appointments;
create policy "Public create pending appointments" on appointments
  for insert to anon, authenticated
  with check (
    status = 'Pending'
    and coalesce(admin_notes, '') = ''
    and is_follow_up = false
  );

drop policy if exists "Public create enquiries" on enquiries;
create policy "Public create enquiries" on enquiries
  for insert to anon, authenticated
  with check (
    status = 'Pending'
    and coalesce(admin_reply, '') = ''
    and replied_at is null
  );

-- Reset remains owner-only, is never executable anonymously, and is intentionally
-- exposed by the UI only in local development builds.
revoke all on function reset_clinic_defaults() from public, anon;
grant execute on function reset_clinic_defaults() to authenticated;
