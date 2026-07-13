import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { Loader2, AlertTriangle, RefreshCw } from 'lucide-react'
import { AppProvider, useApp } from './context/AppContext'
import { LanguageProvider } from './context/LanguageContext'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Button } from './components/ui/Button'
import { Layout } from './components/layout/Layout'

const Home = lazy(() => import('./pages/Home'))
const Services = lazy(() => import('./pages/Services'))
const Doctors = lazy(() => import('./pages/Doctors'))
const BookAppointment = lazy(() => import('./pages/BookAppointment'))
const Enquiry = lazy(() => import('./pages/Enquiry'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))

function LoadingGate({ children }: { children: React.ReactNode }) {
  const { loading, error } = useApp()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 size={32} className="animate-spin text-primary mx-auto mb-3" />
          <p className="text-sm text-text-muted">Loading...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <AlertTriangle size={28} className="text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-2">Connection Error</h2>
          <p className="text-sm text-text-muted mb-6">{error}</p>
          <Button onClick={() => window.location.reload()}>
            <RefreshCw size={16} />
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <LanguageProvider>
          <AppProvider>
            <LoadingGate>
              <Suspense fallback={<div className="p-8 text-sm text-text-muted">Loading page...</div>}>
                <Routes>
                  <Route element={<Layout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/services" element={<Services />} />
                    <Route path="/doctors" element={<Doctors />} />
                    <Route path="/book-appointment" element={<BookAppointment />} />
                    <Route path="/enquiry" element={<Enquiry />} />
                    <Route path="/admin" element={<AdminDashboard />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </Suspense>
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    fontSize: '14px',
                    borderRadius: '12px',
                    padding: '12px 16px',
                  },
                }}
              />
            </LoadingGate>
          </AppProvider>
        </LanguageProvider>
      </ErrorBoundary>
    </BrowserRouter>
  )
}
