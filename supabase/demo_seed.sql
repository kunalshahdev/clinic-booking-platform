-- Portfolio demo data only. Every patient/enquiry identity below is synthetic.
-- Run after migrations 001-008 in a separate demo Supabase project.

insert into clinic_info (id, name, tagline, phone, email, emergency_contact, address, about, hours, stats, logo)
values (
  1,
  'Swastha Demo Clinic',
  'Simple online appointments for a small clinic',
  '+977 9800000099',
  'hello@example.com',
  '+977 9800000098',
  'Maharajgunj, Kathmandu, Nepal',
  'This is a sample clinic website I built to practise full-stack development. The clinic and all people shown here are fictional.',
  '[{"day":"Monday – Friday","time":"9:00 AM – 6:00 PM"},{"day":"Saturday","time":"9:00 AM – 2:00 PM"},{"day":"Sunday","time":"Closed"}]',
  '[{"label":"Doctors","value":"3"},{"label":"Services","value":"3"},{"label":"Online Booking","value":"24/7"},{"label":"Real Patient Data","value":"0"}]',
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
  ('SRV002', 'Dental Checkup', 'Regular dental examinations, advice, and follow-up care.', 'Smile'),
  ('SRV003', 'Physiotherapy', 'Mobility, rehabilitation, and pain-management appointments.', 'Activity')
on conflict (id) do update set title = excluded.title, description = excluded.description, icon = excluded.icon;

insert into doctors (id, name, specialization, service_ids, experience, available_days, available_slots, consultation_fee, education, image, about)
values
  ('DOC001', 'Dr. Aarya Sharma', 'General Physician', '{SRV001}', 8, '{Mon,Tue,Wed,Thu,Fri,Sat}', '{09:00,09:30,10:00,10:30,14:00,14:30}', 800, 'MBBS, MD', '', 'Focuses on routine checkups, common illnesses, and preventive care.'),
  ('DOC002', 'Dr. Nabin Thapa', 'Dentist', '{SRV002}', 7, '{Mon,Tue,Wed,Thu,Fri}', '{10:00,10:30,11:00,11:30,15:00}', 1000, 'BDS, MDS', '', 'Provides regular dental checkups, treatment advice, and follow-up care.'),
  ('DOC003', 'Dr. Sahana Rai', 'Physiotherapist', '{SRV003}', 6, '{Mon,Wed,Fri,Sat}', '{09:00,10:00,11:00,14:00,15:00}', 700, 'BPT, MPT', '', 'Works with mobility, rehabilitation, posture, and pain management.')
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
  select 'DEMO-APT-001', 'Maya Sample', 29, 'Female', '9800000001', 'maya.sample@example.com', 'DOC001', 'SRV001', 'General Consultation', general_date, '09:00'::time, 'Sample routine consultation', 'Confirmed', false, false, now() - interval '2 hours' from demo_dates
  union all
  select 'DEMO-APT-002', 'Aarav Sample', 41, 'Male', '9800000002', 'aarav.sample@example.com', 'DOC002', 'SRV002', 'Dental Checkup', dental_date, '10:00'::time, 'Sample dental checkup', 'Pending', false, false, now() - interval '1 hour' from demo_dates
  union all
  select 'DEMO-APT-003', 'Rohan Sample', 35, 'Other', '9800000003', 'rohan.sample@example.com', 'DOC003', 'SRV003', 'Physiotherapy', physio_date, '14:00'::time, 'Sample mobility assessment', 'Pending', true, false, now() - interval '30 minutes' from demo_dates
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
  ('DEMO-ENQ-001', 'Nisha Sample', '9800000011', 'nisha.sample@example.com', 'Consultation fee', 'Fees', 'Could you please tell me the consultation fee?', 'Pending', now() - interval '90 minutes', '', null),
  ('DEMO-ENQ-002', 'Kiran Sample', '9800000012', 'kiran.sample@example.com', 'Saturday availability', 'Doctor Availability', 'Is a general physician available on Saturday?', 'Resolved', now() - interval '1 day', 'Yes, Saturday appointments are available until 2 PM.', now() - interval '20 hours')
on conflict (id) do update set
  name = excluded.name, phone = excluded.phone, email = excluded.email,
  subject = excluded.subject, category = excluded.category, message = excluded.message,
  status = excluded.status, submitted_at = excluded.submitted_at,
  admin_reply = excluded.admin_reply, replied_at = excluded.replied_at;
