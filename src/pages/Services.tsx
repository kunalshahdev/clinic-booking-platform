import { ServiceCard } from '../components/common/ServiceCard'
import { useApp } from '../context/AppContext'

export default function Services() {
  const { state } = useApp()

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-20">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <div className="mb-3 inline-flex rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
          Care for every visit
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-3">Our Services</h1>
        <p className="text-text-muted max-w-xl mx-auto">
          We offer a wide range of medical services delivered by experienced specialists in a comfortable environment.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {state.services.map((s) => (
          <ServiceCard key={s.id} service={s} />
        ))}
      </div>
    </div>
  )
}
