import { useState } from 'react'
import { AlertTriangle, Building2, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Card } from '../../../components/ui/Card'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Textarea } from '../../../components/ui/Textarea'
import { useApp } from '../../../context/AppContext'
import { formatDate, generateId } from '../../../lib/utils'
import type { Doctor, Service, ClinicInfo } from '../../../types'
import { DAYS, SPECIALIZATIONS } from '../constants'
import { ConfirmDialog } from './ConfirmDialog'
import { Pagination } from './Pagination'

const SETTINGS_PAGE_SIZE = 8

type DeleteTarget =
  | { kind: 'doctor'; id: string; label: string }
  | { kind: 'service'; id: string; label: string }
  | { kind: 'blackout'; id: string; label: string }

function pageItems<T>(items: T[], page: number) {
  return items.slice((page - 1) * SETTINGS_PAGE_SIZE, page * SETTINGS_PAGE_SIZE)
}

export function SettingsPanel() {
  const { state, dispatch, adminProfile } = useApp()
  const [activeSection, setActiveSection] = useState<'clinic' | 'doctors' | 'services' | 'blackout'>('clinic')
  const canManageClinic = adminProfile?.role === 'owner'
  const canManageOperations = adminProfile?.role === 'owner'
  const canReset = import.meta.env.DEV && adminProfile?.role === 'owner'
  const [doctorPage, setDoctorPage] = useState(1)
  const [servicePage, setServicePage] = useState(1)
  const [blackoutPage, setBlackoutPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Clinic form
  const c = state.clinic
  const [clinicForm, setClinicForm] = useState({ ...c })
  const setClinicField = (field: keyof ClinicInfo, value: string | { day: string; time: string }[]) => {
    setClinicForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSaveClinic = async () => {
    if (!canManageClinic) {
      toast.error('Only owners can update clinic info')
      return
    }
    try {
      await dispatch({ type: 'UPDATE_CLINIC', payload: clinicForm })
      toast.success('Clinic info updated')
    } catch {
      toast.error('Failed to update clinic info')
    }
  }

  // Doctor form
  const [docForm, setDocForm] = useState({ name: '', specialization: '', experience: '', education: '', about: '', fee: '', slots: '', image: '' })
  const [docServiceIds, setDocServiceIds] = useState<string[]>([])
  const [docDays, setDocDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
  const [editingDoc, setEditingDoc] = useState<string | null>(null)

  // Service form
  const [svcForm, setSvcForm] = useState({ title: '', description: '' })
  const [editingSvc, setEditingSvc] = useState<string | null>(null)

  // Blackout date
  const [blackoutDate, setBlackoutDate] = useState('')
  const [blackoutReason, setBlackoutReason] = useState('')

  // Reset
  const [resetConfirm, setResetConfirm] = useState('')

  const pagedDoctors = pageItems(state.doctors, doctorPage)
  const pagedServices = pageItems(state.services, servicePage)
  const pagedBlackoutDates = pageItems(state.blackoutDates, blackoutPage)

  const resetDocForm = () => {
    setDocForm({ name: '', specialization: '', experience: '', education: '', about: '', fee: '', slots: '', image: '' })
    setDocDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
    setDocServiceIds([])
  }

  const handleSaveDoctor = async () => {
    if (!canManageOperations) {
      toast.error('Only owners can manage doctors')
      return
    }
    if (!docForm.name || !docForm.specialization) {
      toast.error('Name and specialization are required')
      return
    }
    if (docServiceIds.length === 0) {
      toast.error('Select at least one service for this doctor')
      return
    }
    const doctor: Doctor = {
      id: editingDoc || 'DOC' + generateId(),
      name: docForm.name,
      specialization: docForm.specialization,
      serviceIds: docServiceIds,
      experience: parseInt(docForm.experience) || 0,
      education: docForm.education,
      about: docForm.about,
      consultationFee: parseInt(docForm.fee) || 0,
      availableDays: docDays,
      availableSlots: docForm.slots
        ? docForm.slots.split(',').map((s) => s.trim())
        : ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'],
      image: docForm.image,
    }
    try {
      if (editingDoc) {
        await dispatch({ type: 'UPDATE_DOCTOR', payload: doctor })
        toast.success('Doctor updated')
      } else {
        await dispatch({ type: 'ADD_DOCTOR', payload: doctor })
        toast.success('Doctor added')
      }
      resetDocForm()
      setEditingDoc(null)
    } catch {
      toast.error('Failed to save doctor')
    }
  }

  const handleDeleteDoctor = async (id: string) => {
    if (!canManageOperations) {
      toast.error('Only owners can manage doctors')
      return
    }
    try {
      await dispatch({ type: 'DELETE_DOCTOR', payload: id })
      toast.success('Doctor removed')
    } catch {
      toast.error('Failed to remove doctor')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    try {
      if (deleteTarget.kind === 'doctor') {
        await handleDeleteDoctor(deleteTarget.id)
      } else if (deleteTarget.kind === 'service') {
        await handleDeleteService(deleteTarget.id)
      } else {
        await dispatch({ type: 'REMOVE_BLACKOUT', payload: deleteTarget.id })
        toast.success('Date unblocked')
      }
      setDeleteTarget(null)
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleSaveService = async () => {
    if (!canManageOperations) {
      toast.error('Only owners can manage services')
      return
    }
    if (!svcForm.title) {
      toast.error('Service title is required')
      return
    }
    const icons = ['Stethoscope', 'Sparkles', 'Smile', 'Heart', 'Activity', 'Microscope']
    try {
      if (editingSvc) {
        await dispatch({
          type: 'SET_SERVICES',
          payload: state.services.map((s) =>
            s.id === editingSvc ? { ...s, title: svcForm.title, description: svcForm.description } : s
          ),
        })
        toast.success('Service updated')
      } else {
        const newSvc: Service = {
          id: 'SRV' + generateId(),
          title: svcForm.title,
          description: svcForm.description,
          icon: icons[Math.floor(Math.random() * icons.length)],
        }
        await dispatch({ type: 'SET_SERVICES', payload: [...state.services, newSvc] })
        toast.success('Service added')
      }
      setSvcForm({ title: '', description: '' })
      setEditingSvc(null)
    } catch {
      toast.error('Failed to save service')
    }
  }

  const handleDeleteService = async (id: string) => {
    if (!canManageOperations) {
      toast.error('Only owners can manage services')
      return
    }
    if (state.doctors.some((d) => d.serviceIds.includes(id))) {
      toast.error('Remove this service from all doctors before deleting it')
      return
    }
    try {
      await dispatch({ type: 'SET_SERVICES', payload: state.services.filter((s) => s.id !== id) })
      toast.success('Service removed')
    } catch {
      toast.error('Failed to remove service')
    }
  }

  const handleAddBlackout = async () => {
    if (!canManageOperations) {
      toast.error('Only owners can manage blackout dates')
      return
    }
    if (!blackoutDate) return
    try {
      await dispatch({ type: 'ADD_BLACKOUT', payload: { date: blackoutDate, reason: blackoutReason } })
      toast.success('Date blocked')
      setBlackoutDate('')
      setBlackoutReason('')
    } catch {
      toast.error('Failed to block date')
    }
  }

  const handleResetAll = async () => {
    if (!canReset) {
      toast.error('Reset is available only to owners during local development')
      return
    }
    if (resetConfirm !== 'RESET') return
    try {
      await dispatch({ type: 'RESET_ALL' })
      setResetConfirm('')
      toast.success('All data has been reset to defaults')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reset data'
      toast.error(message)
    }
  }

  return (
    <div>
      <div className="flex gap-1 mb-6 border-b border-border overflow-x-auto">
        {(['clinic', 'doctors', 'services', 'blackout'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setActiveSection(s)}
            className={`whitespace-nowrap px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer capitalize ${
              activeSection === s ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-text-primary'
            }`}
          >
            {s === 'blackout' ? 'Blackout Dates' : s}
          </button>
        ))}
      </div>

      {activeSection === 'clinic' && (
        <div className="space-y-6">
          <Card>
            <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
              <Building2 size={18} /> Clinic Information
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Clinic Name"
                value={clinicForm.name}
                onChange={(e) => setClinicField('name', e.target.value)}
              />
              <Input
                label="Phone Number"
                value={clinicForm.phone}
                onChange={(e) => setClinicField('phone', e.target.value)}
              />
              <Input
                label="Email"
                type="email"
                value={clinicForm.email}
                onChange={(e) => setClinicField('email', e.target.value)}
              />
              <Input
                  label="Emergency Contact"
                  value={clinicForm.emergencyContact}
                  onChange={(e) => setClinicField('emergencyContact', e.target.value)}
                />
                <Input
                  label="Logo URL (optional)"
                  value={clinicForm.logo}
                  onChange={(e) => setClinicField('logo', e.target.value)}
                  placeholder="https://example.com/logo.png"
                />
                <div className="sm:col-span-2">
                  <Input
                    label="Tagline (hero heading)"
                    value={clinicForm.tagline}
                    onChange={(e) => setClinicField('tagline', e.target.value)}
                  />
                </div>
              <div className="sm:col-span-2">
                <Textarea
                  label="About / Description"
                  value={clinicForm.about}
                  onChange={(e) => setClinicField('about', e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Address"
                  value={clinicForm.address}
                  onChange={(e) => setClinicField('address', e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-text-primary mb-2">Clinic Hours</label>
                {clinicForm.hours.map((h, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={h.day}
                      onChange={(e) => {
                        const updated = [...clinicForm.hours]
                        updated[i] = { ...updated[i], day: e.target.value }
                        setClinicField('hours', updated)
                      }}
                      className="flex-1 rounded-lg border border-border bg-white px-3 py-2 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      placeholder="e.g. Monday – Friday"
                    />
                    <input
                      type="text"
                      value={h.time}
                      onChange={(e) => {
                        const updated = [...clinicForm.hours]
                        updated[i] = { ...updated[i], time: e.target.value }
                        setClinicField('hours', updated)
                      }}
                      className="flex-1 rounded-lg border border-border bg-white px-3 py-2 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      placeholder="e.g. 9:00 AM – 7:00 PM"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <Button onClick={handleSaveClinic} disabled={!canManageClinic}>
                Save Clinic Info
              </Button>
            </div>
          </Card>
        </div>
      )}

      {activeSection === 'doctors' && (
        <div className="space-y-6">
          <Card>
            <h3 className="font-semibold text-text-primary mb-4">{editingDoc ? 'Edit Doctor' : 'Add New Doctor'}</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Full Name" value={docForm.name} onChange={(e) => setDocForm({ ...docForm, name: e.target.value })} />
              <select
                value={docForm.specialization}
                onChange={(e) => setDocForm({ ...docForm, specialization: e.target.value })}
                className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Select Specialization</option>
                {SPECIALIZATIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <Input label="Experience (years)" type="number" value={docForm.experience} onChange={(e) => setDocForm({ ...docForm, experience: e.target.value })} />
              <Input label="Consultation Fee (NPR)" type="number" value={docForm.fee} onChange={(e) => setDocForm({ ...docForm, fee: e.target.value })} />
              <Input label="Photo URL (optional)" value={docForm.image} onChange={(e) => setDocForm({ ...docForm, image: e.target.value })} placeholder="https://example.com/doctor.jpg" />
              <div className="sm:col-span-2">
                <Input label="Education" value={docForm.education} onChange={(e) => setDocForm({ ...docForm, education: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <Textarea label="About" value={docForm.about} onChange={(e) => setDocForm({ ...docForm, about: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-text-primary mb-2">Services this doctor handles</label>
                <div className="flex flex-wrap gap-2">
                  {state.services.map((service) => (
                    <label
                      key={service.id}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium border cursor-pointer transition-colors ${
                        docServiceIds.includes(service.id)
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-text-muted border-border hover:border-primary'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={docServiceIds.includes(service.id)}
                        onChange={() => {
                          setDocServiceIds((prev) =>
                            prev.includes(service.id) ? prev.filter((id) => id !== service.id) : [...prev, service.id]
                          )
                        }}
                        className="sr-only"
                      />
                      {service.title}
                    </label>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-text-primary mb-2">Available Days</label>
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((d) => (
                    <label
                      key={d}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium border cursor-pointer transition-colors ${
                        docDays.includes(d)
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-text-muted border-border hover:border-primary'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={docDays.includes(d)}
                        onChange={() => {
                          setDocDays((prev) =>
                            prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
                          )
                        }}
                        className="sr-only"
                      />
                      {d === 'Mon' ? 'Mon' : d === 'Tue' ? 'Tue' : d === 'Wed' ? 'Wed' : d === 'Thu' ? 'Thu' : d === 'Fri' ? 'Fri' : d === 'Sat' ? 'Sat' : 'Sun'}
                    </label>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <Input label="Available Slots (comma-separated, e.g. 09:00,10:00,11:00)" value={docForm.slots} onChange={(e) => setDocForm({ ...docForm, slots: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={handleSaveDoctor} disabled={!canManageOperations}>
                {editingDoc ? 'Update Doctor' : 'Add Doctor'}
              </Button>
              {editingDoc && (
                <Button variant="outline" onClick={() => { resetDocForm(); setEditingDoc(null) }}>
                  Cancel
                </Button>
              )}
            </div>
          </Card>

          <div className="space-y-3">
            {pagedDoctors.map((d) => (
              <Card key={d.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium text-text-primary">{d.name}</h4>
                    <p className="text-sm text-text-muted">{d.specialization} &middot; {d.experience} yrs &middot; Rs. {d.consultationFee}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => {
                      setEditingDoc(d.id)
                      setDocDays(d.availableDays)
                      setDocServiceIds(d.serviceIds)
                      setDocForm({
                        name: d.name,
                        specialization: d.specialization,
                        experience: String(d.experience),
                        education: d.education,
                        about: d.about,
                        fee: String(d.consultationFee),
                        slots: d.availableSlots.join(', '),
                        image: d.image,
                      })
                    }}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={!canManageOperations}
                      onClick={() => setDeleteTarget({ kind: 'doctor', id: d.id, label: d.name })}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
            <Pagination
              page={doctorPage}
              pageSize={SETTINGS_PAGE_SIZE}
              total={state.doctors.length}
              onPageChange={setDoctorPage}
            />
          </div>
        </div>
      )}

      {activeSection === 'services' && (
        <div className="space-y-6">
          <Card>
            <h3 className="font-semibold text-text-primary mb-4">{editingSvc ? 'Edit Service' : 'Add New Service'}</h3>
            <div className="space-y-4">
              <Input label="Service Title" value={svcForm.title} onChange={(e) => setSvcForm({ ...svcForm, title: e.target.value })} />
              <Textarea label="Description" value={svcForm.description} onChange={(e) => setSvcForm({ ...svcForm, description: e.target.value })} />
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={handleSaveService} disabled={!canManageOperations}>
                {editingSvc ? 'Update Service' : 'Add Service'}
              </Button>
              {editingSvc && (
                <Button variant="outline" onClick={() => { setSvcForm({ title: '', description: '' }); setEditingSvc(null) }}>
                  Cancel
                </Button>
              )}
            </div>
          </Card>

          <div className="space-y-3">
            {pagedServices.map((s) => (
              <Card key={s.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium text-text-primary">{s.title}</h4>
                    <p className="text-sm text-text-muted">{s.description}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button size="sm" variant="outline" onClick={() => {
                      setEditingSvc(s.id)
                      setSvcForm({ title: s.title, description: s.description })
                    }}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={!canManageOperations}
                      onClick={() => setDeleteTarget({ kind: 'service', id: s.id, label: s.title })}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
            <Pagination
              page={servicePage}
              pageSize={SETTINGS_PAGE_SIZE}
              total={state.services.length}
              onPageChange={setServicePage}
            />
          </div>
        </div>
      )}

      {activeSection === 'blackout' && (
        <div className="space-y-6">
          <Card>
            <h3 className="font-semibold text-text-primary mb-4">Block a Date</h3>
            <div className="flex flex-col sm:flex-row gap-3 items-end">
              <Input label="Date" type="date" value={blackoutDate} onChange={(e) => setBlackoutDate(e.target.value)} />
              <Input label="Reason (optional)" value={blackoutReason} onChange={(e) => setBlackoutReason(e.target.value)} placeholder="e.g. Public holiday" />
              <Button onClick={handleAddBlackout} className="shrink-0" disabled={!canManageOperations}>
                <Plus size={16} /> Block
              </Button>
            </div>
          </Card>

          {state.blackoutDates.length === 0 ? (
            <p className="text-sm text-text-muted text-center py-8">No blocked dates yet.</p>
          ) : (
            <div className="space-y-2">
              {pagedBlackoutDates.map((b) => (
                <div key={b.date} className="flex items-center justify-between bg-surface rounded-lg px-4 py-3">
                  <div>
                    <span className="text-sm font-medium text-text-primary">{formatDate(b.date)}</span>
                    {b.reason && <span className="text-sm text-text-muted ml-2">— {b.reason}</span>}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={!canManageOperations}
                    onClick={() => setDeleteTarget({ kind: 'blackout', id: b.date, label: formatDate(b.date) })}
                  >
                    <Trash2 size={14} className="text-danger" />
                  </Button>
                </div>
              ))}
              <Pagination
                page={blackoutPage}
                pageSize={SETTINGS_PAGE_SIZE}
                total={state.blackoutDates.length}
                onPageChange={setBlackoutPage}
              />
            </div>
          )}
        </div>
      )}

      {canReset && <div className="mt-8">
        <Card className="border-danger/30">
          <h3 className="font-semibold text-danger mb-4 flex items-center gap-2">
            <AlertTriangle size={18} /> Danger Zone
          </h3>
          <p className="text-sm text-text-muted mb-4">
            This permanently deletes all appointments, enquiries, doctors, services, and blackout dates, then restores default doctors/services. This cannot be undone.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
            <Input
              label='Type "RESET" to confirm'
              value={resetConfirm}
              onChange={(e) => setResetConfirm(e.target.value)}
              placeholder='Type RESET'
              className="max-w-[200px]"
            />
            <Button variant="danger" onClick={handleResetAll} disabled={resetConfirm !== 'RESET'}>
              <Trash2 size={16} /> Reset All Data
            </Button>
          </div>
        </Card>
      </div>}
      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete ${deleteTarget?.kind === 'blackout' ? 'Blocked Date' : deleteTarget?.kind ?? 'Item'}`}
        message={`Delete ${deleteTarget?.label || 'this item'}? This action cannot be undone.`}
        confirmLabel={deleteTarget?.kind === 'blackout' ? 'Unblock Date' : 'Delete'}
        loading={deleteLoading}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
