export const SPECIALIZATIONS = [
  'General Physician',
  'Dermatologist',
  'Dentist',
  'Pediatrician',
  'Physiotherapist',
  'Gynecologist',
  'Cardiologist',
  'Orthopedic',
  'ENT Specialist',
  'Ophthalmologist',
]

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export const dayName = (dateStr: string) => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return days[new Date(dateStr).getDay()]
}
