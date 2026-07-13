import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { CalendarCheck, CheckCircle, ArrowLeft, User, ChevronRight, MessageCircle } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import { Card } from '../components/ui/Card'
import { useApp } from '../context/AppContext'
import { formatTime, generateId, getToday, isValidEmail, isValidPhone, normalizeNepalPhone } from '../lib/utils'

const dayName = (dateStr: string) => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return days[new Date(dateStr).getDay()]
}

const genderOptions = [
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Other', label: 'Other' },
]

export default function BookAppointment() {
  const { state, dispatch } = useApp()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [submitted, setSubmitted] = useState(false)
  const [appointmentId, setAppointmentId] = useState('')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    patientName: '',
    phone: '',
    age: '',
    gender: '',
    email: '',
    serviceId: '',
    doctorId: '',
    date: '',
    time: '',
    symptoms: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const filteredDoctors = useMemo(() => {
    if (!form.serviceId) return []
    return state.doctors.filter((d) => d.serviceIds.includes(form.serviceId))
  }, [form.serviceId, state.doctors])

  const isBlackout = (dateStr: string) =>
    state.blackoutDates.some((b) => b.date === dateStr)

  const availableSlots = useMemo(() => {
    if (!form.doctorId || !form.date) return []
    const doctor = state.doctors.find((d) => d.id === form.doctorId)
    if (!doctor) return []
    const day = dayName(form.date)
    if (!doctor.availableDays.includes(day)) return []
    const booked = state.bookedSlots
      .filter((a) => a.doctorId === form.doctorId && a.date === form.date)
      .map((a) => a.time)
    return doctor.availableSlots.map((slot) => ({
      time: slot,
      booked: booked.includes(slot),
    }))
  }, [form.doctorId, form.date, state.bookedSlots, state.doctors])

  const today = getToday()

  const validateStep1 = () => {
    const e: Record<string, string> = {}
    if (!form.patientName.trim()) e.patientName = 'Patient name is required'
    if (!form.phone.trim()) e.phone = 'Phone number is required'
    else if (!isValidPhone(form.phone)) e.phone = 'Enter a valid 10-digit phone number'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateStep2 = () => {
    const e: Record<string, string> = {}
    if (!form.age || parseInt(form.age) < 1 || parseInt(form.age) > 150) e.age = 'Valid age is required'
    if (!form.gender) e.gender = 'Please select gender'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!isValidEmail(form.email)) e.email = 'Enter a valid email address'
    if (!form.serviceId) e.serviceId = 'Please select a service'
    if (!form.doctorId) e.doctorId = 'Please select a doctor'
    if (!form.date) e.date = 'Please select a date'
    if (form.date && isBlackout(form.date)) e.date = 'This date is unavailable (clinic holiday)'
    if (!form.time) e.time = 'Please select a time slot'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validateStep2()) return
    setLoading(true)
    const id = generateId()
    const service = state.services.find((s) => s.id === form.serviceId)
    try {
      await dispatch({
        type: 'ADD_APPOINTMENT',
        payload: {
          id,
          patientName: form.patientName,
          age: parseInt(form.age),
          gender: form.gender as 'Male' | 'Female' | 'Other',
          phone: normalizeNepalPhone(form.phone),
          email: form.email,
          doctorId: form.doctorId,
          serviceId: form.serviceId,
          service: service?.title || '',
          date: form.date,
          time: form.time,
          symptoms: form.symptoms,
          status: 'Pending',
          isFollowUp: false,
          isRepeatPatient: false,
          createdAt: new Date().toISOString(),
        },
      })
      setAppointmentId(id)
      setSubmitted(true)
      toast.success('Appointment booked successfully!')
    } catch (err) {
      const message = err instanceof Error && err.message.toLowerCase().includes('duplicate')
        ? 'That slot was just booked. Please choose another time.'
        : 'Failed to book appointment. Please try again.'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    const doctor = state.doctors.find((d) => d.id === form.doctorId)
    const service = state.services.find((s) => s.id === form.serviceId)
    const waLink = `https://wa.me/${state.clinic.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi, I just booked an appointment (ID: ${appointmentId}) at ${state.clinic.name}. Please confirm.`)}`
    return (
      <div className="mx-auto max-w-lg px-4 py-12 md:py-20">
        <Card className="text-center">
          <div className="mb-4 mx-auto w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
            <CheckCircle size={36} className="text-accent" />
          </div>
          <h2 className="text-2xl font-bold text-text-primary mb-2">Booking Confirmed!</h2>
          <p className="text-text-muted mb-6">
            Your appointment has been booked. Please save your Appointment ID below.
          </p>
          <div className="text-left bg-surface rounded-lg p-4 mb-6 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-text-muted">Appointment ID</span>
              <span className="font-mono font-semibold text-text-primary">{appointmentId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Patient</span>
              <span className="font-medium text-text-primary">{form.patientName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Doctor</span>
              <span className="font-medium text-text-primary">{doctor?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Service</span>
              <span className="font-medium text-text-primary">{service?.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Date</span>
              <span className="font-medium text-text-primary">{form.date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Time</span>
              <span className="font-medium text-text-primary">{formatTime(form.time)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Status</span>
              <span className="font-medium text-warning">Pending</span>
            </div>
          </div>
          <div className="space-y-3">
            <a href={waLink} target="_blank" rel="noopener noreferrer">
              <Button variant="secondary" className="w-full">
                <MessageCircle size={16} /> Confirm via WhatsApp
              </Button>
            </a>
            <p className="text-xs text-text-muted">
              Need to cancel or reschedule? Contact the clinic with this appointment ID.
            </p>
          </div>
          <div className="mt-4 flex gap-3 justify-center">
            <Button variant="outline" onClick={() => navigate('/')}>
              Go to Home
            </Button>
            <Button onClick={() => { setSubmitted(false); setStep(1); setForm({ patientName: '', phone: '', age: '', gender: '', email: '', serviceId: '', doctorId: '', date: '', time: '', symptoms: '' }) }}>
              Book Another
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-20">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-2">Book Appointment</h1>
        <p className="text-text-muted">
          Step {step} of 2 — {step === 1 ? 'Tell us who you are' : 'Choose your appointment details'}
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= 1 ? 'bg-primary text-white' : 'bg-surface text-text-muted'}`}>1</div>
        <div className="h-0.5 flex-1 rounded bg-border" />
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= 2 ? 'bg-primary text-white' : 'bg-surface text-text-muted'}`}>2</div>
      </div>

      {step === 1 && (
        <Card>
          <h2 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
            <User size={18} className="text-primary" />
            Your Contact Information
          </h2>
          <div className="space-y-4">
            <Input
              label="Full Name"
              required
              value={form.patientName}
              onChange={(e) => setForm({ ...form, patientName: e.target.value })}
              error={errors.patientName}
              placeholder="e.g. Sagar Shrestha"
            />
            <Input
              label="Phone Number"
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              error={errors.phone}
              placeholder="10-digit mobile number"
            />
            <p className="text-xs text-text-muted">We will confirm via WhatsApp on this number</p>
            <div className="flex gap-3 justify-end pt-2">
              <Button variant="outline" onClick={() => navigate('/')}>
                Cancel
              </Button>
              <Button onClick={() => { if (validateStep1()) setStep(2) }}>
                Continue <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </Card>
      )}

      {step === 2 && (
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit() }}>
          <Card>
            <h2 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
              <CalendarCheck size={18} className="text-primary" />
              Appointment Details
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Age" type="number" required value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} error={errors.age} />
              <Select label="Gender" required value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} options={genderOptions} placeholder="Select" error={errors.gender} />
              <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
              <Select label="Department / Service" required value={form.serviceId} onChange={(e) => { setForm({ ...form, serviceId: e.target.value, doctorId: '' }) }} options={state.services.map((s) => ({ value: s.id, label: s.title }))} placeholder="Select service" error={errors.serviceId} />
              <Select label="Doctor" required value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })} options={filteredDoctors.map((d) => ({ value: d.id, label: `${d.name} (${d.specialization})` }))} placeholder={form.serviceId ? 'Select doctor' : 'Select service first'} error={errors.doctorId} disabled={!form.serviceId} />
              <div>
                <Input label="Date" type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value, time: '' })} min={today} error={errors.date} />
                {form.date && isBlackout(form.date) && (
                  <p className="text-xs text-danger mt-1">This date is closed — clinic holiday</p>
                )}
              </div>
            </div>
            <div className="mt-4">
              <label className="text-sm font-medium text-text-primary block mb-1.5">
                Time <span className="text-danger">*</span>
              </label>
              {!form.date || !form.doctorId ? (
                <div className="rounded-lg border border-border bg-surface p-3 text-sm text-text-muted text-center">
                  Select doctor and date first
                </div>
              ) : availableSlots.length === 0 ? (
                <div className="rounded-lg border border-border bg-surface p-3 text-sm text-text-muted text-center">
                  No slots available for this date
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[160px] overflow-y-auto">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={slot.booked}
                      onClick={() => setForm({ ...form, time: slot.time })}
                      className={`py-2.5 px-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer min-h-[40px] ${
                        form.time === slot.time
                          ? 'border-primary bg-primary text-white'
                          : slot.booked
                          ? 'border-border bg-surface text-text-muted line-through cursor-not-allowed'
                          : 'border-border bg-white text-text-primary hover:border-primary'
                      }`}
                    >
                      {formatTime(slot.time)}
                    </button>
                  ))}
                </div>
              )}
              {errors.time && <p className="text-xs text-danger mt-1">{errors.time}</p>}
            </div>
            <div className="mt-4">
              <Textarea label="Symptoms / Notes" value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} placeholder="Describe your symptoms briefly (optional)..." />
            </div>
          </Card>

          <div className="flex gap-3 justify-between mt-6">
            <Button variant="outline" type="button" onClick={() => setStep(1)}>
              <ArrowLeft size={16} /> Back
            </Button>
            <Button type="submit" size="lg" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Booking...
                </span>
              ) : (
                <><CalendarCheck size={18} /> Confirm</>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
