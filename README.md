# Clinic Booking Platform — Online Appointment Booking & Enquiry System

[![CI](https://github.com/kunalshahdev/clinic-booking-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/kunalshahdev/clinic-booking-platform/actions/workflows/ci.yml)
[![Vercel](https://img.shields.io/badge/deployment-Vercel-000000?logo=vercel)](https://clinic-booking-platform.vercel.app)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A professional, modern web application for private clinics. Patients book appointments and send enquiries online. All data syncs to a Supabase database — so the admin sees bookings from the clinic computer and patients can book from their phones at home.

Built with React, TypeScript, Vite, Tailwind CSS, and Supabase.

> Portfolio demo: every patient, appointment, contact, and enquiry in `supabase/demo_seed.sql` is explicitly synthetic. Do not enter real medical information into the public demo.

## Live Demo

- Application: [clinic-booking-platform.vercel.app](https://clinic-booking-platform.vercel.app)
- Admin route: `/admin`
- Demo-owner credentials are shared separately from the repository and can be rotated without a code change.

## Screenshots

| Desktop home | Desktop booking |
|---|---|
| ![Clinic home page](public/screenshots/home-desktop.png) | ![Appointment booking page](public/screenshots/booking-desktop.png) |

| Mobile home | Mobile booking |
|---|---|
| ![Responsive clinic home page](public/screenshots/home-mobile.png) | ![Responsive appointment form](public/screenshots/booking-mobile.png) |

## Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| TypeScript (strict) | Type safety |
| Vite | Build tool |
| Tailwind CSS v4 | Styling |
| React Router v7 | Client-side routing |
| Context API + useReducer | State management |
| Supabase | PostgreSQL database, Auth, Row Level Security |
| Playwright | End-to-end booking-flow tests |
| GitHub Actions | CI checks |
| Lucide React | Icons |
| react-hot-toast | Notifications |

## Prerequisites

- Node.js 18+
- A Supabase account (free at [supabase.com](https://supabase.com))
- A domain (for deployment — e.g., `yourclinic.com`)

## Setup

### 1. Supabase setup

1. Go to [supabase.com](https://supabase.com) and create a project
2. In the SQL Editor, run every file in `supabase/migrations/` in numeric order:

   ```text
   001_schema.sql
   002_nepal_localization.sql
   003_appointment_admin_notes.sql
   004_roles_patients_audit.sql
   005_server_integrity.sql
   006_receptionist_limits.sql
   007_double_booking_constraint.sql
   008_booking_integrity_and_hardening.sql
   ```

3. For the public portfolio deployment, run `supabase/demo_seed.sql`. It contains synthetic identities only.
4. Go to Authentication -> Users and create at least one admin user with email/password
5. Go to Project Settings -> API and copy your Project URL and anon key

### 2. Environment variables

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` with your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Run locally

```bash
npm install
npm run dev
```

### 4. Deploy

```bash
npm run build
```

Deploy through Vercel, Netlify, or another static host. Set the same environment variables on the hosting dashboard. The included `vercel.json` rewrites all routes to `index.html` so React Router deep links work after deployment.

### 5. Verify

```bash
npm run lint
npm run typecheck
npm run test
npm run e2e
npm run build
```

## Project Structure

```
src/
├── components/
│   ├── layout/          # Navbar, Footer, Layout (WhatsApp button)
│   ├── ui/              # Button, Input, Select, Card, Badge, Modal
│   └── common/          # DoctorCard, ServiceCard, StatsCard, EmptyState, StatusBadge
├── features/
│   └── admin/           # Admin dashboard components, constants, and helpers
├── pages/               # Route-level pages
├── context/             # AppContext and LanguageContext
├── data/                # doctors.ts, services.ts, clinic.ts, seed.ts (default data)
├── types/               # TypeScript interfaces
├── lib/                 # Utility functions + Supabase client
├── App.tsx              # Router + providers + loading gate
├── main.tsx             # Entry point
└── index.css            # Tailwind v4 config + theme tokens

supabase/
├── migrations/          # SQL schema files
└── seed.sql             # Sample data for development
```

## Features

### For Patients
- **Homepage** — Clinic overview, services preview, doctor showcases, stats
- **Services** — Browse all medical services
- **Doctors** — View specialist profiles with availability and fees
- **Book Appointment** — Online form with doctor selection, date picker, visual time slots
- **Enquiry System** — Submit non-booking questions with category selection
- **Contact** — Clinic address, phone, email, hours
- **WhatsApp Integration** — Floating WhatsApp chat button

### For Admin
- **Dashboard** — Stats (total appointments, today's bookings, pending enquiries, cancellations, repeat patients)
- **Appointments** — Search, filter, update status, click-to-call & WhatsApp links, symptoms visible in table
- **Enquiries** — Search, reply, resolve, click-to-call & WhatsApp links
- **Patient History** — Search by phone number, view full visit history
- **Doctor Portal View** — Doctor-role users see their own queue and assigned appointments
- **Staff Roles** — Owner can assign owner, receptionist, doctor, and viewer roles
- **Settings** — Clinic info (name, tagline, phone, email, hours, about), doctors, services, blackout dates, reset all data
- **Export CSV** — Download appointments as spreadsheet
- **Backup Export** — Download clinic data as JSON
- **Supabase Auth protected** — admin dashboard requires an authenticated Supabase user

### Production-minded safeguards

- Canonical Nepali phone normalization in both the client and PostgreSQL
- Database enforcement for future dates, blackout dates, doctor/service compatibility, working days, and appointment slots
- Database-level double-booking prevention for every active appointment
- Role-based Row Level Security for owner, receptionist, doctor, and viewer access
- Owner role resolved from the database rather than guessed by the frontend
- Destructive reset hidden from production builds, anonymous execution revoked, and no client-side deletion fallback
- Tests run against an isolated local backend mode so CI never writes to the configured Supabase project

## Portfolio Demo Setup

Use a dedicated Supabase project that contains no real clinic or patient information.

1. Apply migrations `001` through `008` in order.
2. Run `supabase/demo_seed.sql`.
3. Create the demo owner with environment variables that are never committed:

   ```bash
   SUPABASE_URL="https://your-demo-project.supabase.co" \
   SUPABASE_SERVICE_ROLE_KEY="your-service-role-key" \
   DEMO_OWNER_EMAIL="demo-owner@example.com" \
   DEMO_OWNER_PASSWORD="use-a-long-random-password" \
   npm run demo:owner
   ```

The service-role key is required only for this one-time provisioning command. Never expose it through a `VITE_` variable or add it to Vercel.

### Configuration (self-serve)
- Clinic name, tagline, phone, email, address, hours, about text — editable from Settings
- Doctors and services — add, edit, delete from Settings
- Blackout dates — block specific dates from Settings

## Data Storage

Data is stored in a Supabase PostgreSQL database. This means:
- Patients can book from their phone at home → data saves to the cloud
- Admin opens the dashboard on the clinic computer → sees all bookings in real time
- No localStorage — every mutation syncs to the database immediately
- Backup and retention depend on the selected Supabase plan

## Security Notes

The database uses Row Level Security:

- Public visitors can read clinic, doctor, service, blackout-date, and booked-slot availability data.
- Public visitors can create pending appointments and enquiries.
- Public visitors cannot read patient appointment/enquiry details.
- Admin dashboard access uses Supabase Auth.
- Admin roles support owner, receptionist, doctor, and viewer access.
- Doctor-role users are scoped to assigned doctor appointments by database policy.
- Active double booking is blocked at the database level by a unique partial index on doctor, date, and time.
- Appointment dates, blackout dates, doctor/service relationships, working days, and configured time slots are validated by PostgreSQL triggers.
- The public demo is a portfolio environment, not a medical system and not a place for real patient data.

## Test Coverage

```bash
npm run check   # lint, strict TypeScript, smoke tests, and unit tests
npm run e2e     # seven isolated Chromium journeys
npm run build   # production bundle
```

The browser suite covers booking success, formatted Nepali phones, validation errors, same-session slot blocking, enquiry submission, admin authentication, public routes, and the not-found experience.

## Responsible Use

This project is an engineering portfolio and clinic-booking MVP. Before using it with real patients, perform a privacy/compliance review, configure backups and monitoring, establish data-retention rules, and review local healthcare requirements.
- Create admin users and role rows before handing over the site.
