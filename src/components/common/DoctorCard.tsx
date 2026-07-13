import { Link } from 'react-router-dom'
import { Star, Clock, User } from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import type { Doctor } from '../../types'

interface DoctorCardProps {
  doctor: Doctor
}

export function DoctorCard({ doctor }: DoctorCardProps) {
  return (
    <Card hover className="flex flex-col border-t-4 border-t-secondary">
      <div className="flex items-start gap-4 mb-4">
        <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/12 to-secondary/10 flex items-center justify-center shrink-0 overflow-hidden ring-1 ring-primary/10">
          {doctor.image ? (
            <img src={doctor.image} alt={doctor.name} className="h-full w-full object-cover" />
          ) : (
            <User size={28} className="text-primary" />
          )}
        </div>
        <div className="min-w-0">
          <h3 className="font-bold text-text-primary truncate">{doctor.name}</h3>
          <p className="text-sm text-primary font-semibold">{doctor.specialization}</p>
          <p className="text-xs text-text-muted mt-0.5">{doctor.education}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-text-primary">
          <Star size={14} className="text-warning" />
          {doctor.experience} years
        </div>
        <div className="flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-text-primary">
          Rs. {doctor.consultationFee}
        </div>
        <div className="flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-text-primary">
          <Clock size={14} />
          {doctor.availableDays.join(', ')}
        </div>
      </div>
      <p className="text-sm text-text-muted mb-4 line-clamp-2">{doctor.about}</p>
      <div className="mt-auto">
        <Link to="/book-appointment">
          <Button size="sm" className="w-full">
            Book Appointment
          </Button>
        </Link>
      </div>
    </Card>
  )
}
