import { useState, useMemo, useCallback, useRef, useEffect, type ReactNode } from 'react'
import {
  CalendarDays, Clock, MessageSquare, XCircle, Users, Search,
  Settings, Shield, Lock, Download, MessageCircle,
  QrCode, BarChart3, UserCog, ClipboardList, Stethoscope,
  ClipboardCheck, UserRound,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { StatsCard } from '../components/common/StatsCard'
import { EmptyState } from '../components/common/EmptyState'
import { StatusBadge } from '../components/common/StatusBadge'
import { useApp } from '../context/AppContext'
import { supabase } from '../lib/supabase'
import { formatDate, formatTime, getToday } from '../lib/utils'
import type { Appointment, AdminProfile } from '../types'
import { seedAppointments, seedEnquiries } from '../data/seed'
import {
  ConfirmDialog,
  EditAppointmentModal,
  formatAuthError,
  HistoryModal,
  Pagination,
  PatientDetailsModal,
  PatientProfileModal,
  PhoneSearch,
  SettingsPanel,
} from '../features/admin'

type Tab = 'appointments' | 'calendar' | 'patients' | 'enquiries' | 'reports' | 'staff' | 'audit' | 'settings'

const LIST_PAGE_SIZE = 10
const tabIcons: Record<Tab, ReactNode> = {
  appointments: <ClipboardCheck size={15} />,
  calendar: <CalendarDays size={15} />,
  patients: <Users size={15} />,
  enquiries: <MessageSquare size={15} />,
  reports: <BarChart3 size={15} />,
  staff: <UserCog size={15} />,
  audit: <ClipboardList size={15} />,
  settings: <Settings size={15} />,
}

const tabLabels: Record<Tab, string> = {
  appointments: 'Appointments',
  calendar: 'Calendar',
  patients: 'Patients',
  enquiries: 'Enquiries',
  reports: 'Reports',
  staff: 'Staff',
  audit: 'Audit',
  settings: 'Settings',
}

function pageItems<T>(items: T[], page: number) {
  return items.slice((page - 1) * LIST_PAGE_SIZE, page * LIST_PAGE_SIZE)
}

export default function AdminDashboard() {
  const { state, dispatch, session, adminProfile } = useApp()
  const [emailInput, setEmailInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')
  const [demoMode, setDemoMode] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [roleForm, setRoleForm] = useState<{ userId: string; role: AdminProfile['role']; doctorId: string }>({
    userId: '',
    role: 'viewer',
    doctorId: '',
  })
  const [editingRoleUserId, setEditingRoleUserId] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('appointments')
  const [search, setSearch] = useState('')
  const [filterDoctor, setFilterDoctor] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterService, setFilterService] = useState('')
  const [selectedPhone, setSelectedPhone] = useState<string | null>(null)
  const [profilePhone, setProfilePhone] = useState<string | null>(null)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null)
  const [replyEnquiryId, setReplyEnquiryId] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [showQR, setShowQR] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [appointmentPage, setAppointmentPage] = useState(1)
  const [patientPage, setPatientPage] = useState(1)
  const [enquiryPage, setEnquiryPage] = useState(1)
  const [staffPage, setStaffPage] = useState(1)
  const [auditPage, setAuditPage] = useState(1)
  const [roleToDelete, setRoleToDelete] = useState<string | null>(null)
  const [deleteRoleLoading, setDeleteRoleLoading] = useState(false)
  const lastSeenAt = useRef(Date.now().toString())
  useEffect(() => {
    try { lastSeenAt.current = localStorage.getItem('adminLastSeenAt') || Date.now().toString() } catch {}
  }, [])

  useEffect(() => {
    try { localStorage.setItem('adminLastSeenAt', Date.now().toString()) } catch {}
  }, [])

  const isNewAppointment = useCallback((createdAt: string) => {
    return new Date(createdAt).getTime() > Number(lastSeenAt.current)
  }, [])

  const today = getToday()
  const tomorrowDate = new Date()
  tomorrowDate.setDate(tomorrowDate.getDate() + 1)
  const tomorrow = `${tomorrowDate.getFullYear()}-${String(tomorrowDate.getMonth() + 1).padStart(2, '0')}-${String(tomorrowDate.getDate()).padStart(2, '0')}`
  const dashboardProfile: AdminProfile | null = demoMode ? { role: 'receptionist' } : adminProfile
  const isDoctorPortal = dashboardProfile?.role === 'doctor'
  const portalDoctor = isDoctorPortal
    ? state.doctors.find((d) => d.id === dashboardProfile?.doctorId)
    : null
  const visibleAppointments = useMemo(() => {
    if (!isDoctorPortal || !dashboardProfile?.doctorId) return state.appointments
    return state.appointments.filter((a) => a.doctorId === dashboardProfile.doctorId)
  }, [dashboardProfile?.doctorId, isDoctorPortal, state.appointments])

  const stats = useMemo(() => ({
    total: visibleAppointments.length,
    today: visibleAppointments.filter((a) => a.date === today).length,
    pendingEnquiries: state.enquiries.filter((e) => e.status === 'Pending').length,
    cancelled: visibleAppointments.filter((a) => a.status === 'Cancelled').length,
    repeatPatients: visibleAppointments.filter((a) => a.isRepeatPatient).length,
    newAppointments: visibleAppointments.filter((a) => isNewAppointment(a.createdAt)).length,
  }), [visibleAppointments, state.enquiries, today, isNewAppointment])

  const reports = useMemo(() => {
    const active = visibleAppointments.filter((a) => a.status !== 'Cancelled')
    const completed = visibleAppointments.filter((a) => a.status === 'Completed')
    const serviceCounts = new Map<string, number>()
    const doctorCounts = new Map<string, number>()
    for (const a of active) {
      serviceCounts.set(a.service, (serviceCounts.get(a.service) || 0) + 1)
      const doctor = state.doctors.find((d) => d.id === a.doctorId)?.name || 'Unknown doctor'
      doctorCounts.set(doctor, (doctorCounts.get(doctor) || 0) + 1)
    }
    return {
      active: active.length,
      completed: completed.length,
      completionRate: visibleAppointments.length ? Math.round((completed.length / visibleAppointments.length) * 100) : 0,
      serviceCounts: Array.from(serviceCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5),
      doctorCounts: Array.from(doctorCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5),
      enquiryConversion: state.enquiries.length ? Math.round((state.enquiries.filter((e) => e.status === 'Resolved').length / state.enquiries.length) * 100) : 0,
    }
  }, [visibleAppointments, state.doctors, state.enquiries])

  const calendarDays = useMemo(() => {
    const start = new Date(today)
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start)
      date.setDate(start.getDate() + index)
      const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      return {
        date: value,
        label: date.toLocaleDateString('en-NP', { weekday: 'short', month: 'short', day: 'numeric' }),
        appointments: visibleAppointments
          .filter((a) => a.date === value)
          .sort((a, b) => a.time.localeCompare(b.time)),
      }
    })
  }, [visibleAppointments, today])

  const tomorrowAppointments = useMemo(
    () => visibleAppointments.filter((a) => a.date === tomorrow && a.status !== 'Completed' && a.status !== 'Cancelled'),
    [visibleAppointments, tomorrow]
  )

  const upcomingAppointments = useMemo(() => {
    const now = new Date()
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    return visibleAppointments
      .filter((a) =>
        a.status !== 'Completed' &&
        a.status !== 'Cancelled' &&
        (a.date > today || (a.date === today && a.time >= currentTime))
      )
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
      .slice(0, 8)
  }, [visibleAppointments, today])

  const todayQueue = useMemo(() => {
    return visibleAppointments
      .filter((a) => a.date === today && a.status !== 'Cancelled')
      .sort((a, b) => a.time.localeCompare(b.time))
  }, [visibleAppointments, today])

  const nextPatient = todayQueue.find((a) => a.status !== 'Completed') || upcomingAppointments[0]

  const uniquePatients = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; visits: number; lastVisit: string }>()
    for (const a of visibleAppointments) {
      const existing = map.get(a.phone)
      if (existing) {
        existing.visits++
        if (a.date > existing.lastVisit) existing.lastVisit = a.date
      } else {
        map.set(a.phone, { name: a.patientName, phone: a.phone, visits: 1, lastVisit: a.date })
      }
    }
    return Array.from(map.values()).sort((a, b) => b.visits - a.visits)
  }, [visibleAppointments])

  const filteredAppointments = useMemo(() => {
    return visibleAppointments.filter((a) => {
      const doctor = state.doctors.find((d) => d.id === a.doctorId)
      const matchSearch =
        a.patientName.toLowerCase().includes(search.toLowerCase()) ||
        a.phone.includes(search) ||
        a.email.toLowerCase().includes(search.toLowerCase()) ||
        (doctor?.name.toLowerCase().includes(search.toLowerCase()))
      const matchDoctor = !filterDoctor || a.doctorId === filterDoctor
      const matchStatus = !filterStatus || a.status === filterStatus
      const matchService = !filterService || a.service === filterService
      return matchSearch && matchDoctor && matchStatus && matchService
    })
  }, [visibleAppointments, state.doctors, search, filterDoctor, filterStatus, filterService])

  const filteredEnquiries = useMemo(() => {
    return state.enquiries.filter((e) => {
      const matchSearch =
        e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.subject.toLowerCase().includes(search.toLowerCase()) ||
        e.phone.includes(search)
      const matchStatus = !filterStatus || e.status === filterStatus
      return matchSearch && matchStatus
    })
  }, [state.enquiries, search, filterStatus])

  const pagedAppointments = useMemo(() => pageItems(filteredAppointments, appointmentPage), [filteredAppointments, appointmentPage])
  const pagedPatients = useMemo(() => pageItems(uniquePatients, patientPage), [uniquePatients, patientPage])
  const pagedEnquiries = useMemo(() => pageItems(filteredEnquiries, enquiryPage), [filteredEnquiries, enquiryPage])
  const pagedStaffRoles = useMemo(() => pageItems(state.adminRoles, staffPage), [state.adminRoles, staffPage])
  const pagedAuditLogs = useMemo(() => pageItems(state.auditLogs, auditPage), [state.auditLogs, auditPage])

  useEffect(() => {
    setAppointmentPage(1)
    setPatientPage(1)
    setEnquiryPage(1)
  }, [search, filterDoctor, filterStatus, filterService])

  const updateStatus = async (id: string, status: Appointment['status']) => {
    if (demoMode) {
      toast('The sample dashboard is read-only')
      return
    }
    setUpdatingId(id)
    try {
      await dispatch({ type: 'UPDATE_APPOINTMENT_STATUS', payload: { id, status } })
      toast.success(`Appointment ${status.toLowerCase()}`)
    } catch {
      toast.error('Failed to update appointment')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleOpenConfirmationWhatsApp = (apt: Appointment) => {
    if (demoMode) {
      toast('Messages are disabled for fictional demo patients')
      return
    }
    const phoneClean = apt.phone.replace(/[^0-9]/g, '')
    const msg = encodeURIComponent(
      `Your appointment at ${state.clinic.name} is confirmed!\n\n📅 Date: ${formatDate(apt.date)}\n⏰ Time: ${formatTime(apt.time)}\n👨‍⚕️ Doctor: ${state.doctors.find((d) => d.id === apt.doctorId)?.name || ''}\n📋 Service: ${apt.service}\n\nPlease arrive 10 minutes early.`
    )
    window.open(`https://wa.me/${phoneClean}?text=${msg}`, '_blank')
  }

  const resolveEnquiry = async (id: string) => {
    if (demoMode) {
      toast('The sample dashboard is read-only')
      return
    }
    try {
      await dispatch({ type: 'RESOLVE_ENQUIRY', payload: id })
      toast.success('Enquiry marked as resolved')
    } catch {
      toast.error('Failed to resolve enquiry')
    }
  }

  const handleReply = async (id: string) => {
    if (demoMode) {
      toast('The sample dashboard is read-only')
      return
    }
    if (!replyText.trim()) {
      toast.error('Please enter a reply')
      return
    }
    try {
      await dispatch({ type: 'REPLY_TO_ENQUIRY', payload: { id, reply: replyText } })
      toast.success('Reply saved')
      setReplyEnquiryId(null)
      setReplyText('')
    } catch {
      toast.error('Failed to save reply')
    }
  }

  const exportCSV = useCallback(() => {
    const headers = ['ID', 'Patient Name', 'Age', 'Gender', 'Phone', 'Email', 'Doctor', 'Service', 'Date', 'Time', 'Symptoms', 'Status', 'Repeat Patient', 'Created At']
    const rows = visibleAppointments.map((a) => {
      const doctor = state.doctors.find((d) => d.id === a.doctorId)
      return [
        a.id,
        a.patientName,
        a.age,
        a.gender,
        a.phone,
        a.email,
        doctor?.name || '',
        a.service,
        a.date,
        a.time,
        `"${a.symptoms.replace(/"/g, '""')}"`,
        a.status,
        a.isRepeatPatient ? 'Yes' : 'No',
        a.createdAt,
      ]
    })
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${state.clinic.name.toLowerCase().replace(/\s+/g, '-')}-appointments-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Appointments exported as CSV')
  }, [state.clinic.name, state.doctors, visibleAppointments])

  const exportBackup = useCallback(() => {
    const backup = {
      clinic: state.clinic,
      doctors: state.doctors,
      services: state.services,
      appointments: state.appointments,
      enquiries: state.enquiries,
      blackoutDates: state.blackoutDates,
      exportedAt: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${state.clinic.name.toLowerCase().replace(/\s+/g, '-')}-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Full backup downloaded')
  }, [state])

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) {
      setAuthError('Supabase credentials are not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
      return
    }
    setAuthLoading(true)
    setAuthError('')
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: emailInput.trim(),
        password: passwordInput,
      })
      if (error) throw error
    } catch (err) {
      setAuthError(formatAuthError(err))
    } finally {
      setAuthLoading(false)
    }
  }

  const handleSaveRole = async () => {
    if (!canManageRoles) {
      toast.error('Only the owner can manage staff roles')
      return
    }
    if (!roleForm.userId.trim()) {
      toast.error('Enter a Supabase Auth user ID')
      return
    }
    if (roleForm.role === 'doctor' && !roleForm.doctorId) {
      toast.error('Select a doctor for doctor portal access')
      return
    }
    try {
      await dispatch({
        type: 'UPSERT_ADMIN_ROLE',
        payload: {
          userId: roleForm.userId.trim(),
          role: roleForm.role,
          doctorId: roleForm.role === 'doctor' ? roleForm.doctorId.trim() : '',
        },
      })
      toast.success('Staff role saved')
      setRoleForm({ userId: '', role: 'viewer', doctorId: '' })
      setEditingRoleUserId(null)
    } catch {
      toast.error('Failed to save staff role')
    }
  }

  const handleDeleteRole = async (userId: string) => {
    if (!canManageRoles) {
      toast.error('Only the owner can manage staff roles')
      return
    }
    setDeleteRoleLoading(true)
    try {
      await dispatch({ type: 'DELETE_ADMIN_ROLE', payload: userId })
      if (editingRoleUserId === userId) {
        setRoleForm({ userId: '', role: 'viewer', doctorId: '' })
        setEditingRoleUserId(null)
      }
      toast.success('Staff role removed')
    } catch {
      toast.error('Failed to remove staff role')
    } finally {
      setDeleteRoleLoading(false)
      setRoleToDelete(null)
    }
  }

  const handleLogout = async () => {
    if (demoMode) {
      await dispatch({
        type: 'LOAD_ADMIN_DATA',
        payload: { appointments: [], enquiries: [], auditLogs: [], adminRoles: [] },
      })
      setDemoMode(false)
      return
    }
    if (!supabase) return
    await supabase.auth.signOut()
  }

  const handleOpenDemo = async () => {
    await dispatch({
      type: 'LOAD_ADMIN_DATA',
      payload: {
        appointments: seedAppointments,
        enquiries: seedEnquiries,
        auditLogs: [],
        adminRoles: [],
      },
    })
    setTab('appointments')
    setDemoMode(true)
  }

  const canManageRoles = dashboardProfile?.role === 'owner'
  const queueDoctors = isDoctorPortal && portalDoctor ? [portalDoctor] : state.doctors
  const visibleTabs: Tab[] =
    dashboardProfile?.role === 'owner'
      ? ['appointments', 'calendar', 'patients', 'enquiries', 'reports', 'staff', 'audit', 'settings']
      : dashboardProfile?.role === 'receptionist'
        ? ['appointments', 'calendar', 'patients', 'enquiries', 'reports', 'audit']
        : dashboardProfile?.role === 'doctor'
          ? ['appointments', 'calendar', 'patients']
          : ['appointments', 'calendar', 'patients']
  const activeTab = visibleTabs.includes(tab) ? tab : visibleTabs[0]

  if (!session && !demoMode) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <Card className="text-center">
          <div className="mb-4 mx-auto w-14 h-14 rounded-full bg-surface flex items-center justify-center">
            <Lock size={28} className="text-primary" />
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-2">Admin Access</h2>
          <p className="text-sm text-text-muted mb-6">Sign in with a Supabase Auth admin account to access {state.clinic.name} dashboard.</p>
          <p className="mb-4 rounded-lg border border-border bg-surface px-3 py-2 text-xs leading-relaxed text-text-muted">
            Staff accounts must be confirmed in Supabase Auth before they can sign in. If the login says email not confirmed, open Auth → Users and confirm that user first.
          </p>
          <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
            <Input
              label="Email"
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
            />
            <Input
              label="Password"
              type="password"
              required
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
            />
            {authError && <p className="text-sm text-danger">{authError}</p>}
            <Button type="submit" className="w-full" disabled={authLoading || !emailInput || !passwordInput}>
              <Shield size={16} /> {authLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
          <div className="my-5 flex items-center gap-3 text-xs text-text-muted">
            <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
          </div>
          <Button type="button" variant="outline" className="w-full" onClick={handleOpenDemo}>
            <Users size={16} /> View Sample Dashboard
          </Button>
          <p className="mt-3 text-xs leading-relaxed text-text-muted">
            Opens a read-only dashboard with fictional Nepali patients. No login or personal data is used.
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-10">
      {demoMode && (
        <div className="mb-4 flex flex-col gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950 sm:flex-row sm:items-center sm:justify-between">
          <p><strong>Sample dashboard:</strong> all names, phone numbers, emails and appointments below are fictional. Changes and messages are disabled.</p>
          <Button size="sm" variant="outline" onClick={handleLogout}>Exit demo</Button>
        </div>
      )}
      <div className="mb-6 rounded-2xl border border-border bg-white/95 p-5 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase text-primary">
                {isDoctorPortal ? <Stethoscope size={13} /> : <Shield size={13} />}
                {isDoctorPortal ? 'Doctor Portal' : 'Admin Dashboard'}
              </span>
              {dashboardProfile && (
                <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-text-muted">
                  {demoMode ? 'read-only demo' : dashboardProfile.role}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-text-primary md:text-3xl">
              {isDoctorPortal ? (portalDoctor?.name || 'Doctor Workspace') : state.clinic.name}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-text-muted">
              {isDoctorPortal
                ? 'Review your queue, patient details, and assigned appointments.'
                : 'Manage front-desk bookings, patients, enquiries, staff access, and clinic settings.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setTab('appointments')}>
              <ClipboardCheck size={14} /> Appointments
            </Button>
            {!isDoctorPortal && (
              <Button variant="ghost" size="sm" onClick={() => setShowQR(true)}>
                <QrCode size={14} /> QR
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={exportCSV}>
              <Download size={14} /> CSV
            </Button>
            {!isDoctorPortal && (
              <Button variant="ghost" size="sm" onClick={exportBackup}>
                <Download size={14} /> Backup
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <Lock size={14} /> {demoMode ? 'Exit demo' : 'Lock'}
            </Button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard icon={<CalendarDays size={18} />} label={isDoctorPortal ? 'My Appointments' : 'Total Appointments'} value={stats.total} />
          <StatsCard icon={<Clock size={18} />} label="Today" value={stats.today} />
          <StatsCard icon={<ClipboardCheck size={18} />} label="Completed" value={reports.completed} />
          <StatsCard icon={<XCircle size={18} />} label="Cancelled" value={stats.cancelled} />
        </div>
      </div>

      {isDoctorPortal && (
        <div className="mb-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-primary/20">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-text-primary">Today's Queue</h2>
                <p className="text-sm text-text-muted">{todayQueue.length} assigned patient{todayQueue.length === 1 ? '' : 's'}</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => setTab('calendar')}>
                Calendar
              </Button>
            </div>
            <div className="space-y-2">
              {todayQueue.length === 0 ? (
                <p className="rounded-lg bg-surface px-3 py-4 text-sm text-text-muted">No patients in your queue today.</p>
              ) : (
                todayQueue.slice(0, 6).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setSelectedAppointment(a)}
                    className="flex w-full items-center justify-between rounded-lg border border-border bg-surface px-3 py-2 text-left transition-colors hover:border-primary"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-text-primary">{formatTime(a.time)} · {a.patientName}</p>
                      <p className="truncate text-xs text-text-muted">{a.service}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </button>
                ))
              )}
            </div>
          </Card>
          <Card>
            <h2 className="mb-4 font-semibold text-text-primary">Next Patient</h2>
            {nextPatient ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-border bg-surface p-4">
                  <p className="text-lg font-bold text-text-primary">{nextPatient.patientName}</p>
                  <p className="text-sm text-text-muted">
                    {formatDate(nextPatient.date)} at {formatTime(nextPatient.time)}
                  </p>
                  <p className="mt-2 text-sm text-text-primary">{nextPatient.service}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => setSelectedAppointment(nextPatient)}>
                    <UserRound size={14} /> Details
                  </Button>
                  {nextPatient.status === 'Confirmed' && (
                    <Button size="sm" variant="secondary" onClick={() => updateStatus(nextPatient.id, 'Completed')}>
                      Complete Visit
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <p className="rounded-lg bg-surface px-3 py-4 text-sm text-text-muted">No upcoming assigned patient.</p>
            )}
          </Card>
        </div>
      )}

      {!isDoctorPortal && (
        <div className="mb-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-text-primary">Front Desk Snapshot</h2>
              <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-primary">
                {formatDate(today)}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-surface p-3">
                <p className="text-xs font-semibold uppercase text-text-muted">Pending enquiries</p>
                <p className="mt-1 text-2xl font-bold text-text-primary">{stats.pendingEnquiries}</p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-3">
                <p className="text-xs font-semibold uppercase text-text-muted">New bookings</p>
                <p className="mt-1 text-2xl font-bold text-text-primary">{stats.newAppointments}</p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-3">
                <p className="text-xs font-semibold uppercase text-text-muted">Repeat patients</p>
                <p className="mt-1 text-2xl font-bold text-text-primary">{stats.repeatPatients}</p>
              </div>
            </div>
          </Card>
          <Card>
            <h2 className="mb-4 font-semibold text-text-primary">Quick Actions</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              <Button variant="outline" onClick={() => setTab('appointments')}>Review bookings</Button>
              <Button variant="outline" onClick={() => setTab('enquiries')}>Open enquiries</Button>
              {canManageRoles && <Button variant="outline" onClick={() => setTab('staff')}>Manage staff</Button>}
              {canManageRoles && <Button variant="outline" onClick={() => setTab('settings')}>Clinic settings</Button>}
            </div>
          </Card>
        </div>
      )}

      {/* Upcoming Appointments */}
      {upcomingAppointments.length > 0 && (
        <Card className="mb-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-semibold text-text-primary flex items-center gap-2">
              <Clock size={16} /> Upcoming Appointments
            </h3>
            <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-primary">
              Next {upcomingAppointments.length}
            </span>
          </div>
          <div className="space-y-2">
            {upcomingAppointments.map((a) => {
              const doctor = state.doctors.find((d) => d.id === a.doctorId)
              return (
                <div key={a.id} className="flex flex-col gap-2 rounded-xl border border-border bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-medium text-text-primary truncate">{a.patientName}</p>
                    <p className="text-xs text-text-muted">
                      {formatDate(a.date)} at {formatTime(a.time)} · {doctor?.name || '—'} · {a.service}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={a.status} />
                    <Button size="sm" variant="outline" onClick={() => setSelectedAppointment(a)}>
                      View
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Tomorrow's Appointments */}
      {tomorrowAppointments.length > 0 && (
        <Card className="mb-6 border-l-4 border-l-warning">
          <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
            <Clock size={16} /> Tomorrow's Appointments ({tomorrowAppointments.length})
          </h3>
          <div className="space-y-2">
            {tomorrowAppointments.map((a) => {
              const doc = state.doctors.find((d) => d.id === a.doctorId)
              return (
                <div key={a.id} className="flex items-center justify-between bg-surface rounded-lg px-3 py-2 text-sm">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-text-primary">{a.patientName}</span>
                    <span className="text-text-muted">{formatTime(a.time)}</span>
                    <span className="text-text-muted">{doc?.name}</span>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-border bg-white p-2 shadow-sm">
        {visibleTabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
              activeTab === t ? 'bg-primary text-white shadow-sm' : 'text-text-muted hover:bg-surface hover:text-text-primary'
            }`}
          >
            {tabIcons[t]}
            <span>
              {tabLabels[t]}
              {t === 'appointments' && ` (${visibleAppointments.length})`}
              {t === 'enquiries' && ` (${state.enquiries.length})`}
              {t === 'patients' && ` (${uniquePatients.length})`}
            </span>
          </button>
        ))}
      </div>

      {/* Settings Tab */}
      {activeTab === 'settings' && <SettingsPanel />}

      {/* Appointments / Enquiries common filters */}
      {activeTab !== 'settings' && activeTab !== 'calendar' && activeTab !== 'reports' && activeTab !== 'staff' && activeTab !== 'audit' && (
        <div className="mb-6 rounded-2xl border border-border bg-white p-4 shadow-sm">
          <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-semibold text-text-primary">
                {activeTab === 'appointments' ? 'Appointment Worklist' : activeTab === 'patients' ? 'Patient Directory' : 'Enquiry Inbox'}
              </h2>
              <p className="text-xs text-text-muted">Use filters to narrow the operational list.</p>
            </div>
            <span className="text-xs font-semibold text-text-muted">
              {activeTab === 'appointments' && `${filteredAppointments.length} result${filteredAppointments.length === 1 ? '' : 's'}`}
              {activeTab === 'patients' && `${uniquePatients.length} patient${uniquePatients.length === 1 ? '' : 's'}`}
              {activeTab === 'enquiries' && `${filteredEnquiries.length} result${filteredEnquiries.length === 1 ? '' : 's'}`}
            </span>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              aria-label="Search appointments"
              placeholder="Search patient, doctor, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-border bg-white pl-9 pr-3 py-2 text-sm text-text-primary placeholder:text-text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          {activeTab === 'appointments' && !isDoctorPortal && (
            <>
              <select
                value={filterDoctor}
                onChange={(e) => setFilterDoctor(e.target.value)}
                className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">All Doctors</option>
                {state.doctors.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <select
                value={filterService}
                onChange={(e) => setFilterService(e.target.value)}
                className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">All Services</option>
                {[...new Set(visibleAppointments.map((a) => a.service))].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </>
          )}
          {(activeTab === 'appointments' || activeTab === 'enquiries') && (
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Status</option>
              {activeTab === 'appointments'
                ? ['Pending', 'Confirmed', 'Completed', 'Cancelled'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))
                : ['Pending', 'Resolved'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))
              }
            </select>
          )}
          </div>
        </div>
      )}

      {activeTab === 'calendar' && (
        <div className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-7">
            {calendarDays.map((day) => (
              <Card key={day.date} className="p-4">
                <div className="mb-3">
                  <p className="text-sm font-bold text-text-primary">{day.label}</p>
                  <p className="text-xs text-text-muted">{day.appointments.length} appointment{day.appointments.length === 1 ? '' : 's'}</p>
                </div>
                <div className="space-y-2">
                  {day.appointments.length === 0 ? (
                    <p className="text-xs text-text-muted">No bookings</p>
                  ) : day.appointments.map((a) => {
                    const doctor = state.doctors.find((d) => d.id === a.doctorId)
                    return (
                      <button key={a.id} onClick={() => setSelectedAppointment(a)} className="w-full rounded-lg border border-border bg-surface p-2 text-left hover:border-primary">
                        <p className="text-xs font-bold text-text-primary">{formatTime(a.time)} · {a.patientName}</p>
                        <p className="text-[11px] text-text-muted">{doctor?.name}</p>
                        <StatusBadge status={a.status} />
                      </button>
                    )
                  })}
                </div>
              </Card>
            ))}
          </div>
          <Card>
            <h3 className="mb-4 font-semibold text-text-primary">Doctor Queue Today</h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {queueDoctors.map((doctor) => {
                const queue = visibleAppointments.filter((a) => a.date === today && a.doctorId === doctor.id && a.status !== 'Cancelled').sort((a, b) => a.time.localeCompare(b.time))
                return (
                  <div key={doctor.id} className="rounded-xl border border-border p-4">
                    <p className="font-semibold text-text-primary">{doctor.name}</p>
                    <p className="mb-3 text-sm text-text-muted">{queue.length} patient{queue.length === 1 ? '' : 's'} today</p>
                    <div className="space-y-2">
                      {queue.length === 0 ? <p className="text-xs text-text-muted">No queue</p> : queue.map((a) => (
                        <div key={a.id} className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 text-sm">
                          <span>{formatTime(a.time)} · {a.patientName}</span>
                          <StatusBadge status={a.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      )}

      {/* Phone Search (always visible for appointments) */}
      {activeTab === 'appointments' && (
        <div className="mb-6">
          <PhoneSearch onSelect={(phone) => setSelectedPhone(phone)} />
        </div>
      )}

      {/* Appointments Tab */}
      {activeTab === 'appointments' && (
        <>
          {filteredAppointments.length === 0 ? (
            <EmptyState title="No appointments found" description="Try adjusting your search or filters." />
          ) : (
            <div className="space-y-3">
              {/* Desktop table */}
              <div className="hidden overflow-x-auto rounded-2xl border border-border bg-white md:block">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 z-10 bg-surface">
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-3 text-xs font-bold uppercase text-text-muted">Patient</th>
                      <th className="text-left py-3 px-3 text-xs font-bold uppercase text-text-muted">Doctor</th>
                      <th className="text-left py-3 px-3 text-xs font-bold uppercase text-text-muted">Service</th>
                      <th className="text-left py-3 px-3 text-xs font-bold uppercase text-text-muted">Date</th>
                      <th className="text-left py-3 px-3 text-xs font-bold uppercase text-text-muted">Time</th>
                      <th className="text-left py-3 px-3 text-xs font-bold uppercase text-text-muted">Symptoms</th>
                      <th className="text-left py-3 px-3 text-xs font-bold uppercase text-text-muted">Status</th>
                      <th className="text-left py-3 px-3 text-xs font-bold uppercase text-text-muted">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedAppointments.map((a) => {
                      const doctor = state.doctors.find((d) => d.id === a.doctorId)
                      const phoneClean = a.phone.replace(/[^0-9]/g, '')
                      return (
                        <tr key={a.id} className="border-b border-border last:border-0 hover:bg-surface/50 transition-colors">
                          <td className="py-3 px-3">
                            <div>
                              <p className="font-medium text-text-primary flex items-center gap-1.5">{a.patientName}{isNewAppointment(a.createdAt) && <span className="text-[10px] font-semibold text-white bg-blue-500 px-1.5 py-0.5 rounded-full">New</span>}</p>
                              <div className="flex items-center gap-1 mt-0.5">
                                {demoMode ? (
                                  <span className="text-xs text-text-muted">{a.phone}</span>
                                ) : (
                                  <>
                                    <a href={`tel:${a.phone}`} className="text-xs text-primary hover:underline">{a.phone}</a>
                                    <a
                                      href={`https://wa.me/${phoneClean}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-green-600 hover:text-green-700"
                                      title="WhatsApp"
                                    >
                                      <MessageCircle size={12} />
                                    </a>
                                  </>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-text-primary">{doctor?.name || '—'}</td>
                          <td className="py-3 px-3 text-text-muted">{a.service}</td>
                          <td className="py-3 px-3 text-text-primary">{formatDate(a.date)}</td>
                          <td className="py-3 px-3 text-text-primary">{formatTime(a.time)}</td>
                          <td className="py-3 px-3 text-text-muted max-w-[150px] truncate" title={a.symptoms}>{a.symptoms || '—'}</td>
                          <td className="py-3 px-3"><StatusBadge status={a.status} /></td>
                          <td className="py-3 px-3">
                            <div className="flex gap-1 flex-wrap">
                              {!demoMode && (
                                <>
                                  {a.status === 'Pending' && (
                                    <Button size="sm" disabled={updatingId === a.id} onClick={() => updateStatus(a.id, 'Confirmed')}>
                                      {updatingId === a.id ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
                                      Confirm
                                    </Button>
                                  )}
                                  {a.status === 'Confirmed' && (
                                    <Button size="sm" disabled={updatingId === a.id} onClick={() => updateStatus(a.id, 'Completed')}>
                                      {updatingId === a.id ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
                                      Complete
                                    </Button>
                                  )}
                                  {(a.status === 'Pending' || a.status === 'Confirmed') && (
                                    <Button size="sm" variant="danger" disabled={updatingId === a.id} onClick={() => updateStatus(a.id, 'Cancelled')}>Cancel</Button>
                                  )}
                                  <Button size="sm" variant="secondary" onClick={() => handleOpenConfirmationWhatsApp(a)}>
                                    <MessageCircle size={12} /> WhatsApp
                                  </Button>
                                  <Button size="sm" variant="outline" onClick={() => setEditingAppointment(a)}>Edit</Button>
                                </>
                              )}
                              <Button size="sm" variant="outline" onClick={() => setSelectedAppointment(a)}>Details</Button>
                              <Button size="sm" variant="ghost" onClick={() => setSelectedPhone(a.phone)}>History</Button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 md:hidden">
                {pagedAppointments.map((a) => {
                  const doctor = state.doctors.find((d) => d.id === a.doctorId)
                  const phoneClean = a.phone.replace(/[^0-9]/g, '')
                  return (
                    <Card key={a.id} className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium text-text-primary flex items-center gap-1.5">{a.patientName}{isNewAppointment(a.createdAt) && <span className="text-[10px] font-semibold text-white bg-blue-500 px-1.5 py-0.5 rounded-full">New</span>}</p>
                          <p className="text-xs text-text-muted">{doctor?.name} &middot; {a.service}</p>
                        </div>
                        <StatusBadge status={a.status} />
                      </div>
                      {a.symptoms && <p className="text-xs text-text-muted mb-2">"{a.symptoms}"</p>}
                      <div className="flex items-center gap-2 text-xs text-text-muted mb-3 flex-wrap">
                        <span>{formatDate(a.date)}</span>
                        <span>{formatTime(a.time)}</span>
                        {demoMode ? (
                          <span>{a.phone}</span>
                        ) : (
                          <>
                            <a href={`tel:${a.phone}`} className="text-primary hover:underline">{a.phone}</a>
                            <a
                              href={`https://wa.me/${phoneClean}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-green-600 hover:text-green-700 inline-flex items-center gap-0.5"
                            >
                              <MessageCircle size={12} /> WhatsApp
                            </a>
                          </>
                        )}
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {!demoMode && (
                          <>
                            {a.status === 'Pending' && (
                              <Button size="sm" disabled={updatingId === a.id} onClick={() => updateStatus(a.id, 'Confirmed')}>
                                {updatingId === a.id ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
                                Confirm
                              </Button>
                            )}
                            {a.status === 'Confirmed' && (
                              <Button size="sm" disabled={updatingId === a.id} onClick={() => updateStatus(a.id, 'Completed')}>
                                {updatingId === a.id ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
                                Complete
                              </Button>
                            )}
                            {(a.status === 'Pending' || a.status === 'Confirmed') && (
                              <Button size="sm" variant="danger" disabled={updatingId === a.id} onClick={() => updateStatus(a.id, 'Cancelled')}>Cancel</Button>
                            )}
                            <Button size="sm" variant="secondary" onClick={() => handleOpenConfirmationWhatsApp(a)}>
                              <MessageCircle size={12} /> WhatsApp
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => setEditingAppointment(a)}>Edit</Button>
                          </>
                        )}
                        <Button size="sm" variant="outline" onClick={() => setSelectedAppointment(a)}>Details</Button>
                        <Button size="sm" variant="ghost" onClick={() => setSelectedPhone(a.phone)}>History</Button>
                      </div>
                    </Card>
                  )
                })}
              </div>
              <Pagination
                page={appointmentPage}
                pageSize={LIST_PAGE_SIZE}
                total={filteredAppointments.length}
                onPageChange={setAppointmentPage}
              />
            </div>
          )}
        </>
      )}

      {/* Patients Tab */}
      {activeTab === 'patients' && (
        <>
          {uniquePatients.length === 0 ? (
            <EmptyState title="No patients yet" description="Patients will appear here once they book appointments." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-3 font-medium text-text-muted">Patient Name</th>
                    <th className="text-left py-3 px-3 font-medium text-text-muted">Phone</th>
                    <th className="text-left py-3 px-3 font-medium text-text-muted">Visits</th>
                    <th className="text-left py-3 px-3 font-medium text-text-muted">Last Visit</th>
                    <th className="text-left py-3 px-3 font-medium text-text-muted">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedPatients.map((p) => (
                    <tr key={p.phone} className="border-b border-border hover:bg-surface/50 transition-colors">
                      <td className="py-3 px-3 font-medium text-text-primary">{p.name}</td>
                      <td className="py-3 px-3">
                        {demoMode ? p.phone : <a href={`tel:${p.phone}`} className="text-primary hover:underline">{p.phone}</a>}
                      </td>
                      <td className="py-3 px-3 text-text-primary">{p.visits}</td>
                      <td className="py-3 px-3 text-text-muted">{formatDate(p.lastVisit)}</td>
                      <td className="py-3 px-3">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => setProfilePhone(p.phone)}>Profile</Button>
                          <Button size="sm" variant="ghost" onClick={() => setSelectedPhone(p.phone)}>History</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination
                page={patientPage}
                pageSize={LIST_PAGE_SIZE}
                total={uniquePatients.length}
                onPageChange={setPatientPage}
              />
            </div>
          )}
        </>
      )}

      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-4">
            <StatsCard icon={<CalendarDays size={20} />} label="Active Bookings" value={reports.active} />
            <StatsCard icon={<Shield size={20} />} label="Completed" value={reports.completed} />
            <StatsCard icon={<BarChart3 size={20} />} label="Completion Rate" value={`${reports.completionRate}%`} />
            <StatsCard icon={<MessageSquare size={20} />} label="Enquiry Resolved" value={`${reports.enquiryConversion}%`} />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <h3 className="mb-4 font-semibold text-text-primary">Top Services</h3>
              <div className="space-y-3">
                {reports.serviceCounts.length === 0 ? <p className="text-sm text-text-muted">No data yet.</p> : reports.serviceCounts.map(([name, count]) => (
                  <div key={name} className="flex items-center justify-between rounded-lg bg-surface px-3 py-2">
                    <span className="text-sm font-medium text-text-primary">{name}</span>
                    <span className="text-sm font-bold text-primary">{count}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <h3 className="mb-4 font-semibold text-text-primary">Doctor Workload</h3>
              <div className="space-y-3">
                {reports.doctorCounts.length === 0 ? <p className="text-sm text-text-muted">No data yet.</p> : reports.doctorCounts.map(([name, count]) => (
                  <div key={name} className="flex items-center justify-between rounded-lg bg-surface px-3 py-2">
                    <span className="text-sm font-medium text-text-primary">{name}</span>
                    <span className="text-sm font-bold text-primary">{count}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'staff' && (
        <div className="space-y-6">
          <Card>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold text-text-primary">Staff Roles</h3>
                <p className="text-sm text-text-muted">
                  Store the Supabase Auth user ID here, then choose the clinic role and optional doctor scope.
                </p>
              </div>
              <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-primary">
                {state.adminRoles.length} assigned
              </span>
            </div>
            {!canManageRoles && (
              <p className="mt-3 rounded-lg border border-border bg-surface px-3 py-2 text-xs text-text-muted">
                Only the owner can change staff roles. This view is read-only for your current session.
              </p>
            )}
            <div className="mt-4 grid gap-3 lg:grid-cols-[1.2fr_0.7fr_1fr_auto]">
              <Input
                label="Supabase User ID"
                value={roleForm.userId}
                onChange={(e) => {
                  setRoleForm({ ...roleForm, userId: e.target.value })
                  setEditingRoleUserId(null)
                }}
                placeholder="Paste auth.users.id"
                disabled={!canManageRoles}
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-primary">Role</label>
                <select
                  value={roleForm.role}
                  onChange={(e) => setRoleForm({ ...roleForm, role: e.target.value as AdminProfile['role'] })}
                  disabled={!canManageRoles}
                  className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-text-primary shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  <option value="owner">Owner</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="doctor">Doctor</option>
                  <option value="viewer">Viewer</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-primary">Doctor Scope</label>
                <select
                  value={roleForm.doctorId}
                  onChange={(e) => setRoleForm({ ...roleForm, doctorId: e.target.value })}
                  disabled={!canManageRoles || roleForm.role !== 'doctor'}
                  className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-text-primary shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:opacity-60"
                >
                  <option value="">Select doctor</option>
                  {state.doctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <Button onClick={handleSaveRole} className="w-full" disabled={!canManageRoles}>
                  {editingRoleUserId ? 'Update Role' : 'Assign Role'}
                </Button>
              </div>
            </div>
          </Card>

          {state.adminRoles.length === 0 ? (
            <Card>
              <p className="text-sm text-text-muted">
                No explicit staff roles yet. Until a role is added, the first authenticated admin is treated as owner.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {pagedStaffRoles.map((role) => (
                <Card key={role.userId || role.doctorId || role.role}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-text-primary">{role.role}</span>
                        <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-text-muted">
                          {role.doctorId || 'All clinic access'}
                        </span>
                      </div>
                      <p className="mt-1 break-all text-sm text-text-muted">{role.userId || 'Missing user ID'}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setRoleForm({
                            userId: role.userId || '',
                            role: role.role,
                            doctorId: role.doctorId || '',
                          })
                          setEditingRoleUserId(role.userId || null)
                        }}
                        disabled={!role.userId || !canManageRoles}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => role.userId && setRoleToDelete(role.userId)}
                        disabled={!role.userId || !canManageRoles}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
              <Pagination
                page={staffPage}
                pageSize={LIST_PAGE_SIZE}
                total={state.adminRoles.length}
                onPageChange={setStaffPage}
              />
            </div>
          )}
        </div>
      )}

      {activeTab === 'audit' && (
        <Card>
          <h3 className="mb-4 font-semibold text-text-primary">Audit Log</h3>
          {state.auditLogs.length === 0 ? (
            <p className="text-sm text-text-muted">No audit events visible yet.</p>
          ) : (
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {pagedAuditLogs.map((log) => (
                <div key={log.id} className="rounded-lg border border-border p-3">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <p className="font-medium text-text-primary">{log.action} · {log.entityType}</p>
                    <p className="text-xs text-text-muted">{formatDate(log.createdAt)}</p>
                  </div>
                  <p className="text-xs text-text-muted">{log.actorEmail || 'Unknown actor'} · {log.entityId}</p>
                </div>
              ))}
            </div>
          )}
          <Pagination
            page={auditPage}
            pageSize={LIST_PAGE_SIZE}
            total={state.auditLogs.length}
            onPageChange={setAuditPage}
          />
        </Card>
      )}

      {/* Enquiries Tab */}
      {activeTab === 'enquiries' && (
        <>
          {filteredEnquiries.length === 0 ? (
            <EmptyState title="No enquiries found" description="Try adjusting your search or filters." />
          ) : (
            <div className="space-y-3">
              {pagedEnquiries.map((e) => (
                <Card key={e.id}>
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-text-primary truncate">{e.name}</h3>
                        <StatusBadge status={e.status} />
                      </div>
                      <p className="text-sm text-text-primary font-medium">{e.subject}</p>
                      <p className="text-sm text-text-muted mt-1 whitespace-pre-wrap">{e.message}</p>

                      {/* Admin reply */}
                      {e.adminReply && (
                        <div className="mt-3 pl-3 border-l-2 border-primary bg-primary/5 rounded-r-lg p-3">
                          <p className="text-xs font-medium text-primary mb-1">Your Reply:</p>
                          <p className="text-sm text-text-primary whitespace-pre-wrap">{e.adminReply}</p>
                          {e.repliedAt && (
                            <p className="text-xs text-text-muted mt-1">{formatDate(e.repliedAt)}</p>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-text-muted">
                        <span>Category: {e.category}</span>
                        {demoMode ? (
                          <span>{e.phone}</span>
                        ) : (
                          <>
                            <a href={`tel:${e.phone}`} className="text-primary hover:underline">{e.phone}</a>
                            <a
                              href={`https://wa.me/${e.phone.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-green-600 hover:text-green-700 inline-flex items-center gap-0.5"
                            >
                              <MessageCircle size={12} /> WhatsApp
                            </a>
                          </>
                        )}
                        <span>{e.email}</span>
                        <span>{formatDate(e.submittedAt)}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {!demoMode && e.status === 'Pending' && (
                        <>
                          <Button size="sm" onClick={() => { setReplyEnquiryId(e.id); setReplyText('') }}>
                            Reply
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => resolveEnquiry(e.id)}>
                            Mark Resolved
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
              <Pagination
                page={enquiryPage}
                pageSize={LIST_PAGE_SIZE}
                total={filteredEnquiries.length}
                onPageChange={setEnquiryPage}
              />
            </div>
          )}
        </>
      )}

      {/* Reply Modal */}
      <Modal open={!!replyEnquiryId} onClose={() => { setReplyEnquiryId(null); setReplyText('') }} title="Reply to Enquiry">
        <p className="text-sm text-text-muted mb-4">
          Your reply will be visible to the patient when they check their enquiry status. We recommend noting the patient's phone number and following up directly.
        </p>
        <textarea
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="Type your reply here..."
          rows={5}
          className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted/60 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-y mb-4"
        />
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={() => { setReplyEnquiryId(null); setReplyText('') }}>
            Cancel
          </Button>
          <Button onClick={() => handleReply(replyEnquiryId!)} disabled={!replyText.trim()}>
            Send Reply
          </Button>
        </div>
      </Modal>

      {/* Patient History Modal */}
      {selectedPhone && (
        <HistoryModal phone={selectedPhone} onClose={() => setSelectedPhone(null)} />
      )}

      {profilePhone && (
        <PatientProfileModal phone={profilePhone} onClose={() => setProfilePhone(null)} />
      )}

      {selectedAppointment && (
        <PatientDetailsModal
          appointment={selectedAppointment}
          onClose={() => setSelectedAppointment(null)}
          onOpenHistory={(phone) => setSelectedPhone(phone)}
        />
      )}

      {editingAppointment && (
        <EditAppointmentModal
          appointment={editingAppointment}
          onClose={() => setEditingAppointment(null)}
        />
      )}

      {/* QR Code Modal */}
      <Modal open={showQR} onClose={() => setShowQR(false)} title="QR Code — Book Appointment">
        <p className="text-sm text-text-muted mb-4 text-center">Scan to book at {state.clinic.name}</p>
        <img
          src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(window.location.origin + '/book-appointment')}`}
          alt="QR Code"
          className="mx-auto rounded-lg"
        />
        <p className="text-xs text-text-muted mt-3 text-center">
          Place at the reception desk for walk-in patients.
        </p>
        <div className="mt-4">
          <Button variant="outline" onClick={() => setShowQR(false)} className="w-full">
            Close
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!roleToDelete}
        title="Remove Staff Role"
        message="Remove this staff role assignment? The user will lose the permissions granted by this dashboard role."
        confirmLabel="Remove Role"
        loading={deleteRoleLoading}
        onCancel={() => setRoleToDelete(null)}
        onConfirm={() => {
          if (roleToDelete) return handleDeleteRole(roleToDelete)
        }}
      />
    </div>
  )
}
