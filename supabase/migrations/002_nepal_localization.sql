-- Nepal localization update
-- Allows Nepali mobile numbers and updates default clinic records.

alter table appointments
  drop constraint if exists appointments_phone_check,
  add constraint appointments_phone_check check (phone ~ '^(\+?977)?9[78][0-9]{8}$');

alter table enquiries
  drop constraint if exists enquiries_phone_check,
  add constraint enquiries_phone_check check (phone ~ '^(\+?977)?9[78][0-9]{8}$');

alter table clinic_info
  alter column name set default 'Swastha Nepal Clinic',
  alter column tagline set default 'Quality Care in Nepal — Book Your Visit Online',
  alter column address set default 'Maharajgunj, near Teaching Hospital, Kathmandu 44600, Nepal',
  alter column phone set default '+977 9801234567',
  alter column email set default 'contact@swasthanepalclinic.com',
  alter column emergency_contact set default '+977 9801234568',
  alter column about set default 'Swastha Nepal Clinic is a modern multi-specialty clinic in Kathmandu focused on accessible, affordable, and reliable healthcare for Nepali families.';

insert into clinic_info (id, name, tagline, address, phone, email, emergency_contact, about, hours, stats, logo)
values (
  1,
  'Swastha Nepal Clinic',
  'Quality Care in Nepal — Book Your Visit Online',
  'Maharajgunj, near Teaching Hospital, Kathmandu 44600, Nepal',
  '+977 9801234567',
  'contact@swasthanepalclinic.com',
  '+977 9801234568',
  'Swastha Nepal Clinic is a modern multi-specialty clinic in Kathmandu focused on accessible, affordable, and reliable healthcare for Nepali families. Our doctors provide practical care, clear guidance, and easy online appointment booking.',
  '[{"day": "Monday – Friday", "time": "9:00 AM – 7:00 PM"}, {"day": "Saturday", "time": "9:00 AM – 5:00 PM"}, {"day": "Sunday", "time": "Closed except emergency"}]',
  '[{"label": "Years Serving Nepal", "value": "8+"}, {"label": "Patients Cared For", "value": "12k+"}, {"label": "Nepali Specialists", "value": "18+"}, {"label": "Patient Satisfaction", "value": "97%"}]',
  ''
)
on conflict (id) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  address = excluded.address,
  phone = excluded.phone,
  email = excluded.email,
  emergency_contact = excluded.emergency_contact,
  about = excluded.about,
  hours = excluded.hours,
  stats = excluded.stats,
  logo = excluded.logo;
