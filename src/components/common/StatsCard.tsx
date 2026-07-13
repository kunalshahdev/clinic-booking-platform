import { type ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface StatsCardProps {
  icon: ReactNode
  label: string
  value: string | number
  className?: string
}

export function StatsCard({ icon, label, value, className }: StatsCardProps) {
  return (
    <div className={cn('rounded-xl border border-border bg-white p-4 flex items-center gap-4', className)}>
      <div className="rounded-lg bg-primary/10 p-3 text-primary">{icon}</div>
      <div>
        <p className="text-2xl font-bold text-text-primary">{value}</p>
        <p className="text-sm text-text-muted">{label}</p>
      </div>
    </div>
  )
}
