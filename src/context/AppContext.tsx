import { createContext, useContext, useReducer, useEffect, useState, useCallback, useRef, type ReactNode } from 'react'
import { type Session } from '@supabase/supabase-js'
import type { Appointment, Enquiry, Doctor, Service, BlackoutDate, ClinicInfo, BookedSlot, AdminProfile, AuditLog } from '../types'
import { supabase } from '../lib/supabase'
import { doctors as seedDoctors } from '../data/doctors'
import { services as seedServices } from '../data/services'
import { clinicInfo as defaultClinicInfo } from '../data/clinic'
import { seedAppointments, seedEnquiries } from '../data/seed'

interface AppState {
  appointments: Appointment[]
  enquiries: Enquiry[]
  doctors: Doctor[]
  services: Service[]
  blackoutDates: BlackoutDate[]
  bookedSlots: BookedSlot[]
  clinic: ClinicInfo
  auditLogs: AuditLog[]
  adminRoles: AdminProfile[]
}

type Action =
  | { type: 'LOAD_PUBLIC_DATA'; payload: Pick<AppState, 'doctors' | 'services' | 'blackoutDates' | 'bookedSlots' | 'clinic'> }
  | { type: 'LOAD_ADMIN_DATA'; payload: Pick<AppState, 'appointments' | 'enquiries' | 'auditLogs' | 'adminRoles'> }
  | { type: 'ADD_APPOINTMENT'; payload: Appointment }
  | { type: 'UPDATE_APPOINTMENT'; payload: Appointment }
  | { type: 'UPDATE_APPOINTMENT_STATUS'; payload: { id: string; status: Appointment['status'] } }
  | { type: 'ADD_ENQUIRY'; payload: Enquiry }
  | { type: 'RESOLVE_ENQUIRY'; payload: string }
  | { type: 'REPLY_TO_ENQUIRY'; payload: { id: string; reply: string } }
  | { type: 'SET_DOCTORS'; payload: Doctor[] }
  | { type: 'ADD_DOCTOR'; payload: Doctor }
  | { type: 'UPDATE_DOCTOR'; payload: Doctor }
  | { type: 'DELETE_DOCTOR'; payload: string }
  | { type: 'SET_SERVICES'; payload: Service[] }
  | { type: 'ADD_BLACKOUT'; payload: BlackoutDate }
  | { type: 'REMOVE_BLACKOUT'; payload: string }
  | { type: 'UPDATE_CLINIC'; payload: Partial<ClinicInfo> }
  | { type: 'UPSERT_ADMIN_ROLE'; payload: AdminProfile & { userId: string } }
  | { type: 'DELETE_ADMIN_ROLE'; payload: string }
  | { type: 'RESET_ALL' }
  | { type: 'CLEAR_ADMIN_DATA' }

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOAD_PUBLIC_DATA':
      return { ...state, ...action.payload }
    case 'LOAD_ADMIN_DATA':
      return { ...state, ...action.payload }
    case 'CLEAR_ADMIN_DATA':
      return { ...state, appointments: [], enquiries: [], auditLogs: [], adminRoles: [] }
    case 'ADD_APPOINTMENT':
      return {
        ...state,
        appointments: [...state.appointments, action.payload],
        bookedSlots: [...state.bookedSlots, { doctorId: action.payload.doctorId, date: action.payload.date, time: action.payload.time }],
      }
    case 'UPDATE_APPOINTMENT':
      return {
        ...state,
        appointments: state.appointments.map((a) => (a.id === action.payload.id ? action.payload : a)),
        bookedSlots: [
          ...state.bookedSlots.filter((s) => {
            const apt = state.appointments.find((a) => a.id === action.payload.id)
            return !apt || !(s.doctorId === apt.doctorId && s.date === apt.date && s.time === apt.time)
          }),
          ...(action.payload.status === 'Cancelled'
            ? []
            : [{ doctorId: action.payload.doctorId, date: action.payload.date, time: action.payload.time }]),
        ],
      }
    case 'UPDATE_APPOINTMENT_STATUS':
      return {
        ...state,
        appointments: state.appointments.map((a) =>
          a.id === action.payload.id ? { ...a, status: action.payload.status } : a
        ),
        bookedSlots: action.payload.status === 'Cancelled'
          ? state.bookedSlots.filter((s) => {
              const apt = state.appointments.find((a) => a.id === action.payload.id)
              return !apt || !(s.doctorId === apt.doctorId && s.date === apt.date && s.time === apt.time)
            })
          : state.bookedSlots,
      }
    case 'ADD_ENQUIRY':
      return { ...state, enquiries: [...state.enquiries, action.payload] }
    case 'RESOLVE_ENQUIRY':
      return {
        ...state,
        enquiries: state.enquiries.map((e) =>
          e.id === action.payload ? { ...e, status: 'Resolved' as const } : e
        ),
      }
    case 'REPLY_TO_ENQUIRY':
      return {
        ...state,
        enquiries: state.enquiries.map((e) =>
          e.id === action.payload.id
            ? { ...e, adminReply: action.payload.reply, repliedAt: new Date().toISOString(), status: 'Resolved' as const }
            : e
        ),
      }
    case 'SET_DOCTORS':
      return { ...state, doctors: action.payload }
    case 'ADD_DOCTOR':
      return { ...state, doctors: [...state.doctors, action.payload] }
    case 'UPDATE_DOCTOR':
      return { ...state, doctors: state.doctors.map((d) => (d.id === action.payload.id ? action.payload : d)) }
    case 'DELETE_DOCTOR':
      return { ...state, doctors: state.doctors.filter((d) => d.id !== action.payload) }
    case 'SET_SERVICES':
      return { ...state, services: action.payload }
    case 'ADD_BLACKOUT':
      return { ...state, blackoutDates: [...state.blackoutDates, action.payload] }
    case 'REMOVE_BLACKOUT':
      return { ...state, blackoutDates: state.blackoutDates.filter((b) => b.date !== action.payload) }
    case 'UPDATE_CLINIC':
      return { ...state, clinic: { ...state.clinic, ...action.payload } }
    case 'RESET_ALL':
      return {
        ...state,
        appointments: seedAppointments,
        enquiries: seedEnquiries,
        doctors: seedDoctors,
        services: seedServices,
        blackoutDates: [],
        bookedSlots: seedAppointments
          .filter((a) => a.status !== 'Cancelled')
          .map((a) => ({ doctorId: a.doctorId, date: a.date, time: a.time })),
        clinic: defaultClinicInfo,
      }
    default:
      return state
  }
}

const initialState: AppState = {
  appointments: [],
  enquiries: [],
  doctors: seedDoctors,
  services: seedServices,
  blackoutDates: [],
  bookedSlots: [],
  clinic: defaultClinicInfo,
  auditLogs: [],
  adminRoles: [],
}

function toSnake(str: string): string {
  return str.replace(/[A-Z]/g, (l) => `_${l.toLowerCase()}`)
}

function toCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, l) => l.toUpperCase())
}

function mapRow<T>(row: Record<string, unknown>): T {
  const result: Record<string, unknown> = {}
  for (const key of Object.keys(row)) {
    result[toCamel(key)] = row[key]
  }
  return result as T
}

function mapRowReverse(row: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const key of Object.keys(row)) {
    if (row[key] !== undefined) result[toSnake(key)] = row[key]
  }
  return result
}

function patientIdFromPhone(phone: string) {
  return `PAT${phone.replace(/[^0-9]/g, '')}`
}

function patientRowFromAppointment(appointment: Appointment) {
  const now = new Date().toISOString()
  return {
    id: appointment.patientId || patientIdFromPhone(appointment.phone),
    name: appointment.patientName,
    phone: appointment.phone,
    email: appointment.email,
    age: appointment.age,
    gender: appointment.gender,
    updated_at: now,
  }
}

async function loadPublicData(): Promise<Pick<AppState, 'doctors' | 'services' | 'blackoutDates' | 'bookedSlots' | 'clinic'>> {
  if (!supabase) {
    return {
      doctors: seedDoctors,
      services: seedServices,
      blackoutDates: [],
      bookedSlots: [],
      clinic: defaultClinicInfo,
    }
  }

  const [
    { data: doctors, error: doctorsError },
    { data: services, error: servicesError },
    { data: blackoutDates, error: blackoutError },
    { data: bookedSlots, error: bookedError },
    { data: clinicRows, error: clinicError },
  ] = await Promise.all([
    supabase.from('doctors').select('*').order('name'),
    supabase.from('services').select('*').order('title'),
    supabase.from('blackout_dates').select('*'),
    supabase.from('booked_slots').select('*'),
    supabase.from('clinic_info').select('*').limit(1),
  ])

  const error = doctorsError || servicesError || blackoutError || bookedError || clinicError
  if (error) throw error

  return {
    doctors: (doctors || []).map((r) => mapRow<Doctor>(r)),
    services: (services || []).map((r) => mapRow<Service>(r)),
    blackoutDates: (blackoutDates || []).map((r) => mapRow<BlackoutDate>(r)),
    bookedSlots: (bookedSlots || []).map((r) => mapRow<BookedSlot>(r)),
    clinic: clinicRows?.[0] ? mapRow<ClinicInfo>(clinicRows[0]) : defaultClinicInfo,
  }
}

async function loadAdminData(): Promise<Pick<AppState, 'appointments' | 'enquiries' | 'auditLogs' | 'adminRoles'>> {
  if (!supabase) return { appointments: [], enquiries: [], auditLogs: [], adminRoles: [] }

  const [
    { data: appointments, error: appointmentsError },
    { data: enquiries, error: enquiriesError },
    { data: auditLogs, error: auditError },
    { data: adminRoles, error: rolesError },
  ] = await Promise.all([
    supabase.from('appointments').select('*').order('date', { ascending: false }).order('time'),
    supabase.from('enquiries').select('*').order('submitted_at', { ascending: false }),
    supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(50),
    supabase.from('admin_roles').select('user_id, role, doctor_id'),
  ])

  const error = appointmentsError || enquiriesError
  if (error) throw error

  return {
    appointments: (appointments || []).map((r) => mapRow<Appointment>(r)),
    enquiries: (enquiries || []).map((r) => mapRow<Enquiry>(r)),
    auditLogs: auditError ? [] : (auditLogs || []).map((r) => mapRow<AuditLog>(r)),
    adminRoles: rolesError ? [] : (adminRoles || []).map((r) => mapRow<AdminProfile>(r)),
  }
}

async function loadAdminProfile(): Promise<AdminProfile | null> {
  if (!supabase) return null
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) return null

  const { data: role, error: roleError } = await supabase.rpc('current_admin_role')
  if (roleError) throw roleError

  const { data, error } = await supabase
    .from('admin_roles')
    .select('user_id, role, doctor_id')
    .eq('user_id', userData.user.id)
    .maybeSingle()

  if (error) throw error
  if (!data) return { role: role || 'viewer' }
  const row = mapRow<AdminProfile>(data)
  return { ...row, role: role || row.role }
}

async function syncAction(action: Action): Promise<void> {
  if (!supabase) return
  const client = supabase

  switch (action.type) {
    case 'ADD_APPOINTMENT': {
      const { data: userData } = await client.auth.getUser()
      let appointment = action.payload
      if (userData.user) {
        const patient = patientRowFromAppointment(action.payload)
        await client.from('patients').upsert(patient)
        appointment = { ...action.payload, patientId: patient.id }
      }
      const { error } = await client.from('appointments').insert(mapRowReverse(appointment as unknown as Record<string, unknown>))
      if (error) throw error
      break
    }
    case 'UPDATE_APPOINTMENT': {
      const patient = patientRowFromAppointment(action.payload)
      await client.from('patients').upsert(patient)
      const appointment = { ...action.payload, patientId: patient.id }
      const { error } = await client
        .from('appointments')
        .update(mapRowReverse(appointment as unknown as Record<string, unknown>))
        .eq('id', action.payload.id)
      if (error) throw error
      break
    }
    case 'UPDATE_APPOINTMENT_STATUS': {
      const { error } = await client.from('appointments').update({ status: action.payload.status }).eq('id', action.payload.id)
      if (error) throw error
      break
    }
    case 'ADD_ENQUIRY': {
      const { error } = await client.from('enquiries').insert(mapRowReverse(action.payload as unknown as Record<string, unknown>))
      if (error) throw error
      break
    }
    case 'RESOLVE_ENQUIRY': {
      const { error } = await client.from('enquiries').update({ status: 'Resolved' }).eq('id', action.payload)
      if (error) throw error
      break
    }
    case 'REPLY_TO_ENQUIRY': {
      const { error } = await client
        .from('enquiries')
        .update({ admin_reply: action.payload.reply, replied_at: new Date().toISOString(), status: 'Resolved' })
        .eq('id', action.payload.id)
      if (error) throw error
      break
    }
    case 'ADD_DOCTOR': {
      const { error } = await client.from('doctors').insert(mapRowReverse(action.payload as unknown as Record<string, unknown>))
      if (error) throw error
      break
    }
    case 'UPDATE_DOCTOR': {
      const { error } = await client.from('doctors').update(mapRowReverse(action.payload as unknown as Record<string, unknown>)).eq('id', action.payload.id)
      if (error) throw error
      break
    }
    case 'DELETE_DOCTOR': {
      const { error } = await client.from('doctors').delete().eq('id', action.payload)
      if (error) throw error
      break
    }
    case 'SET_SERVICES': {
      const { data: existingServices, error: existingErr } = await client.from('services').select('id')
      if (existingErr) throw existingErr
      if (action.payload.length > 0) {
        const { error: upsertErr } = await client
          .from('services')
          .upsert(action.payload.map((s) => mapRowReverse(s as unknown as Record<string, unknown>)))
        if (upsertErr) throw upsertErr
      } else {
        const { error: delErr } = await client.from('services').delete().neq('id', '_')
        if (delErr) throw delErr
      }
      const nextIds = new Set(action.payload.map((s) => s.id))
      const removedIds = (existingServices || []).map((s) => s.id as string).filter((id) => !nextIds.has(id))
      const deleteResults = await Promise.all(removedIds.map((id) => client.from('services').delete().eq('id', id)))
      const deleteError = deleteResults.find((r) => r.error)?.error
      if (deleteError) throw deleteError
      break
    }
    case 'ADD_BLACKOUT': {
      const { error } = await client.from('blackout_dates').insert({ date: action.payload.date, reason: action.payload.reason })
      if (error) throw error
      break
    }
    case 'REMOVE_BLACKOUT': {
      const { error } = await client.from('blackout_dates').delete().eq('date', action.payload)
      if (error) throw error
      break
    }
    case 'UPDATE_CLINIC': {
      const { error } = await client.from('clinic_info').update(mapRowReverse(action.payload as Record<string, unknown>)).eq('id', 1)
      if (error) throw error
      break
    }
    case 'UPSERT_ADMIN_ROLE': {
      const { error } = await client.from('admin_roles').upsert({
        user_id: action.payload.userId,
        role: action.payload.role,
        doctor_id: action.payload.doctorId || null,
      })
      if (error) throw error
      break
    }
    case 'DELETE_ADMIN_ROLE': {
      const { error } = await client.from('admin_roles').delete().eq('user_id', action.payload)
      if (error) throw error
      break
    }
    case 'RESET_ALL': {
      const { error } = await client.rpc('reset_clinic_defaults')
      if (error) throw error
      break
    }
    default:
      break
  }
}

const AppContext = createContext<{
  state: AppState
  dispatch: (action: Action) => Promise<void>
  loading: boolean
  error: string | null
  session: Session | null
  adminProfile: AdminProfile | null
  refreshAdminData: () => Promise<void>
  refreshPublicData: () => Promise<void>
}>({
  state: initialState,
  dispatch: async () => {},
  loading: true,
  error: null,
  session: null,
  adminProfile: null,
  refreshAdminData: async () => {},
  refreshPublicData: async () => {},
})

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, rawDispatch] = useReducer(reducer, initialState)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null)
  const sessionRef = useRef<Session | null>(null)
  const stateRef = useRef(state)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  const refreshPublicData = useCallback(async () => {
    const data = await loadPublicData()
    rawDispatch({ type: 'LOAD_PUBLIC_DATA', payload: data })
  }, [])

  const refreshAdminData = useCallback(async () => {
    const data = await loadAdminData()
    rawDispatch({ type: 'LOAD_ADMIN_DATA', payload: data })
  }, [])

  useEffect(() => {
    let mounted = true

    async function boot() {
      try {
        setError(null)
        await refreshPublicData()

        if (supabase) {
          const { data, error: sessionError } = await supabase.auth.getSession()
          if (sessionError) throw sessionError
          if (!mounted) return
          setSession(data.session)
          sessionRef.current = data.session
          if (data.session) {
            setAdminProfile(await loadAdminProfile())
            await refreshAdminData()
          }
        }
      } catch (err) {
        console.error('Failed to load app data:', err)
        if (mounted) setError('Failed to connect to the database. Check your Supabase credentials and RLS setup.')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    boot()

    const authSubscription = supabase?.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      sessionRef.current = nextSession
      if (nextSession) {
        loadAdminProfile().then(setAdminProfile).catch((err) => {
          console.error('Failed to load admin profile:', err)
          setAdminProfile(null)
        })
        refreshAdminData().catch((err) => {
          console.error('Failed to load admin data:', err)
          setError('Signed in, but failed to load admin data.')
        })
      } else {
        setAdminProfile(null)
        rawDispatch({ type: 'CLEAR_ADMIN_DATA' })
      }
    }).data.subscription

    const channel = supabase
      ?.channel('public-booked-slots')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'appointments' },
        () => {
          refreshPublicData().catch((err) => console.error('Failed to refresh booked slots:', err))
          if (sessionRef.current) refreshAdminData().catch((err) => console.error('Failed to refresh admin data:', err))
        }
      )
      .subscribe()

    return () => {
      mounted = false
      authSubscription?.unsubscribe()
      if (supabase && channel) supabase.removeChannel(channel)
    }
  }, [refreshAdminData, refreshPublicData])

  const dispatch = useCallback(async (action: Action) => {
    const snapshot = stateRef.current
    rawDispatch(action)
    try {
      await syncAction(action)
      if (supabase && (action.type === 'ADD_APPOINTMENT' || action.type === 'UPDATE_APPOINTMENT' || action.type === 'UPDATE_APPOINTMENT_STATUS' || action.type === 'RESET_ALL')) {
        await refreshPublicData()
      }
      if (sessionRef.current && action.type !== 'ADD_APPOINTMENT' && action.type !== 'ADD_ENQUIRY') {
        await refreshAdminData()
      }
    } catch (err) {
      rawDispatch({ type: 'LOAD_PUBLIC_DATA', payload: {
        doctors: snapshot.doctors,
        services: snapshot.services,
        blackoutDates: snapshot.blackoutDates,
        bookedSlots: snapshot.bookedSlots,
        clinic: snapshot.clinic,
      } })
      rawDispatch({ type: 'LOAD_ADMIN_DATA', payload: {
        appointments: snapshot.appointments,
        enquiries: snapshot.enquiries,
        auditLogs: snapshot.auditLogs,
        adminRoles: snapshot.adminRoles,
      } })
      console.error('Failed to sync to Supabase:', err)
      throw err
    }
  }, [refreshAdminData, refreshPublicData])

  return (
    <AppContext.Provider value={{ state, dispatch, loading, error, session, adminProfile, refreshAdminData, refreshPublicData }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
