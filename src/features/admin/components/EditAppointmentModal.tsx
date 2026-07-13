import { useState } from 'react'
import toast from 'react-hot-toast'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Textarea } from '../../../components/ui/Textarea'
import { useApp } from '../../../context/AppContext'
import { formatTime, isValidEmail, isValidPhone, normalizeNepalPhone } from '../../../lib/utils'
import type { Appointment } from '../../../types'
import { dayName } from '../constants'

export function EditAppointmentModal({
  appointment,
  onClose,
}: {
  appointment: Appointment
  onClose: () => void
}) {
  const { state, dispatch } = useApp()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    patientName: appointment.patientName,
    phone: appointment.phone,
    email: appointment.email,
    age: String(appointment.age),
    gender: appointment.gender,
    serviceId: appointment.serviceId,
    doctorId: appointment.doctorId,
    date: appointment.date,
    time: appointment.time,
    status: appointment.status,
    symptoms: appointment.symptoms,
    adminNotes: appointment.adminNotes || '',
  })

  const doctorsForService = state.doctors.filter((d) => d.serviceIds.includes(form.serviceId))
  const selectedDoctor = state.doctors.find((d) => d.id === form.doctorId)
  const selectedService = state.services.find((s) => s.id === form.serviceId)
  const availableSlots = (selectedDoctor?.availableSlots || []).map((slot) => {
    const booked = state.bookedSlots.some(
      (s) =>
        s.doctorId === form.doctorId &&
        s.date === form.date &&
        s.time === slot &&
        !(appointment.doctorId === form.doctorId && appointment.date === form.date && appointment.time === slot)
    )
    const doctorWorksThatDay = !form.date || selectedDoctor?.availableDays.includes(dayName(form.date))
    return { time: slot, disabled: booked || !doctorWorksThatDay }
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.patientName.trim() || !form.phone.trim() || !form.email.trim() || !form.serviceId || !form.doctorId || !form.date || !form.time) {
      toast.error('Fill all required appointment fields')
      return
    }
    if (!isValidPhone(form.phone)) {
      toast.error('Enter a valid Nepali mobile number')
      return
    }
    if (!isValidEmail(form.email)) {
      toast.error('Enter a valid email address')
      return
    }
    setSaving(true)
    try {
      await dispatch({
        type: 'UPDATE_APPOINTMENT',
        payload: {
          ...appointment,
          patientName: form.patientName.trim(),
          phone: normalizeNepalPhone(form.phone),
          email: form.email.trim(),
          age: Number(form.age) || appointment.age,
          gender: form.gender as Appointment['gender'],
          serviceId: form.serviceId,
          doctorId: form.doctorId,
          service: selectedService?.title || appointment.service,
          date: form.date,
          time: form.time,
          status: form.status as Appointment['status'],
          symptoms: form.symptoms,
          adminNotes: form.adminNotes,
        },
      })
      toast.success('Appointment updated')
      onClose()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update appointment'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={true} onClose={onClose} title="Edit Appointment" maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Patient Name" required value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} />
          <Input label="Phone" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Age" type="number" required value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-primary">Gender</label>
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as Appointment['gender'] })} className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-text-primary shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-primary">Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Appointment['status'] })} className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-text-primary shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25">
              {['Pending', 'Confirmed', 'Completed', 'Cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-primary">Service</label>
            <select
              value={form.serviceId}
              onChange={(e) => setForm({ ...form, serviceId: e.target.value, doctorId: '', time: '' })}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-text-primary shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
            >
              {state.services.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-primary">Doctor</label>
            <select
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value, time: '' })}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-text-primary shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
            >
              <option value="">Select doctor</option>
              {doctorsForService.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <Input label="Date" type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-primary">Time</label>
            <select value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-text-primary shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25">
              <option value="">Select time</option>
              {availableSlots.map((slot) => (
                <option key={slot.time} value={slot.time} disabled={slot.disabled}>
                  {formatTime(slot.time)}{slot.disabled ? ' — unavailable' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
        <Textarea label="Patient Remarks / Symptoms" value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} />
        <Textarea label="Internal Admin Notes" value={form.adminNotes} onChange={(e) => setForm({ ...form, adminNotes: e.target.value })} placeholder="Private notes for reception/admin staff..." />
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
        </div>
      </form>
    </Modal>
  )
}
