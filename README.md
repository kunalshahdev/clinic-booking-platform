# Clinic Booking Platform

[![Tests](https://github.com/kunalshahdev/clinic-booking-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/kunalshahdev/clinic-booking-platform/actions/workflows/ci.yml)
[![Live site](https://img.shields.io/badge/Live%20site-Vercel-black?logo=vercel)](https://clinic-booking-platform.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

I built this project to learn how a real clinic booking website could work from start to finish. Patients can book an appointment or send an enquiry, while clinic staff can manage bookings from a protected dashboard.

**Live site:** [clinic-booking-platform.vercel.app](https://clinic-booking-platform.vercel.app)

> This is a portfolio demo. The clinic, doctors, patients, phone numbers, and enquiries are sample data only.

## Screenshots

### Home page

![Home page](public/screenshots/home-desktop.png)

### Appointment booking

![Appointment booking form](public/screenshots/booking-desktop.png)

### Admin dashboard

![Admin dashboard](public/screenshots/admin-dashboard.png)

### Mobile view

<img src="public/screenshots/home-mobile.png" alt="Mobile home page" width="360" />

## What the project can do

For patients:

- View clinic services and doctors
- Check available dates and time slots
- Book an appointment online
- Send a general enquiry
- Contact the clinic through phone or WhatsApp

For clinic staff:

- Sign in to a protected admin dashboard
- Search, filter, confirm, complete, or cancel appointments
- View patient history and enquiries
- Manage doctors, services, clinic information, and closed dates
- Assign owner, receptionist, doctor, and viewer roles
- Export appointment data and backups

## Tools I used

- React and TypeScript for the website
- Tailwind CSS for styling
- Supabase for PostgreSQL, authentication, and Row Level Security
- Vercel for hosting
- Playwright for browser tests
- GitHub Actions for automatic checks

## Run it on your computer

You need Node.js 18 or newer.

```bash
git clone https://github.com/kunalshahdev/clinic-booking-platform.git
cd clinic-booking-platform
npm install
cp .env.example .env
npm run dev
```

Add your own Supabase values to `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

The website will also run with local sample data when these values are empty.

## Set up Supabase

1. Create a Supabase project.
2. Open the SQL Editor.
3. Run the files in `supabase/migrations` from `001` to `008`.
4. Run `supabase/demo_seed.sql` if you want the same sample data as the live demo.
5. Create a user in Supabase Authentication for dashboard access.

The database includes Row Level Security. Public visitors can see clinic information and available slots, but they cannot read private appointment or patient records.

## Useful commands

```bash
npm run check   # lint, TypeScript, smoke tests, and unit tests
npm run e2e     # browser tests
npm run build   # production build
```

## Things I focused on

- Preventing two active bookings for the same doctor, date, and time
- Checking appointment rules in PostgreSQL as well as in the browser
- Keeping patient records behind authenticated staff access
- Making Nepali phone number formats work consistently
- Keeping destructive reset tools out of the production interface
- Making the booking flow usable on mobile screens

## Current limitations

This is a single-clinic learning project, not a finished hospital system. It does not include online payments, SMS reminders, or a medical privacy/compliance review. Real patient information should not be entered into the public demo.

## License

MIT
