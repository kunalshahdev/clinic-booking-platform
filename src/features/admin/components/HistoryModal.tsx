import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { StatusBadge } from '../../../components/common/StatusBadge'
import { useApp } from '../../../context/AppContext'
import { formatDate, formatTime } from '../../../lib/utils'

export function HistoryModal({
  phone,
  onClose,
}: {
  phone: string
  onClose: () => void
}) {
  const { state } = useApp()
  const visits = state.appointments.filter((a) => a.phone === phone)

  return (
    <Modal open={true} onClose={onClose} title="Patient History">
      {visits.length === 0 ? (
        <p className="text-sm text-text-muted mb-4">No previous visits found for {phone}.</p>
      ) : (
        <>
        <p className="text-sm text-text-muted mb-4">
          {visits[0].patientName} &middot; {phone} &middot; {visits.length} visit(s)
        </p>
        <div className="space-y-3 max-h-[50vh] overflow-y-auto">
          {visits.map((v) => {
            const doc = state.doctors.find((d) => d.id === v.doctorId)
            return (
              <div key={v.id} className="bg-surface rounded-lg p-3 text-sm">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-medium text-text-primary">{doc?.name || '—'}</span>
                  <StatusBadge status={v.status} />
                </div>
                <p className="text-text-muted text-xs">
                  {formatDate(v.date)} at {formatTime(v.time)} &middot; {v.service}
                </p>
                {v.symptoms && <p className="text-text-muted text-xs mt-1">{v.symptoms}</p>}
              </div>
            )
          })}
        </div>
        </>
      )}
      <div className="mt-4">
        <Button variant="outline" size="sm" onClick={onClose} className="w-full">
          Close
        </Button>
      </div>
    </Modal>
  )
}
