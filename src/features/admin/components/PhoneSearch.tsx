import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useApp } from '../../../context/AppContext'

export function PhoneSearch({ onSelect }: { onSelect: (phone: string) => void }) {
  const { state } = useApp()
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    if (query.length < 3) return []
    const seen = new Set<string>()
    return state.appointments
      .filter((a) => a.phone.includes(query))
      .filter((a) => {
        if (seen.has(a.phone)) return false
        seen.add(a.phone)
        return true
      })
      .slice(0, 10)
  }, [state.appointments, query])

  return (
    <div className="relative">
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          type="text"
          aria-label="Search patients"
          placeholder="Search patient by phone..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-lg border border-border bg-white pl-9 pr-3 py-2 text-sm text-text-primary placeholder:text-text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>
      {results.length > 0 && (
        <div className="absolute z-10 mt-1 w-full rounded-lg border border-border bg-white shadow-lg">
          {results.map((a) => (
            <button
              key={a.phone}
              type="button"
              onClick={() => { onSelect(a.phone); setQuery('') }}
              className="w-full text-left px-3 py-2 text-sm hover:bg-surface transition-colors cursor-pointer border-b border-border last:border-0"
            >
              <span className="font-medium text-text-primary">{a.patientName}</span>
              <span className="text-text-muted ml-2">{a.phone}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
