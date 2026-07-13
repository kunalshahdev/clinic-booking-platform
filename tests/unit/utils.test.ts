import assert from 'node:assert/strict'
import test from 'node:test'
import { isValidPhone, normalizeNepalPhone } from '../../src/lib/utils.ts'

test('normalizes supported Nepali mobile formats to one canonical value', () => {
  assert.equal(normalizeNepalPhone('9801234567'), '9801234567')
  assert.equal(normalizeNepalPhone('+977 980-123-4567'), '9801234567')
  assert.equal(normalizeNepalPhone('977-981-234-5678'), '9812345678')
})

test('validates only Nepali 97/98 mobile numbers after normalization', () => {
  assert.equal(isValidPhone('+977 980-123-4567'), true)
  assert.equal(isValidPhone('9812345678'), true)
  assert.equal(isValidPhone('9612345678'), false)
  assert.equal(isValidPhone('980123456'), false)
})
