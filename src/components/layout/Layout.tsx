import { Outlet, useLocation } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import { useApp } from '../../context/AppContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export function Layout() {
  const { pathname } = useLocation()
  const { state } = useApp()
  const isAdmin = pathname.startsWith('/admin')
  const title = isAdmin ? `Admin — ${state.clinic.name}` : state.clinic.name

  useDocumentTitle(title)

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {!isAdmin && (
        <a
          href={`https://wa.me/${state.clinic.phone.replace(/[^0-9]/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-green-500 pl-4 pr-5 py-3 text-white shadow-lg hover:bg-green-600 transition-colors"
        >
          <MessageCircle size={20} />
          <span className="text-sm font-medium hidden sm:inline">Chat on WhatsApp</span>
        </a>
      )}
    </>
  )
}
