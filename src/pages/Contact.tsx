import { Phone, Mail, MapPin, Clock, AlertCircle } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { useApp } from '../context/AppContext'

export default function Contact() {
  const { state } = useApp()
  const c = state.clinic

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:py-20">
      <div className="mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-3">Contact Us</h1>
        <p className="text-text-muted">
          We're here to help. Reach out to us through any of the channels below.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-10">
        <Card>
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <MapPin size={20} className="text-primary mt-0.5 shrink-0" />
              <div>
                <h3 className="font-medium text-text-primary mb-1">Address</h3>
                <p className="text-sm text-text-muted">{c.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone size={20} className="text-primary mt-0.5 shrink-0" />
              <div>
                <h3 className="font-medium text-text-primary mb-1">Phone</h3>
                <a href={`tel:${c.phone}`} className="text-sm text-primary hover:text-primary-dark transition-colors">
                  {c.phone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail size={20} className="text-primary mt-0.5 shrink-0" />
              <div>
                <h3 className="font-medium text-text-primary mb-1">Email</h3>
                <a href={`mailto:${c.email}`} className="text-sm text-primary hover:text-primary-dark transition-colors">
                  {c.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-danger mt-0.5 shrink-0" />
              <div>
                <h3 className="font-medium text-text-primary mb-1">Emergency</h3>
                <a href={`tel:${c.emergencyContact}`} className="text-sm text-danger font-medium hover:text-red-600 transition-colors">
                  {c.emergencyContact}
                </a>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Clock size={18} className="text-primary" />
            Clinic Hours
          </h3>
          <div className="space-y-3">
            {c.hours.map((h) => (
              <div key={h.day} className="flex justify-between items-center pb-3 border-b border-border last:border-0 last:pb-0">
                <span className="text-sm text-text-primary font-medium">{h.day}</span>
                <span className="text-sm text-text-muted">{h.time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Map */}
      <Card>
        <h3 className="font-semibold text-text-primary mb-3">Our Location</h3>
        <div className="aspect-video rounded-lg overflow-hidden bg-surface">
          <iframe
            title="Clinic Location"
            src={`https://maps.google.com/maps?q=${encodeURIComponent(c.address)}&output=embed`}
            width="100%"
            height="100%"
            style={{ border: 0, minHeight: '300px' }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </Card>
    </div>
  )
}
