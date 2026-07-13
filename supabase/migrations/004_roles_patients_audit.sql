-- Production hardening: admin roles, patient records, and audit logs.

create table if not exists admin_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'receptionist', 'doctor', 'viewer')),
  doctor_id text references doctors(id) on update cascade on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists patients (
  id text primary key,
  name text not null,
  phone text not null,
  email text not null default '',
  age integer check (age between 1 and 150),
  gender text check (gender in ('Male', 'Female', 'Other')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists patients_phone_unique on patients(phone);

alter table appointments
  add column if not exists patient_id text references patients(id) on update cascade on delete set null;

create table if not exists audit_logs (
  id bigserial primary key,
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text not null default '',
  action text not null,
  entity_type text not null,
  entity_id text not null default '',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table admin_roles enable row level security;
alter table patients enable row level security;
alter table audit_logs enable row level security;

create or replace function current_admin_role()
returns text
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(
    (select role from admin_roles where user_id = auth.uid()),
    case
      when auth.uid() is not null and not exists (select 1 from admin_roles) then 'owner'
      else null
    end
  );
$$;

create or replace function current_admin_doctor_id()
returns text
language sql
security definer
set search_path = public
stable
as $$
  select doctor_id from admin_roles where user_id = auth.uid();
$$;

drop policy if exists "Admins read roles" on admin_roles;
drop policy if exists "Owners manage roles" on admin_roles;
drop policy if exists "Admins manage patients" on patients;
drop policy if exists "Admins read audit logs" on audit_logs;
drop policy if exists "Admins create audit logs" on audit_logs;

create policy "Admins read roles" on admin_roles
  for select to authenticated using (current_admin_role() in ('owner', 'receptionist', 'doctor', 'viewer'));

create policy "Owners manage roles" on admin_roles
  for all to authenticated using (current_admin_role() = 'owner') with check (current_admin_role() = 'owner');

create policy "Admins manage patients" on patients
  for all to authenticated using (current_admin_role() in ('owner', 'receptionist', 'doctor')) with check (current_admin_role() in ('owner', 'receptionist', 'doctor'));

create policy "Admins read audit logs" on audit_logs
  for select to authenticated using (current_admin_role() in ('owner', 'receptionist'));

create policy "Admins create audit logs" on audit_logs
  for insert to authenticated with check (current_admin_role() in ('owner', 'receptionist', 'doctor'));

drop policy if exists "Admin manage doctors" on doctors;
drop policy if exists "Admin manage services" on services;
drop policy if exists "Admin manage appointments" on appointments;
drop policy if exists "Admin manage enquiries" on enquiries;
drop policy if exists "Admin manage blackout dates" on blackout_dates;
drop policy if exists "Admin manage clinic info" on clinic_info;

create policy "Admin manage doctors" on doctors
  for all to authenticated
  using (current_admin_role() in ('owner', 'receptionist'))
  with check (current_admin_role() in ('owner', 'receptionist'));

create policy "Admin manage services" on services
  for all to authenticated
  using (current_admin_role() in ('owner', 'receptionist'))
  with check (current_admin_role() in ('owner', 'receptionist'));

create policy "Admin manage appointments" on appointments
  for all to authenticated
  using (
    current_admin_role() in ('owner', 'receptionist')
    or (current_admin_role() = 'doctor' and doctor_id = current_admin_doctor_id())
  )
  with check (
    current_admin_role() in ('owner', 'receptionist')
    or (current_admin_role() = 'doctor' and doctor_id = current_admin_doctor_id())
  );

create policy "Admin manage enquiries" on enquiries
  for all to authenticated
  using (current_admin_role() in ('owner', 'receptionist'))
  with check (current_admin_role() in ('owner', 'receptionist'));

create policy "Admin manage blackout dates" on blackout_dates
  for all to authenticated
  using (current_admin_role() in ('owner', 'receptionist'))
  with check (current_admin_role() in ('owner', 'receptionist'));

create policy "Admin manage clinic info" on clinic_info
  for all to authenticated
  using (current_admin_role() = 'owner')
  with check (current_admin_role() = 'owner');
