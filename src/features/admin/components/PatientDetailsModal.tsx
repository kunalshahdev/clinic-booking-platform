import { MessageCircle } from 'lucide-react'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { StatusBadge } from '../../../components/common/StatusBadge'
import { useApp } from '../../../context/AppContext'
import { formatDate, formatTime } from '../../../lib/utils'
import type { Appointment } from '../../../types'

export function PatientDetailsModal({
  appointment,
  onClose,
  onOpenHistory,
}: {
  appointment: Appointment
  onClose: () => void
  onOpenHistory: (phone: string) => void
}) {
  const { state } = useApp()
  const doctor = state.doctors.find((d) => d.id === appointment.doctorId)
  const visits = state.appointments
    .filter((a) => a.phone === appointment.phone)
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))
  const phoneClean = appointment.phone.replace(/[^0-9]/g, '')

  const detailRows = [
    ['Appointment ID', appointment.id],
    ['Age / Gender', `${appointment.age} / ${appointment.gender}`],
    ['Phone', appointment.phone],
    ['Email', appointment.email],
    ['Doctor', doctor?.name || '—'],
    ['Service', appointment.service],
    ['Date & Time', `${formatDate(appointment.date)} at ${formatTime(appointment.time)}`],
    ['Created', formatDate(appointment.createdAt)],
    ['Visit Type', appointment.isFollowUp ? 'Follow-up' : appointment.isRepeatPatient ? 'Repeat patient' : 'New patient'],
  ]

  return (
    <Modal open={true} onClose={onClose} title="Patient Details" maxWidth="max-w-2xl">
      <div className="space-y-5">
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-xl font-bold text-text-primary">{appointment.patientName}</h3>
            <p className="text-sm font-medium text-primary">{appointment.service}</p>
          </div>
          <StatusBadge status={appointment.status} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {detailRows.map(([label, value]) => (
            <div key={label} className="rounded-xl border border-border bg-white p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-text-muted">{label}</p>
              <p className="mt-1 text-sm font-medium text-text-primary">{value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-border bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-text-muted">Full Remarks / Symptoms</p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-text-primary">
            {appointment.symptoms || 'No remarks added by the patient.'}
          </p>
        </div>

        {appointment.adminNotes && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-amber-800">Internal Admin Notes</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-amber-950">{appointment.adminNotes}</p>
          </div>
        )}

        <div className="rounded-xl border border-border bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-text-muted">Visit Summary</p>
          <p className="mt-2 text-sm text-text-primary">
            {visits.length} appointment{visits.length === 1 ? '' : 's'} found for this phone number.
            {visits[0] && ` Last visit: ${formatDate(visits[0].date)}.`}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <a href={`tel:${appointment.phone}`}>
            <Button variant="outline" size="sm" className="w-full sm:w-auto">Call Patient</Button>
          </a>
          <a href={`https://wa.me/${phoneClean}`} target="_blank" rel="noopener noreferrer">
            <Button variant="secondary" size="sm" className="w-full sm:w-auto">
              <MessageCircle size={14} /> WhatsApp
            </Button>
          </a>
          <Button
            size="sm"
            onClick={() => {
              onClose()
              onOpenHistory(appointment.phone)
            }}
          >
            View History
          </Button>
        </div>
      </div>
    </Modal>
  )
}
