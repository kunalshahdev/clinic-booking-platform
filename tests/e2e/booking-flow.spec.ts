import { expect, test } from '@playwright/test'

function nextClinicDay() {
  const date = new Date()
  for (let offset = 1; offset <= 8; offset += 1) {
    const candidate = new Date(date)
    candidate.setDate(date.getDate() + offset)
    const day = candidate.getDay()
    if (day >= 1 && day <= 6) {
      return candidate.toISOString().slice(0, 10)
    }
  }
  throw new Error('No clinic day found')
}

test('books a public appointment from start to confirmation', async ({ page }) => {
  await page.goto('/book-appointment')

  await page.getByLabel(/full name/i).fill('E2E Test Patient')
  await page.getByLabel(/phone number/i).fill('9800001234')
  await page.getByRole('button', { name: /continue/i }).click()

  await page.getByLabel(/age/i).fill('32')
  await page.getByLabel(/gender/i).selectOption('Male')
  await page.getByLabel(/email/i).fill('e2e@example.com')
  await page.getByLabel(/department|service/i).selectOption('SRV001')
  await page.getByLabel(/^doctor/i).selectOption('DOC001')
  await page.getByLabel(/^date/i).fill(nextClinicDay())

  const firstSlot = page.locator('button:not([disabled])').filter({ hasText: /AM|PM/ }).first()
  await expect(firstSlot).toBeEnabled()
  await firstSlot.click()

  await page.getByLabel(/symptoms/i).fill('Automated booking flow check')
  await page.getByRole('button', { name: /confirm/i }).click()

  await expect(page.getByRole('heading', { name: /booking confirmed/i })).toBeVisible()
  await expect(page.getByText('Appointment ID', { exact: true })).toBeVisible()
  await expect(page.getByText('E2E Test Patient')).toBeVisible()
})

test('accepts and normalizes a formatted Nepali phone number', async ({ page }) => {
  await page.goto('/book-appointment')

  await page.getByLabel(/full name/i).fill('Formatted Phone Demo')
  await page.getByLabel(/phone number/i).fill('+977 980-000-1234')
  await page.getByRole('button', { name: /continue/i }).click()

  await expect(page.getByText(/step 2 of 2/i)).toBeVisible()
})

test('shows useful validation and does not advance with invalid booking details', async ({ page }) => {
  await page.goto('/book-appointment')
  await page.getByRole('button', { name: /continue/i }).click()

  await expect(page.getByText('Patient name is required')).toBeVisible()
  await expect(page.getByText('Phone number is required')).toBeVisible()

  await page.getByLabel(/full name/i).fill('Validation Demo')
  await page.getByLabel(/phone number/i).fill('12345')
  await page.getByRole('button', { name: /continue/i }).click()
  await expect(page.getByText(/valid 10-digit phone number/i)).toBeVisible()
  await expect(page.getByText(/step 1 of 2/i)).toBeVisible()
})

test('blocks a slot immediately after it is booked in the same session', async ({ page }) => {
  const clinicDate = nextClinicDay()
  await page.goto('/book-appointment')
  await page.getByLabel(/full name/i).fill('Slot Protection Demo')
  await page.getByLabel(/phone number/i).fill('9800005678')
  await page.getByRole('button', { name: /continue/i }).click()
  await page.getByLabel(/age/i).fill('30')
  await page.getByLabel(/gender/i).selectOption('Female')
  await page.getByLabel(/email/i).fill('slot.demo@example.com')
  await page.getByLabel(/department|service/i).selectOption('SRV001')
  await page.getByLabel(/^doctor/i).selectOption('DOC001')
  await page.getByLabel(/^date/i).fill(clinicDate)

  const chosenSlot = page.locator('button:not([disabled])').filter({ hasText: /AM|PM/ }).first()
  const chosenLabel = await chosenSlot.textContent()
  await chosenSlot.click()
  await page.getByRole('button', { name: /confirm/i }).click()
  await expect(page.getByRole('heading', { name: /booking confirmed/i })).toBeVisible()

  await page.getByRole('button', { name: /book another/i }).click()
  await page.getByLabel(/full name/i).fill('Second Slot Demo')
  await page.getByLabel(/phone number/i).fill('9800005679')
  await page.getByRole('button', { name: /continue/i }).click()
  await page.getByLabel(/age/i).fill('31')
  await page.getByLabel(/gender/i).selectOption('Male')
  await page.getByLabel(/email/i).fill('second.slot@example.com')
  await page.getByLabel(/department|service/i).selectOption('SRV001')
  await page.getByLabel(/^doctor/i).selectOption('DOC001')
  await page.getByLabel(/^date/i).fill(clinicDate)

  await expect(page.getByRole('button', { name: chosenLabel?.trim() || '' })).toBeDisabled()
})

test('submits an enquiry and displays its reference', async ({ page }) => {
  await page.goto('/enquiry')
  await page.getByLabel(/full name/i).fill('Enquiry Demo Visitor')
  await page.getByLabel(/phone number/i).fill('+977 981-000-1234')
  await page.getByLabel(/^email/i).fill('enquiry.demo@example.com')
  await page.getByLabel(/category/i).selectOption('Fees')
  await page.getByLabel(/subject/i).fill('Demo consultation fee')
  await page.getByLabel(/message/i).fill('Synthetic portfolio enquiry with no patient information.')
  await page.getByRole('button', { name: /submit enquiry/i }).click()

  await expect(page.getByRole('heading', { name: /enquiry submitted/i })).toBeVisible()
  await expect(page.getByText('Enquiry ID')).toBeVisible()
})

test('protects the admin dashboard behind authentication', async ({ page }) => {
  await page.goto('/admin')
  await expect(page.getByRole('heading', { name: /admin access/i })).toBeVisible()
  await page.getByLabel(/^email/i).fill('owner@example.com')
  await page.getByLabel(/^password/i).fill('not-a-real-password')
  await page.getByRole('button', { name: /sign in/i }).click()
  await expect(page.getByText(/supabase credentials are not configured/i)).toBeVisible()
})

test('opens a read-only sample dashboard with fictional Nepal data', async ({ page }) => {
  await page.goto('/admin')
  await page.getByRole('button', { name: /view sample dashboard/i }).click()

  await expect(page.getByText(/sample dashboard:/i)).toBeVisible()
  await expect(page.getByRole('button', { name: /appointments \(8\)/i })).toBeVisible()
  await expect(page.getByText('Sagar Shrestha').first()).toBeVisible()
  await expect(page.getByText('Asmita Karki').first()).toBeVisible()
  await expect(page.getByRole('button', { name: /exit demo/i }).first()).toBeVisible()
})

test('renders public routes and a useful not-found page', async ({ page }) => {
  for (const [path, heading] of [
    ['/services', /our services/i],
    ['/doctors', /our doctors/i],
    ['/contact', /contact/i],
  ] as const) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible()
  }

  await page.goto('/missing-page')
  await expect(page.getByText(/page not found/i)).toBeVisible()
})
