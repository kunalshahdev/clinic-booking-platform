import { Badge } from '../ui/Badge'
import type { Appointment, Enquiry } from '../../types'

type Status = Appointment['status'] | Enquiry['status']

const variantMap: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default'> = {
  Confirmed: 'success',
  Completed: 'info',
  Pending: 'warning',
  Cancelled: 'danger',
  Resolved: 'success',
}

export function StatusBadge({ status }: { status: Status }) {
  return <Badge variant={variantMap[status] || 'default'}>{status}</Badge>
}
