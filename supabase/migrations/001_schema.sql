-- Clinic Booking Platform schema
-- Security model:
-- - Anonymous users can read public clinic/doctor/service/blackout data.
-- - Anonymous users can insert new pending appointments and enquiries.
-- - Anonymous users can read only the booked_slots view, never patient details.
-- - Authenticated Supabase users are treated as clinic admins.

create table if not exists services (
  id text primary key,
  title text not null,
  description text not null default '',
  icon text not null default 'Stethoscope'
);

create table if not exists doctors (
  id text primary key,
  name text not null,
  specialization text not null,
  service_ids text[] not null default '{}',
  experience integer not null default 0 check (experience >= 0),
  available_days text[] not null default '{}',
  available_slots time[] not null default '{}',
  consultation_fee integer not null default 0 check (consultation_fee >= 0),
  education text not null default '',
  image text not null default '',
  about text not null default ''
);

create table if not exists appointments (
  id text primary key,
  patient_name text not null,
  age integer not null check (age between 1 and 150),
  gender text not null check (gender in ('Male', 'Female', 'Other')),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  email text not null default '',
  doctor_id text not null references doctors(id) on update cascade on delete restrict,
  service_id text not null references services(id) on update cascade on delete restrict,
  service text not null default '',
  date date not null,
  time time not null,
  symptoms text not null default '',
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
  is_follow_up boolean not null default false,
  is_repeat_patient boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index if not exists appointments_active_slot_unique
  on appointments (doctor_id, date, time)
  where status <> 'Cancelled';

create index if not exists appointments_date_idx on appointments (date);
create index if not exists appointments_doctor_date_idx on appointments (doctor_id, date);
create index if not exists appointments_status_idx on appointments (status);
create index if not exists appointments_phone_idx on appointments (phone);

create table if not exists enquiries (
  id text primary key,
  name text not null,
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  email text not null default '',
  subject text not null default '',
  category text not null default '',
  message text not null default '',
  status text not null default 'Pending' check (status in ('Pending', 'Resolved')),
  submitted_at timestamptz not null default now(),
  admin_reply text not null default '',
  replied_at timestamptz
);

create index if not exists enquiries_status_idx on enquiries (status);
create index if not exists enquiries_submitted_at_idx on enquiries (submitted_at);
create index if not exists enquiries_phone_idx on enquiries (phone);

create table if not exists blackout_dates (
  date date primary key,
  reason text not null default ''
);

create table if not exists clinic_info (
  id integer primary key default 1 check (id = 1),
  name text not null default 'CareClinic',
  tagline text not null default 'Your Health, Our Priority — Book Online in Seconds',
  address text not null default '123 Healthcare Avenue, Near City Hospital, Andheri West, Mumbai — 400053',
  phone text not null default '+91 98765 43210',
  email text not null default 'contact@careclinic.in',
  emergency_contact text not null default '+91 98765 43211',
  about text not null default 'CareClinic is a modern multi-specialty clinic committed to providing accessible, affordable, and high-quality healthcare.',
  hours jsonb not null default '[]',
  stats jsonb not null default '[]',
  logo text not null default ''
);

create or replace view booked_slots as
select doctor_id, date, time
from appointments
where status <> 'Cancelled';

alter table doctors enable row level security;
alter table services enable row level security;
alter table appointments enable row level security;
alter table enquiries enable row level security;
alter table blackout_dates enable row level security;
alter table clinic_info enable row level security;

drop policy if exists "Public read doctors" on doctors;
drop policy if exists "Admin manage doctors" on doctors;
drop policy if exists "Public read services" on services;
drop policy if exists "Admin manage services" on services;
drop policy if exists "Public create pending appointments" on appointments;
drop policy if exists "Admin manage appointments" on appointments;
drop policy if exists "Public create enquiries" on enquiries;
drop policy if exists "Admin manage enquiries" on enquiries;
drop policy if exists "Public read blackout dates" on blackout_dates;
drop policy if exists "Admin manage blackout dates" on blackout_dates;
drop policy if exists "Public read clinic info" on clinic_info;
drop policy if exists "Admin manage clinic info" on clinic_info;

create policy "Public read doctors" on doctors
  for select to anon, authenticated using (true);

create policy "Admin manage doctors" on doctors
  for all to authenticated using (true) with check (true);

create policy "Public read services" on services
  for select to anon, authenticated using (true);

create policy "Admin manage services" on services
  for all to authenticated using (true) with check (true);

create policy "Public create pending appointments" on appointments
  for insert to anon, authenticated
  with check (status = 'Pending');

create policy "Admin manage appointments" on appointments
  for all to authenticated using (true) with check (true);

create policy "Public create enquiries" on enquiries
  for insert to anon, authenticated
  with check (status = 'Pending');

create policy "Admin manage enquiries" on enquiries
  for all to authenticated using (true) with check (true);

create policy "Public read blackout dates" on blackout_dates
  for select to anon, authenticated using (true);

create policy "Admin manage blackout dates" on blackout_dates
  for all to authenticated using (true) with check (true);

create policy "Public read clinic info" on clinic_info
  for select to anon, authenticated using (true);

create policy "Admin manage clinic info" on clinic_info
  for all to authenticated using (true) with check (true);

grant select on booked_slots to anon, authenticated;
