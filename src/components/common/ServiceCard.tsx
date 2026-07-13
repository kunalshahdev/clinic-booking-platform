import { Link } from 'react-router-dom'
import { Stethoscope, Sparkles, Heart, Activity, Microscope, ArrowRight, Smile } from 'lucide-react'
import { Card } from '../ui/Card'
import type { Service } from '../../types'

const iconMap: Record<string, React.ReactNode> = {
  Stethoscope: <Stethoscope size={24} />,
  Sparkles: <Sparkles size={24} />,
  Smile: <Smile size={24} />,
  Heart: <Heart size={24} />,
  Activity: <Activity size={24} />,
  Microscope: <Microscope size={24} />,
}

interface ServiceCardProps {
  service: Service
}

export function ServiceCard({ service }: ServiceCardProps) {
  return (
    <Card hover className="group flex h-full flex-col border-t-4 border-t-primary">
      <div className="mb-4 rounded-xl bg-gradient-to-br from-primary/12 to-secondary/10 p-3 text-primary w-fit ring-1 ring-primary/10 transition-transform duration-200 group-hover:scale-105">
        {iconMap[service.icon] || <Stethoscope size={24} />}
      </div>
      <h3 className="font-bold text-text-primary mb-2">{service.title}</h3>
      <p className="text-sm text-text-muted leading-relaxed mb-4">{service.description}</p>
      <Link
        to="/book-appointment"
        className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-dark transition-colors"
      >
        Book Now <ArrowRight size={14} />
      </Link>
    </Card>
  )
}
