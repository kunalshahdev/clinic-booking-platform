import { useState } from 'react'
import { Search } from 'lucide-react'
import { DoctorCard } from '../components/common/DoctorCard'
import { useApp } from '../context/AppContext'

export default function Doctors() {
  const { state } = useApp()
  const [search, setSearch] = useState('')

  const specializations = [...new Set(state.doctors.map((d) => d.specialization))]
  const [filterSpec, setFilterSpec] = useState('')

  const filtered = state.doctors.filter((d) => {
    const matchSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.specialization.toLowerCase().includes(search.toLowerCase())
    const matchSpec = !filterSpec || d.specialization === filterSpec
    return matchSearch && matchSpec
  })

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-20">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <div className="mb-3 inline-flex rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
          Trusted specialists
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-3">Our Doctors</h1>
        <p className="text-text-muted max-w-xl mx-auto">
          Experienced and compassionate specialists dedicated to your health and well-being.
        </p>
      </div>

      <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-border bg-white/90 p-3 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            aria-label="Search doctors"
            placeholder="Search by name or specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border bg-white pl-10 pr-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <select
          value={filterSpec}
          onChange={(e) => setFilterSpec(e.target.value)}
          className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="">All Specializations</option>
          {specializations.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-text-muted">No doctors found matching your search.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((d) => (
            <DoctorCard key={d.id} doctor={d} />
          ))}
        </div>
      )}
    </div>
  )
}
