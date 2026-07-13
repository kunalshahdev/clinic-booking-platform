-- Receptionist limits
-- Receptionists can manage front-desk work, but cannot edit clinic master data.

drop policy if exists "Admin manage doctors" on doctors;
drop policy if exists "Admin manage services" on services;
drop policy if exists "Admin manage appointments" on appointments;
drop policy if exists "Admin manage enquiries" on enquiries;
drop policy if exists "Admin manage blackout dates" on blackout_dates;
drop policy if exists "Admin manage clinic info" on clinic_info;
drop policy if exists "Admins manage patients" on patients;
drop policy if exists "Admins read audit logs" on audit_logs;
drop policy if exists "Admins create audit logs" on audit_logs;

create policy "Admin manage doctors" on doctors
  for all to authenticated
  using (current_admin_role() = 'owner')
  with check (current_admin_role() = 'owner');

create policy "Admin manage services" on services
  for all to authenticated
  using (current_admin_role() = 'owner')
  with check (current_admin_role() = 'owner');

create policy "Admin manage appointments" on appointments
  for all to authenticated
  using (
    current_admin_role() = 'owner'
    or current_admin_role() = 'receptionist'
    or (current_admin_role() = 'doctor' and doctor_id = current_admin_doctor_id())
  )
  with check (
    current_admin_role() = 'owner'
    or current_admin_role() = 'receptionist'
    or (current_admin_role() = 'doctor' and doctor_id = current_admin_doctor_id())
  );

create policy "Admin manage enquiries" on enquiries
  for all to authenticated
  using (current_admin_role() in ('owner', 'receptionist'))
  with check (current_admin_role() in ('owner', 'receptionist'));

create policy "Admin manage blackout dates" on blackout_dates
  for all to authenticated
  using (current_admin_role() = 'owner')
  with check (current_admin_role() = 'owner');

create policy "Admin manage clinic info" on clinic_info
  for all to authenticated
  using (current_admin_role() = 'owner')
  with check (current_admin_role() = 'owner');

create policy "Admins manage patients" on patients
  for all to authenticated
  using (current_admin_role() in ('owner', 'receptionist', 'doctor'))
  with check (current_admin_role() in ('owner', 'receptionist', 'doctor'));

create policy "Admins read audit logs" on audit_logs
  for select to authenticated using (current_admin_role() in ('owner', 'receptionist'));

create policy "Admins create audit logs" on audit_logs
  for insert to authenticated with check (current_admin_role() in ('owner', 'receptionist', 'doctor'));
