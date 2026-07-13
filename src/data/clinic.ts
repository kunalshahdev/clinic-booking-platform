import type { ClinicInfo } from '../types'

export const clinicInfo: ClinicInfo = {
  name: 'Swastha Nepal Clinic',
  tagline: 'Quality Care in Nepal — Book Your Visit Online',
  address: 'Maharajgunj, near Teaching Hospital, Kathmandu 44600, Nepal',
  phone: '+977 9801234567',
  email: 'contact@swasthanepalclinic.com',
  emergencyContact: '+977 9801234568',
  about:
    'Swastha Nepal Clinic is a modern multi-specialty clinic in Kathmandu focused on accessible, affordable, and reliable healthcare for Nepali families. Our doctors provide practical care, clear guidance, and easy online appointment booking.',
  hours: [
    { day: 'Monday – Friday', time: '9:00 AM – 7:00 PM' },
    { day: 'Saturday', time: '9:00 AM – 5:00 PM' },
    { day: 'Sunday', time: 'Closed except emergency' },
  ],
  stats: [
    { label: 'Years Serving Nepal', value: '8+' },
    { label: 'Patients Cared For', value: '12k+' },
    { label: 'Nepali Specialists', value: '18+' },
    { label: 'Patient Satisfaction', value: '97%' },
  ],
  logo: '',
}
