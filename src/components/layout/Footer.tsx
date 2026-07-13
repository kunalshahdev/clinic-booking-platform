import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin, Clock, Stethoscope } from 'lucide-react'
import { useApp } from '../../context/AppContext'

export function Footer() {
  const { state } = useApp()
  const c = state.clinic

  return (
    <footer className="mt-auto border-t border-primary/10 bg-[#0b2f3a] text-white">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white mb-3">
              <Stethoscope size={20} />
              {c.name}
            </Link>
            <p className="text-sm leading-relaxed text-white/70">{c.about}</p>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-3">Quick Links</h3>
            <div className="flex flex-col gap-2">
              <Link to="/" className="text-sm text-white/70 hover:text-primary-light transition-colors">Home</Link>
              <Link to="/services" className="text-sm text-white/70 hover:text-primary-light transition-colors">Services</Link>
              <Link to="/doctors" className="text-sm text-white/70 hover:text-primary-light transition-colors">Doctors</Link>
              <Link to="/book-appointment" className="text-sm text-white/70 hover:text-primary-light transition-colors">Book Appointment</Link>
              <Link to="/enquiry" className="text-sm text-white/70 hover:text-primary-light transition-colors">Enquiry</Link>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-3">Contact</h3>
            <div className="flex flex-col gap-3">
              <div className="flex items-start gap-2 text-sm text-white/70">
                <MapPin size={16} className="mt-0.5 shrink-0 text-primary-light" />
                <span>{c.address}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Phone size={16} className="shrink-0 text-primary-light" />
                <span>{c.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Mail size={16} className="shrink-0 text-primary-light" />
                <span>{c.email}</span>
              </div>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-3">Hours</h3>
            <div className="flex flex-col gap-2">
              {c.hours.map((h) => (
                <div key={h.day} className="flex items-start gap-2 text-sm text-white/70">
                  <Clock size={16} className="mt-0.5 shrink-0 text-primary-light" />
                  <div>
                    <p className="font-medium text-white/90">{h.day}</p>
                    <p>{h.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm font-medium text-amber-300">
              Emergency: {c.emergencyContact}
            </p>
          </div>
        </div>
        <div className="mt-8 border-t border-white/10 pt-6 text-center text-sm text-white/55">
          &copy; {new Date().getFullYear()} {c.name}. All Rights Reserved.
        </div>
      </div>
    </footer>
  )
}
