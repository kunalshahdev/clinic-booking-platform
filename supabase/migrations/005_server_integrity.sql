-- Server-side integrity helpers
-- Keeps patient rows, audit logs, and reset behavior consistent even when the client fails midway.

create or replace function sync_patient_from_appointment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  normalized_phone text;
  computed_patient_id text;
  repeat_visit boolean;
begin
  normalized_phone := regexp_replace(coalesce(new.phone, ''), '[^0-9]', '', 'g');
  computed_patient_id := coalesce(nullif(new.patient_id, ''), 'PAT' || normalized_phone);

  select exists (
    select 1
    from appointments a
    where a.phone = new.phone
      and a.id <> coalesce(new.id, '')
      and a.status <> 'Cancelled'
  )
  into repeat_visit;

  new.patient_id := computed_patient_id;
  new.is_repeat_patient := coalesce(new.is_repeat_patient, false) or repeat_visit;

  insert into patients (id, name, phone, email, age, gender, updated_at)
  values (
    computed_patient_id,
    new.patient_name,
    new.phone,
    coalesce(new.email, ''),
    new.age,
    new.gender,
    now()
  )
  on conflict (phone) do update set
    id = excluded.id,
    name = excluded.name,
    email = excluded.email,
    age = excluded.age,
    gender = excluded.gender,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists trg_sync_patient_from_appointment on appointments;
create trigger trg_sync_patient_from_appointment
before insert or update on appointments
for each row
execute function sync_patient_from_appointment();

create or replace function log_audit_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  row_json jsonb;
  entity_id text;
begin
  row_json := case
    when tg_op = 'DELETE' then to_jsonb(old)
    else to_jsonb(new)
  end;

  entity_id := coalesce(
    row_json ->> 'id',
    row_json ->> 'user_id',
    row_json ->> 'date',
    row_json ->> 'phone',
    ''
  );

  insert into audit_logs (actor_id, actor_email, action, entity_type, entity_id, details)
  values (
    auth.uid(),
    coalesce(auth.jwt() ->> 'email', ''),
    lower(tg_op),
    tg_table_name,
    entity_id,
    case
      when tg_op = 'INSERT' then jsonb_build_object('new', to_jsonb(new))
      when tg_op = 'UPDATE' then jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new))
      else jsonb_build_object('old', to_jsonb(old))
    end
  );

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_audit_appointments on appointments;
create trigger trg_audit_appointments
after insert or update or delete on appointments
for each row execute function log_audit_event();

drop trigger if exists trg_audit_enquiries on enquiries;
create trigger trg_audit_enquiries
after insert or update or delete on enquiries
for each row execute function log_audit_event();

drop trigger if exists trg_audit_doctors on doctors;
create trigger trg_audit_doctors
after insert or update or delete on doctors
for each row execute function log_audit_event();

drop trigger if exists trg_audit_services on services;
create trigger trg_audit_services
after insert or update or delete on services
for each row execute function log_audit_event();

drop trigger if exists trg_audit_blackout_dates on blackout_dates;
create trigger trg_audit_blackout_dates
after insert or update or delete on blackout_dates
for each row execute function log_audit_event();

drop trigger if exists trg_audit_clinic_info on clinic_info;
create trigger trg_audit_clinic_info
after insert or update or delete on clinic_info
for each row execute function log_audit_event();

drop trigger if exists trg_audit_admin_roles on admin_roles;
create trigger trg_audit_admin_roles
after insert or update or delete on admin_roles
for each row execute function log_audit_event();

create or replace function reset_clinic_defaults()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_admin_role() is distinct from 'owner' then
    raise exception 'Only the owner can reset clinic defaults';
  end if;

  delete from appointments;
  delete from enquiries;
  delete from blackout_dates;
  delete from patients;
  delete from doctors;
  delete from services;

  insert into services (id, title, description, icon)
  values
    ('SRV001', 'General Consultation', 'Comprehensive health checkups and treatment for common illnesses. Our general physicians provide expert care for all ages.', 'Stethoscope'),
    ('SRV002', 'Skin Care', 'Advanced dermatological treatments for acne, eczema, allergies, and cosmetic concerns. Evidence-based care for healthy skin.', 'Sparkles'),
    ('SRV003', 'Dental Checkup', 'Complete dental examinations, cleanings, fillings, and orthodontic consultations. Modern dental care with a gentle touch.', 'Smile'),
    ('SRV004', 'Child Care', 'Specialized pediatric care including vaccinations, growth monitoring, nutrition advice, and treatment of childhood illnesses.', 'Heart'),
    ('SRV005', 'Physiotherapy', 'Rehabilitation and pain management through specialized exercises, manual therapy, and modern physiotherapy techniques.', 'Activity'),
    ('SRV006', 'Women''s Health', 'Confidential consultations for reproductive health, pregnancy care, menstrual concerns, and preventive screening.', 'Heart')
  on conflict (id) do update set
    title = excluded.title,
    description = excluded.description,
    icon = excluded.icon;

  insert into doctors (id, name, specialization, service_ids, experience, available_days, available_slots, consultation_fee, education, image, about)
  values
    ('DOC001', 'Dr. Suman Adhikari', 'General Physician', '{SRV001}', 15, '{Mon,Tue,Wed,Thu,Fri,Sat}', '{09:00,09:30,10:00,10:30,11:00,11:30,14:00,14:30,15:00,15:30,16:00}', 800, 'MBBS, MD (Internal Medicine)', '', 'Experienced general physician with over 15 years in internal medicine. Specializes in preventive care, family health, and chronic disease management.'),
    ('DOC002', 'Dr. Nisha Shrestha', 'Dermatologist', '{SRV002}', 10, '{Mon,Tue,Wed,Thu,Fri}', '{10:00,10:30,11:00,11:30,14:00,14:30,15:00,15:30,16:00,16:30}', 1200, 'MBBS, MD (Dermatology)', '', 'Dermatologist with expertise in acne, allergies, pigmentation, and cosmetic skin care for Nepal''s climate and urban environment.'),
    ('DOC003', 'Dr. Bikash Karki', 'Dentist', '{SRV003}', 12, '{Mon,Tue,Wed,Thu,Fri,Sat}', '{09:00,09:30,10:00,10:30,11:00,11:30,14:00,14:30,15:00,15:30}', 1000, 'BDS, MDS (Orthodontics)', '', 'Skilled dentist specializing in orthodontics and cosmetic dentistry. Known for gentle treatment and modern dental care.'),
    ('DOC004', 'Dr. Pratiksha Gurung', 'Pediatrician', '{SRV004}', 8, '{Mon,Tue,Wed,Thu,Fri}', '{09:00,09:30,10:00,10:30,11:00,14:00,14:30,15:00,15:30}', 900, 'MBBS, MD (Pediatrics)', '', 'Compassionate pediatrician dedicated to children''s health, vaccination guidance, nutrition, and common pediatric conditions.'),
    ('DOC005', 'Dr. Ramesh Thapa', 'Physiotherapist', '{SRV005}', 14, '{Mon,Wed,Fri,Sat}', '{09:00,09:30,10:00,10:30,11:00,11:30,14:00,14:30,15:00,15:30,16:00}', 700, 'MPT (Orthopaedics), BPT', '', 'Expert physiotherapist with experience in sports injuries, post-surgery rehabilitation, and back pain management.'),
    ('DOC006', 'Dr. Anjana Poudel', 'Gynecologist', '{SRV006}', 16, '{Tue,Thu,Sat}', '{10:00,10:30,11:00,11:30,14:00,14:30,15:00,15:30}', 1300, 'MBBS, MD (Obstetrics & Gynecology)', '', 'Senior gynecologist with 16 years of experience in women''s health, pregnancy care, and preventive screening.')
  on conflict (id) do update set
    name = excluded.name,
    specialization = excluded.specialization,
    service_ids = excluded.service_ids,
    experience = excluded.experience,
    available_days = excluded.available_days,
    available_slots = excluded.available_slots,
    consultation_fee = excluded.consultation_fee,
    education = excluded.education,
    image = excluded.image,
    about = excluded.about;

  insert into clinic_info (id, name, tagline, phone, email, emergency_contact, address, about, hours, stats, logo)
  values (
    1,
    'Swastha Nepal Clinic',
    'Quality Care in Nepal — Book Your Visit Online',
    '+977 9801234567',
    'contact@swasthanepalclinic.com',
    '+977 9801234568',
    'Maharajgunj, near Teaching Hospital, Kathmandu 44600, Nepal',
    'Swastha Nepal Clinic is a modern multi-specialty clinic in Kathmandu focused on accessible, affordable, and reliable healthcare for Nepali families. Our doctors provide practical care, clear guidance, and easy online appointment booking.',
    '[{"day": "Monday – Friday", "time": "9:00 AM – 7:00 PM"}, {"day": "Saturday", "time": "9:00 AM – 5:00 PM"}, {"day": "Sunday", "time": "Closed except emergency"}]',
    '[{"label": "Years Serving Nepal", "value": "8+"}, {"label": "Patients Cared For", "value": "12k+"}, {"label": "Nepali Specialists", "value": "18+"}, {"label": "Patient Satisfaction", "value": "97%"}]',
    ''
  )
  on conflict (id) do update set
    name = excluded.name,
    tagline = excluded.tagline,
    phone = excluded.phone,
    email = excluded.email,
    emergency_contact = excluded.emergency_contact,
    address = excluded.address,
    about = excluded.about,
    hours = excluded.hours,
    stats = excluded.stats,
    logo = excluded.logo;

  insert into appointments (id, patient_name, age, gender, phone, email, doctor_id, service_id, service, date, time, symptoms, status, is_follow_up, is_repeat_patient, created_at)
  values
    ('APT001', 'Sagar Shrestha', 32, 'Male', '9801234561', 'sagar.shrestha@email.com', 'DOC001', 'SRV001', 'General Consultation', '2026-07-10', '09:30', 'Persistent headache and mild fever for 3 days', 'Confirmed', false, true, '2026-07-08T10:30:00Z'),
    ('APT002', 'Asmita Karki', 27, 'Female', '9841234562', 'asmita.karki@email.com', 'DOC002', 'SRV002', 'Skin Care', '2026-07-10', '11:00', 'Acne breakouts and skin irritation', 'Confirmed', false, false, '2026-07-08T11:45:00Z'),
    ('APT003', 'Bikram Thapa', 45, 'Male', '9812345673', 'bikram.thapa@email.com', 'DOC003', 'SRV003', 'Dental Checkup', '2026-07-10', '14:00', 'Tooth pain in lower right molar', 'Pending', false, true, '2026-07-09T09:15:00Z'),
    ('APT004', 'Prerana Gurung', 5, 'Female', '9861234564', 'prerana.gurung@email.com', 'DOC004', 'SRV004', 'Child Care', '2026-07-11', '10:00', 'Cough and cold with mild fever', 'Pending', false, false, '2026-07-09T10:00:00Z'),
    ('APT005', 'Rajendra Poudel', 55, 'Male', '9851234565', 'rajendra.poudel@email.com', 'DOC005', 'SRV005', 'Physiotherapy', '2026-07-11', '14:30', 'Lower back pain after lifting heavy object', 'Confirmed', true, true, '2026-07-07T16:20:00Z'),
    ('APT006', 'Mina Lama', 30, 'Female', '9802345676', 'mina.lama@email.com', 'DOC006', 'SRV006', 'Women''s Health', '2026-07-12', '11:00', 'Routine prenatal checkup', 'Pending', true, true, '2026-07-09T08:30:00Z'),
    ('APT007', 'Rohit Neupane', 28, 'Male', '9842345677', 'rohit.neupane@email.com', 'DOC001', 'SRV001', 'General Consultation', '2026-07-09', '10:00', 'Seasonal allergy symptoms', 'Completed', false, false, '2026-07-07T14:00:00Z'),
    ('APT008', 'Anita Rai', 38, 'Female', '9813456788', 'anita.rai@email.com', 'DOC002', 'SRV002', 'Skin Care', '2026-07-09', '15:00', 'Rash on hands and arms', 'Completed', false, false, '2026-07-06T11:00:00Z'),
    ('APT009', 'Deepak Maharjan', 50, 'Male', '9863456789', 'deepak.maharjan@email.com', 'DOC003', 'SRV003', 'Dental Checkup', '2026-07-08', '09:30', 'Dental checkup and cleaning', 'Cancelled', false, true, '2026-07-05T10:15:00Z'),
    ('APT010', 'Kabita Basnet', 35, 'Female', '9803456790', 'kabita.basnet@email.com', 'DOC004', 'SRV004', 'Child Care', '2026-07-09', '11:30', 'Child vaccination follow-up', 'Completed', false, true, '2026-07-04T09:00:00Z')
  on conflict (id) do update set
    patient_name = excluded.patient_name,
    age = excluded.age,
    gender = excluded.gender,
    phone = excluded.phone,
    email = excluded.email,
    doctor_id = excluded.doctor_id,
    service_id = excluded.service_id,
    service = excluded.service,
    date = excluded.date,
    time = excluded.time,
    symptoms = excluded.symptoms,
    status = excluded.status,
    is_follow_up = excluded.is_follow_up,
    is_repeat_patient = excluded.is_repeat_patient,
    created_at = excluded.created_at;

  insert into enquiries (id, name, phone, email, subject, category, message, status, submitted_at, admin_reply, replied_at)
  values
    ('ENQ001', 'Manoj Tiwari', '9801234567', 'manoj.tiwari@email.com', 'Consultation fee query', 'Fees', 'Could you please share the consultation fee for Dr. Anjana Poudel? Do you support insurance claim documents?', 'Pending', '2026-07-08T15:30:00Z', '', null),
    ('ENQ002', 'Suman Bista', '9841234568', 'suman.bista@email.com', 'Dental braces cost', 'Treatment Enquiry', 'I am interested in getting dental braces. Could you please share the estimated cost and treatment duration?', 'Pending', '2026-07-09T09:15:00Z', '', null),
    ('ENQ003', 'Arun Khadka', '9811234569', 'arun.khadka@email.com', 'Report collection time', 'Reports', 'I completed my checkup last week. When can I collect the doctor summary and prescription copy?', 'Resolved', '2026-07-06T11:00:00Z', '', null),
    ('ENQ004', 'Pooja Tamang', '9861234570', 'pooja.tamang@email.com', 'Follow-up appointment', 'Follow-up', 'I visited Dr. Suman Adhikari last week. I need to schedule a follow-up. Can I book directly through this portal?', 'Pending', '2026-07-09T14:45:00Z', '', null),
    ('ENQ005', 'Ravi Dhakal', '9851234571', 'ravi.dhakal@email.com', 'Doctor availability on Saturday', 'Doctor Availability', 'Is Dr. Nisha Shrestha available this Saturday? I need a skin consultation urgently.', 'Resolved', '2026-07-07T16:00:00Z', '', null)
  on conflict (id) do update set
    name = excluded.name,
    phone = excluded.phone,
    email = excluded.email,
    subject = excluded.subject,
    category = excluded.category,
    message = excluded.message,
    status = excluded.status,
    submitted_at = excluded.submitted_at,
    admin_reply = excluded.admin_reply,
    replied_at = excluded.replied_at;

  delete from audit_logs;
end;
$$;
