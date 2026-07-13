import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

const read = (path) => readFileSync(path, 'utf8')

assert.ok(existsSync('supabase/migrations/004_roles_patients_audit.sql'), 'roles/patients/audit migration is missing')
assert.ok(existsSync('supabase/migrations/003_appointment_admin_notes.sql'), 'admin notes migration is missing')
assert.ok(existsSync('supabase/migrations/006_receptionist_limits.sql'), 'receptionist limits migration is missing')

const migration = read('supabase/migrations/004_roles_patients_audit.sql')
assert.match(migration, /create table if not exists admin_roles/, 'admin_roles table missing')
assert.match(migration, /create table if not exists patients/, 'patients table missing')
assert.match(migration, /create table if not exists audit_logs/, 'audit_logs table missing')
assert.match(migration, /current_admin_role/, 'role helper missing')

const appContext = read('src/context/AppContext.tsx')
assert.match(appContext, /UPDATE_APPOINTMENT/, 'appointment update action missing')
assert.match(appContext, /patientRowFromAppointment/, 'patient upsert helper missing')
assert.match(appContext, /UPSERT_ADMIN_ROLE/, 'admin role management action missing')

const integrity = read('supabase/migrations/005_server_integrity.sql')
assert.match(integrity, /sync_patient_from_appointment/, 'patient sync trigger missing')
assert.match(integrity, /log_audit_event/, 'audit trigger missing')
assert.match(integrity, /reset_clinic_defaults/, 'reset rpc missing')

const receptionistLimits = read('supabase/migrations/006_receptionist_limits.sql')
assert.match(receptionistLimits, /current_admin_role\(\) = 'owner'/, 'owner-only restriction missing')
assert.match(receptionistLimits, /current_admin_role\(\) in \('owner', 'receptionist'\)/, 'front-desk restriction missing')

const admin = read('src/pages/AdminDashboard.tsx')
assert.match(admin, /handleOpenConfirmationWhatsApp/, 'WhatsApp draft flow missing')
assert.match(admin, /Staff Roles/, 'staff role management UI missing')

const editAppointmentModal = read('src/features/admin/components/EditAppointmentModal.tsx')
assert.match(editAppointmentModal, /availableSlots/, 'edit modal slot availability check missing')

const settingsPanel = read('src/features/admin/components/SettingsPanel.tsx')
assert.match(settingsPanel, /import\.meta\.env\.DEV/, 'production-hidden reset guard missing')
assert.match(settingsPanel, /ConfirmDialog/, 'delete confirmation dialog missing')

const authHelpers = read('src/features/admin/auth.ts')
assert.match(authHelpers, /Email is not confirmed/, 'auth confirmation guidance missing')

const pagination = read('src/features/admin/components/Pagination.tsx')
assert.match(pagination, /Showing \{start\}-\{end\} of \{total\}/, 'pagination component missing')

const utils = read('src/lib/utils.ts')
assert.match(utils, /normalizeNepalPhone/, 'Nepal phone normalization missing')
assert.match(utils, /\^9\[78\]\\d\{8\}\$/, 'Nepal phone validation missing')

const bookingIntegrity = read('supabase/migrations/008_booking_integrity_and_hardening.sql')
assert.match(bookingIntegrity, /enforce_appointment_availability/, 'server-side booking validation missing')
assert.match(bookingIntegrity, /revoke all on function reset_clinic_defaults/, 'anonymous reset protection missing')

console.log('Smoke tests passed')
