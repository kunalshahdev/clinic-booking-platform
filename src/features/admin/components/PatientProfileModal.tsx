import { CalendarDays, Clock, Shield, XCircle } from 'lucide-react'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { StatsCard } from '../../../components/common/StatsCard'
import { StatusBadge } from '../../../components/common/StatusBadge'
import { useApp } from '../../../context/AppContext'
import { formatDate, formatTime } from '../../../lib/utils'

export function PatientProfileModal({
  phone,
  onClose,
}: {
  phone: string
  onClose: () => void
}) {
  const { state } = useApp()
  const visits = state.appointments
    .filter((a) => a.phone === phone)
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))
  const latest = visits[0]
  const completed = visits.filter((v) => v.status === 'Completed').length
  const cancelled = visits.filter((v) => v.status === 'Cancelled').length

  if (!latest) {
    return (
      <Modal open={true} onClose={onClose} title="Patient Profile">
        <p className="text-sm text-text-muted">No patient record found.</p>
      </Modal>
    )
  }

  return (
    <Modal open={true} onClose={onClose} title="Patient Profile" maxWidth="max-w-3xl">
      <div className="space-y-5">
        <div className="rounded-xl border border-border bg-surface p-4">
          <h3 className="text-xl font-bold text-text-primary">{latest.patientName}</h3>
          <p className="text-sm text-text-muted">{latest.phone} &middot; {latest.email}</p>
          <p className="text-sm text-text-muted">{latest.age} years &middot; {latest.gender}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <StatsCard icon={<CalendarDays size={18} />} label="Visits" value={visits.length} />
          <StatsCard icon={<Shield size={18} />} label="Completed" value={completed} />
          <StatsCard icon={<XCircle size={18} />} label="Cancelled" value={cancelled} />
          <StatsCard icon={<Clock size={18} />} label="Last Visit" value={formatDate(latest.date)} />
        </div>
        <div className="space-y-3 max-h-[45vh] overflow-y-auto">
          {visits.map((visit) => {
            const doctor = state.doctors.find((d) => d.id === visit.doctorId)
            return (
              <div key={visit.id} className="rounded-xl border border-border bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-text-primary">{formatDate(visit.date)} at {formatTime(visit.time)}</p>
                    <p className="text-sm text-text-muted">{doctor?.name || 'Doctor'} &middot; {visit.service}</p>
                  </div>
                  <StatusBadge status={visit.status} />
                </div>
                {visit.symptoms && <p className="mt-3 text-sm text-text-primary whitespace-pre-wrap">{visit.symptoms}</p>}
                {visit.adminNotes && <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-950">{visit.adminNotes}</p>}
              </div>
            )
          })}
        </div>
        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>Close</Button>
        </div>
      </div>
    </Modal>
  )
}
