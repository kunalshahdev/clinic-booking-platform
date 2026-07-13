import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, CalendarCheck, Stethoscope } from 'lucide-react'
import { Button } from '../ui/Button'
import { useApp } from '../../context/AppContext'
import { useLanguage } from '../../context/LanguageContext'
import { cn } from '../../lib/utils'

export function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { state } = useApp()
  const { t, toggleLanguage } = useLanguage()
  const links = [
    { to: '/', label: t.home },
    { to: '/services', label: t.services },
    { to: '/doctors', label: t.doctors },
    { to: '/book-appointment', label: t.bookAppointment },
    { to: '/enquiry', label: t.enquiry },
    { to: '/contact', label: t.contact },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 shadow-sm shadow-slate-200/60 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-primary">
          {state.clinic.logo ? (
            <img src={state.clinic.logo} alt={state.clinic.name} className="h-8 w-auto" />
          ) : (
            <>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-sm shadow-primary/30">
                <Stethoscope size={21} />
              </span>
              <span className="text-xl text-text-primary">{state.clinic.name}</span>
            </>
          )}
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={cn(
                'px-3 py-2 rounded-full text-sm font-medium transition-colors',
                pathname === l.to
                  ? 'bg-primary text-white shadow-sm shadow-primary/20'
                  : 'text-text-muted hover:text-text-primary hover:bg-surface-alt'
              )}
            >
              {l.label}
            </Link>
          ))}
          <Link
            to="/admin"
            className="px-3 py-2 rounded-full text-sm font-medium text-text-muted hover:text-text-primary hover:bg-surface-alt"
          >
            {t.admin}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleLanguage}
            className="rounded-full border border-border bg-white px-3 py-1.5 text-sm font-semibold text-primary hover:bg-surface-alt"
          >
            {t.language}
          </button>
          <Link to="/book-appointment" className="hidden md:block">
            <Button size="sm">
              <CalendarCheck size={16} />
              {t.bookNow}
            </Button>
          </Link>
          <button
            className="md:hidden p-2 rounded-full text-text-muted hover:text-text-primary hover:bg-surface-alt cursor-pointer"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-white/95 px-4 pb-4 pt-2 animate-fade-in">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className={cn(
                'block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                pathname === l.to
                  ? 'bg-primary text-white'
                  : 'text-text-muted hover:text-text-primary hover:bg-surface'
              )}
            >
              {l.label}
            </Link>
          ))}
          <Link
            to="/admin"
            onClick={() => setOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-text-muted hover:text-text-primary hover:bg-surface"
          >
            {t.admin}
          </Link>
          <div className="mt-2 px-3">
            <Link to="/book-appointment" onClick={() => setOpen(false)}>
              <Button size="sm" className="w-full">
                <CalendarCheck size={16} />
                Book Appointment
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
