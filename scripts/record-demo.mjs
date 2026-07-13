import { mkdir, rm } from 'node:fs/promises'
import process from 'node:process'
import { chromium } from '@playwright/test'

const baseURL = process.env.DEMO_URL || 'https://clinic-booking-platform.vercel.app'
const ownerEmail = process.env.DEMO_OWNER_EMAIL
const ownerPassword = process.env.DEMO_OWNER_PASSWORD

if (!ownerEmail || !ownerPassword) {
  throw new Error('DEMO_OWNER_EMAIL and DEMO_OWNER_PASSWORD are required')
}

const outputDir = 'artifacts/demo-video'
await rm(outputDir, { recursive: true, force: true })
await mkdir(outputDir, { recursive: true })

const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  recordVideo: { dir: outputDir, size: { width: 1280, height: 720 } },
})
const page = await context.newPage()

const pause = (milliseconds = 1400) => page.waitForTimeout(milliseconds)
const caption = async (message) => {
  await page.evaluate((text) => {
    let element = document.querySelector('#portfolio-demo-caption')
    if (!element) {
      element = document.createElement('div')
      element.id = 'portfolio-demo-caption'
      Object.assign(element.style, {
        position: 'fixed', left: '50%', bottom: '28px', transform: 'translateX(-50%)',
        zIndex: '2147483647', padding: '12px 20px', borderRadius: '999px',
        background: 'rgba(8, 47, 55, 0.94)', color: 'white', font: '600 18px system-ui',
        boxShadow: '0 10px 30px rgba(0,0,0,.28)', pointerEvents: 'none',
      })
      document.body.appendChild(element)
    }
    element.textContent = text
  }, message)
}

const nextClinicDay = () => {
  const date = new Date()
  for (let offset = 1; offset <= 8; offset += 1) {
    const candidate = new Date(date)
    candidate.setDate(date.getDate() + offset)
    if (candidate.getDay() >= 1 && candidate.getDay() <= 6) {
      const year = candidate.getFullYear()
      const month = String(candidate.getMonth() + 1).padStart(2, '0')
      const day = String(candidate.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }
  }
  throw new Error('No clinic day found')
}

const patientName = 'Portfolio Demo Patient'
const patientPhone = `98${String(Date.now()).slice(-8)}`
const appointmentDate = nextClinicDay()

await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
await page.getByRole('heading', { name: /fictional clinic experience/i }).waitFor()
await caption('Responsive clinic website • React + TypeScript + Supabase')
await pause(2200)
await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'smooth' }))
await pause(1800)
await page.evaluate(() => window.scrollTo({ top: 1750, behavior: 'smooth' }))
await caption('Services, doctors, availability, and mobile-first booking')
await pause(2200)

await page.goto(`${baseURL}/book-appointment`, { waitUntil: 'domcontentloaded' })
await caption('Patient booking journey')
await page.getByLabel(/full name/i).fill(patientName)
await page.getByLabel(/phone number/i).fill(`+977 ${patientPhone.slice(0, 3)}-${patientPhone.slice(3, 6)}-${patientPhone.slice(6)}`)
await pause()
await page.getByRole('button', { name: /continue/i }).click()
await page.getByLabel(/age/i).fill('30')
await page.getByLabel(/gender/i).selectOption('Female')
await page.getByLabel(/^email/i).fill('portfolio.patient@example.com')
await page.getByLabel(/department|service/i).selectOption('SRV001')
await page.getByLabel(/^doctor/i).selectOption('DOC001')
await page.getByLabel(/^date/i).fill(appointmentDate)
const chosenSlot = page.locator('button:not([disabled])').filter({ hasText: /AM|PM/ }).first()
const chosenSlotLabel = (await chosenSlot.textContent())?.trim() || '9:00 AM'
await chosenSlot.click()
await page.getByLabel(/symptoms/i).fill('Synthetic portfolio demonstration — no real medical information')
await caption('Formatted Nepali phone numbers are normalized automatically')
await pause(1800)
await page.getByRole('button', { name: /confirm/i }).click()
await page.getByRole('heading', { name: /booking confirmed/i }).waitFor()
await caption('Booking saved securely with a reference ID')
await pause(2200)

await page.getByRole('button', { name: /book another/i }).click()
await page.getByLabel(/full name/i).fill('Second Demo Visitor')
await page.getByLabel(/phone number/i).fill('9800000097')
await page.getByRole('button', { name: /continue/i }).click()
await page.getByLabel(/age/i).fill('31')
await page.getByLabel(/gender/i).selectOption('Male')
await page.getByLabel(/^email/i).fill('second.demo@example.com')
await page.getByLabel(/department|service/i).selectOption('SRV001')
await page.getByLabel(/^doctor/i).selectOption('DOC001')
await page.getByLabel(/^date/i).fill(appointmentDate)
await page.getByRole('button', { name: chosenSlotLabel }).waitFor({ state: 'visible' })
await caption(`Slot protection: ${chosenSlotLabel} is now unavailable`)
await pause(2300)

await page.goto(`${baseURL}/admin`, { waitUntil: 'domcontentloaded' })
await page.getByLabel(/^email/i).fill(ownerEmail)
await page.getByLabel(/^password/i).fill(ownerPassword)
await caption('Secure owner dashboard with database-backed roles')
await page.getByRole('button', { name: /sign in/i }).click()
await page.getByText('Admin Dashboard', { exact: true }).waitFor({ timeout: 15000 })
await pause(1800)
await page.getByLabel('Search appointments').fill(patientName)
await page.getByText(patientName, { exact: true }).first().waitFor()
await caption('The new booking appears instantly in the clinic worklist')
await pause(1800)
await page.getByRole('button', { name: 'Confirm', exact: true }).first().click()
await page.getByText('Confirmed', { exact: true }).first().waitFor()
await caption('Clinic staff can confirm and manage appointment status')
await pause(2000)

await page.getByRole('button', { name: /reports/i }).first().click()
await caption('Operational reporting for clinic owners')
await pause(2200)
await page.getByRole('button', { name: /settings/i }).first().click()
await caption('Owner-managed clinic, doctor, service, and blackout settings')
await pause(2200)

await page.setViewportSize({ width: 390, height: 720 })
await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
await caption('Fully responsive for patients booking from mobile')
await pause(2500)

await context.close()
await browser.close()
console.log(`Demo video recorded in ${outputDir}`)
