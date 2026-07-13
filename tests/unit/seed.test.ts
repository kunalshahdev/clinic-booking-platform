import assert from 'node:assert/strict'
import test from 'node:test'
import { seedAppointments, seedEnquiries } from '../../src/data/seed.ts'

test('demo dashboard has eight fictional Nepal appointments', () => {
  assert.equal(seedAppointments.length, 8)
  assert.equal(new Set(seedAppointments.map((appointment) => appointment.id)).size, 8)

  for (const appointment of seedAppointments) {
    assert.match(appointment.id, /^DEMO-APT-/)
    assert.match(appointment.phone, /^98000000\d{2}$/)
    assert.match(appointment.email, /\.demo@example\.com$/)
    assert.ok(['DOC001', 'DOC002', 'DOC003'].includes(appointment.doctorId))
    assert.ok(['SRV001', 'SRV002', 'SRV003'].includes(appointment.serviceId))
  }
})

test('demo enquiries use fictional contact details', () => {
  assert.equal(seedEnquiries.length, 4)

  for (const enquiry of seedEnquiries) {
    assert.match(enquiry.id, /^DEMO-ENQ-/)
    assert.match(enquiry.phone, /^98000000\d{2}$/)
    assert.match(enquiry.email, /\.demo@example\.com$/)
  }
})
