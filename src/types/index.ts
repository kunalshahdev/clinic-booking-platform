export interface Doctor {
  id: string
  name: string
  specialization: string
  serviceIds: string[]
  experience: number
  availableDays: string[]
  availableSlots: string[]
  consultationFee: number
  education: string
  image: string
  about: string
}

export interface Appointment {
  id: string
  patientName: string
  age: number
  gender: 'Male' | 'Female' | 'Other'
  phone: string
  email: string
  doctorId: string
  serviceId: string
  service: string
  date: string
  time: string
  symptoms: string
  adminNotes?: string
  patientId?: string
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled'
  isFollowUp: boolean
  isRepeatPatient: boolean
  createdAt: string
}

export type AdminRole = 'owner' | 'receptionist' | 'doctor' | 'viewer'

export interface AdminProfile {
  userId?: string
  role: AdminRole
  doctorId?: string
}

export interface Patient {
  id: string
  name: string
  phone: string
  email: string
  age?: number
  gender?: 'Male' | 'Female' | 'Other'
  createdAt: string
  updatedAt: string
}

export interface AuditLog {
  id: number
  actorId?: string
  actorEmail: string
  action: string
  entityType: string
  entityId: string
  details: Record<string, unknown>
  createdAt: string
}

export type EnquiryCategory =
  | 'Treatment Enquiry'
  | 'Fees'
  | 'Doctor Availability'
  | 'Reports'
  | 'Follow-up'

export interface Enquiry {
  id: string
  name: string
  phone: string
  email: string
  subject: string
  category: EnquiryCategory
  message: string
  status: 'Pending' | 'Resolved'
  submittedAt: string
  adminReply?: string
  repliedAt?: string
}

export interface Service {
  id: string
  title: string
  description: string
  icon: string
}

export interface BlackoutDate {
  date: string
  reason: string
}

export interface BookedSlot {
  doctorId: string
  date: string
  time: string
}

export interface ClinicInfo {
  name: string
  tagline: string
  address: string
  phone: string
  email: string
  emergencyContact: string
  hours: { day: string; time: string }[]
  about: string
  stats: { label: string; value: string }[]
  logo: string
}
