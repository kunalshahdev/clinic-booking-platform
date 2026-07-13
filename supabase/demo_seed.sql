-- Portfolio demo data only. Every patient/enquiry identity below is synthetic.
-- Run after migrations 001-008 in a separate demo Supabase project.

insert into clinic_info (id, name, tagline, phone, email, emergency_contact, address, about, hours, stats, logo)
values (
  1,
  'Swastha Demo Clinic',
  'A fictional clinic experience built for a software portfolio',
  '+977 9800000099',
  'hello@example.com',
  '+977 9800000098',
  'Demo Road, Kathmandu, Nepal',
  'Swastha Demo Clinic is a fictional organization. All names, contacts, appointments, and enquiries shown here are synthetic portfolio data.',
  '[{"day":"Monday – Friday","time":"9:00 AM – 6:00 PM"},{"day":"Saturday","time":"9:00 AM – 2:00 PM"},{"day":"Sunday","time":"Closed"}]',
  '[{"label":"Demo Doctors","value":"3"},{"label":"Demo Services","value":"3"},{"label":"Real Patient Data","value":"0"},{"label":"Portfolio Project","value":"100%"}]',
  ''
)
on conflict (id) do update set
  name = excluded.name, tagline = excluded.tagline, phone = excluded.phone,
  email = excluded.email, emergency_contact = excluded.emergency_contact,
  address = excluded.address, about = excluded.about, hours = excluded.hours,
  stats = excluded.stats, logo = excluded.logo;

insert into services (id, title, description, icon)
values
  ('SRV001', 'General Consultation', 'Routine consultations and preventive health guidance.', 'Stethoscope'),
  ('SRV002', 'Dental Checkup', 'Fictional dental examination and consultation service.', 'Smile'),
  ('SRV003', 'Physiotherapy', 'Fictional mobility, rehabilitation, and pain-management service.', 'Activity')
on conflict (id) do update set title = excluded.title, description = excluded.description, icon = excluded.icon;

insert into doctors (id, name, specialization, service_ids, experience, available_days, available_slots, consultation_fee, education, image, about)
values
  ('DOC001', 'Dr. Aarya Demo', 'General Physician', '{SRV001}', 8, '{Mon,Tue,Wed,Thu,Fri,Sat}', '{09:00,09:30,10:00,10:30,14:00,14:30}', 800, 'Demo Medical College', '', 'Fictional doctor profile created only for this portfolio demonstration.'),
  ('DOC002', 'Dr. Nabin Demo', 'Dentist', '{SRV002}', 7, '{Mon,Tue,Wed,Thu,Fri}', '{10:00,10:30,11:00,11:30,15:00}', 1000, 'Demo Dental College', '', 'Fictional doctor profile created only for this portfolio demonstration.'),
  ('DOC003', 'Dr. Sahana Demo', 'Physiotherapist', '{SRV003}', 6, '{Mon,Wed,Fri,Sat}', '{09:00,10:00,11:00,14:00,15:00}', 700, 'Demo Health Institute', '', 'Fictional doctor profile created only for this portfolio demonstration.')
on conflict (id) do update set
  name = excluded.name, specialization = excluded.specialization,
  service_ids = excluded.service_ids, experience = excluded.experience,
  available_days = excluded.available_days, available_slots = excluded.available_slots,
  consultation_fee = excluded.consultation_fee, education = excluded.education,
  image = excluded.image, about = excluded.about;

with demo_dates as (
  select
    (select min(day_value)::date from generate_series(current_date + 1, current_date + 14, interval '1 day') day_value where trim(to_char(day_value, 'Dy')) = any(array['Mon','Tue','Wed','Thu','Fri','Sat'])) as general_date,
    (select min(day_value)::date from generate_series(current_date + 1, current_date + 14, interval '1 day') day_value where trim(to_char(day_value, 'Dy')) = any(array['Mon','Tue','Wed','Thu','Fri'])) as dental_date,
    (select min(day_value)::date from generate_series(current_date + 2, current_date + 16, interval '1 day') day_value where trim(to_char(day_value, 'Dy')) = any(array['Mon','Wed','Fri','Sat'])) as physio_date
)
insert into appointments (id, patient_name, age, gender, phone, email, doctor_id, service_id, service, date, time, symptoms, status, is_follow_up, is_repeat_patient, created_at)
select * from (
  select 'DEMO-APT-001', 'Demo Patient One', 29, 'Female', '9800000001', 'patient.one@example.com', 'DOC001', 'SRV001', 'General Consultation', general_date, '09:00'::time, 'Synthetic routine consultation', 'Confirmed', false, false, now() - interval '2 hours' from demo_dates
  union all
  select 'DEMO-APT-002', 'Demo Patient Two', 41, 'Male', '9800000002', 'patient.two@example.com', 'DOC002', 'SRV002', 'Dental Checkup', dental_date, '10:00'::time, 'Synthetic dental checkup', 'Pending', false, false, now() - interval '1 hour' from demo_dates
  union all
  select 'DEMO-APT-003', 'Demo Patient Three', 35, 'Other', '9800000003', 'patient.three@example.com', 'DOC003', 'SRV003', 'Physiotherapy', physio_date, '14:00'::time, 'Synthetic mobility assessment', 'Pending', true, false, now() - interval '30 minutes' from demo_dates
) demo_rows
on conflict (id) do update set
  patient_name = excluded.patient_name, age = excluded.age, gender = excluded.gender,
  phone = excluded.phone, email = excluded.email, doctor_id = excluded.doctor_id,
  service_id = excluded.service_id, service = excluded.service, date = excluded.date,
  time = excluded.time, symptoms = excluded.symptoms, status = excluded.status,
  is_follow_up = excluded.is_follow_up, is_repeat_patient = excluded.is_repeat_patient,
  created_at = excluded.created_at;

insert into enquiries (id, name, phone, email, subject, category, message, status, submitted_at, admin_reply, replied_at)
values
  ('DEMO-ENQ-001', 'Demo Visitor One', '9800000011', 'visitor.one@example.com', 'Demo fee question', 'Fees', 'This is a synthetic enquiry for the portfolio dashboard.', 'Pending', now() - interval '90 minutes', '', null),
  ('DEMO-ENQ-002', 'Demo Visitor Two', '9800000012', 'visitor.two@example.com', 'Demo availability question', 'Doctor Availability', 'This is another synthetic enquiry and contains no real patient information.', 'Resolved', now() - interval '1 day', 'Synthetic staff response for the demo.', now() - interval '20 hours')
on conflict (id) do update set
  name = excluded.name, phone = excluded.phone, email = excluded.email,
  subject = excluded.subject, category = excluded.category, message = excluded.message,
  status = excluded.status, submitted_at = excluded.submitted_at,
  admin_reply = excluded.admin_reply, replied_at = excluded.replied_at;
