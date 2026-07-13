import { Link } from 'react-router-dom'
import { CalendarCheck, Phone, Shield, Clock, ArrowRight, CheckCircle, HeartPulse, MapPin } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ServiceCard } from '../components/common/ServiceCard'
import { DoctorCard } from '../components/common/DoctorCard'
import { useApp } from '../context/AppContext'
import { useLanguage } from '../context/LanguageContext'

export default function Home() {
  const { state } = useApp()
  const { t, language } = useLanguage()
  const c = state.clinic

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[linear-gradient(135deg,#e4f7f3_0%,#ffffff_42%,#e6efff_100%)]">
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-[1.02fr_0.98fr] md:py-24">
          <div className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-white px-3.5 py-2 text-sm font-semibold text-primary shadow-sm">
              <HeartPulse size={16} />
              {language === 'ne' ? 'काठमाडौंमा आधुनिक बहु-विशेषज्ञ सेवा' : 'Modern multi-specialty care in Kathmandu'}
            </div>
            <h1 className="mb-5 text-4xl font-bold leading-tight text-text-primary md:text-5xl lg:text-6xl">
              {c.tagline}
            </h1>
            <p className="mb-8 max-w-xl text-lg leading-relaxed text-text-muted">
              {c.about}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link to="/book-appointment">
                <Button size="lg" className="w-full sm:w-auto">
                  <CalendarCheck size={20} />
                  {t.bookAppointment}
                </Button>
              </Link>
              <a href={`tel:${c.phone}`}>
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  <Phone size={20} />
                  {t.callUs}
                </Button>
              </a>
            </div>
            <div className="mt-7 grid gap-3 text-sm sm:grid-cols-2">
              <span className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 font-medium text-text-primary shadow-sm">
                <CheckCircle size={16} className="text-accent" />
                Instant booking confirmation
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 font-medium text-text-primary shadow-sm">
                <MapPin size={16} className="text-secondary" />
                Maharajgunj, Kathmandu
              </span>
            </div>
          </div>
          <div className="relative z-10">
            <div className="absolute -left-5 -top-5 hidden rounded-2xl border border-border bg-white px-4 py-3 shadow-xl shadow-primary/10 md:block">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Today</p>
              <p className="text-lg font-bold text-text-primary">Online slots open</p>
            </div>
            <div className="overflow-hidden rounded-[1.75rem] border border-white bg-white p-2 shadow-2xl shadow-primary/15">
              <img
                src="/clinic-hero.png"
                alt="Doctor speaking with a patient in a modern clinic"
                className="aspect-[5/4] w-full rounded-[1.25rem] object-cover object-center md:aspect-[4/5]"
              />
            </div>
            <div className="absolute -bottom-5 right-5 rounded-2xl border border-primary/20 bg-white px-4 py-3 shadow-xl shadow-slate-200/80">
              <p className="text-sm font-semibold text-text-primary">Avg. wait time</p>
              <p className="text-2xl font-bold text-primary">15 min</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {c.stats.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-border bg-surface px-4 py-5 text-center shadow-sm">
                <p className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm font-medium text-text-muted mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-3">Why Choose {c.name}?</h2>
            <p className="text-text-muted max-w-xl mx-auto">
              We make healthcare simple, accessible, and stress-free for you and your family.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: <Shield size={28} />,
                title: 'Experienced Doctors',
                desc: 'Qualified specialists with years of clinical experience and a patient-first approach.',
              },
              {
                icon: <CalendarCheck size={28} />,
                title: 'Easy Online Booking',
                desc: 'Book appointments in seconds, anytime, anywhere. No more waiting on hold.',
              },
              {
                icon: <Clock size={28} />,
                title: 'Minimal Wait Time',
                desc: 'We respect your time. Scheduled appointments with minimal waiting at the clinic.',
              },
            ].map((item) => (
              <Card key={item.title} hover className="border-t-4 border-t-primary">
                <div className="mb-4 rounded-xl bg-primary/10 p-3 text-primary w-fit ring-1 ring-primary/10">{item.icon}</div>
                <h3 className="font-semibold text-text-primary mb-2">{item.title}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{item.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <section className="py-16 bg-surface border-y border-border">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-2">Our Services</h2>
              <p className="text-text-muted">Comprehensive healthcare under one roof</p>
            </div>
            <Link
              to="/services"
              className="hidden sm:flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
            >
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {state.services.slice(0, 3).map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
          <div className="mt-6 text-center sm:hidden">
            <Link to="/services">
              <Button variant="outline" size="sm">
                View All <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Doctors Preview */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-2">Our Doctors</h2>
              <p className="text-text-muted">Meet our team of experienced doctors</p>
            </div>
            <Link
              to="/doctors"
              className="hidden sm:flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
            >
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {state.doctors.slice(0, 3).map((d) => (
              <DoctorCard key={d.id} doctor={d} />
            ))}
          </div>
          <div className="mt-6 text-center sm:hidden">
            <Link to="/doctors">
              <Button variant="outline" size="sm">
                View All <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-[linear-gradient(135deg,#006A67,#1D4ED8)] py-16">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Ready to Book Your Appointment?
          </h2>
          <p className="text-white/80 mb-8 max-w-lg mx-auto">
            Skip the queue. Book online in under 2 minutes and get instant confirmation.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/book-appointment">
              <Button variant="secondary" size="lg">
                <CalendarCheck size={20} />
                Book Now
              </Button>
            </Link>
            <a href={`tel:${c.phone}`}>
              <Button variant="ghost" size="lg" className="text-white hover:text-white hover:bg-white/10">
                <Phone size={20} />
                {c.phone}
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
