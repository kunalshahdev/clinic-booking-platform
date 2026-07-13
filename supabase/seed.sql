-- Seed data for Nepal clinic development

insert into clinic_info (id, name, tagline, phone, email, emergency_contact, address, about, hours, stats)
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
  '[{"label": "Years Serving Nepal", "value": "8+"}, {"label": "Patients Cared For", "value": "12k+"}, {"label": "Nepali Specialists", "value": "18+"}, {"label": "Patient Satisfaction", "value": "97%"}]'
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
  stats = excluded.stats;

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
