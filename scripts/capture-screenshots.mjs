import { mkdir } from 'node:fs/promises'
import process from 'node:process'
import { chromium } from '@playwright/test'

const baseURL = process.env.DEMO_URL || 'https://clinic-booking-platform.vercel.app'
const ownerEmail = process.env.DEMO_OWNER_EMAIL
const ownerPassword = process.env.DEMO_OWNER_PASSWORD

if (!ownerEmail || !ownerPassword) {
  throw new Error('DEMO_OWNER_EMAIL and DEMO_OWNER_PASSWORD are required')
}

await mkdir('public/screenshots', { recursive: true })

const browser = await chromium.launch({ headless: true })
const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await desktop.newPage()

await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
await page.getByRole('heading', { name: /simple online appointments/i }).waitFor()
await page.getByAltText(/doctor speaking with a patient/i).evaluate((image) => {
  if (image.complete && image.naturalWidth > 0) return
  return new Promise((resolve, reject) => {
    image.addEventListener('load', resolve, { once: true })
    image.addEventListener('error', reject, { once: true })
  })
})
await page.screenshot({ path: 'public/screenshots/home-desktop.png', fullPage: true })

await page.goto(`${baseURL}/book-appointment`, { waitUntil: 'domcontentloaded' })
await page.getByRole('heading', { name: 'Book Appointment' }).waitFor()
await page.screenshot({ path: 'public/screenshots/booking-desktop.png', fullPage: true })

await page.goto(`${baseURL}/admin`, { waitUntil: 'domcontentloaded' })
await page.getByLabel(/^email/i).fill(ownerEmail)
await page.getByLabel(/^password/i).fill(ownerPassword)
await page.getByRole('button', { name: /sign in/i }).click()
await page.getByText('Admin Dashboard', { exact: true }).waitFor({ timeout: 15000 })
await page.screenshot({ path: 'public/screenshots/admin-dashboard.png', fullPage: false })

await desktop.close()

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true })
const mobilePage = await mobile.newPage()
await mobilePage.goto(baseURL, { waitUntil: 'domcontentloaded' })
await mobilePage.getByRole('heading', { name: /simple online appointments/i }).waitFor()
await mobilePage.getByAltText(/doctor speaking with a patient/i).evaluate((image) => {
  if (image.complete && image.naturalWidth > 0) return
  return new Promise((resolve, reject) => {
    image.addEventListener('load', resolve, { once: true })
    image.addEventListener('error', reject, { once: true })
  })
})
await mobilePage.screenshot({ path: 'public/screenshots/home-mobile.png', fullPage: true })

await mobilePage.goto(`${baseURL}/book-appointment`, { waitUntil: 'domcontentloaded' })
await mobilePage.getByRole('heading', { name: 'Book Appointment' }).waitFor()
await mobilePage.screenshot({ path: 'public/screenshots/booking-mobile.png', fullPage: true })

await mobile.close()
await browser.close()
console.log('Production screenshots updated in public/screenshots')
