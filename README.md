# Clinic Booking Platform

[![Tests](https://github.com/kunalshahdev/clinic-booking-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/kunalshahdev/clinic-booking-platform/actions/workflows/ci.yml)
[![Live site](https://img.shields.io/badge/Live%20site-Vercel-black?logo=vercel)](https://clinic-booking-platform.vercel.app)
[![License: All Rights Reserved](https://img.shields.io/badge/License-All%20Rights%20Reserved-red.svg)](LICENSE)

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

## Source availability

The source code is public so recruiters and other developers can review my work. It is not an open-source project. Permission is not granted to copy, modify, redistribute, resell, or use this project commercially.

See [LICENSE](LICENSE) for the full terms. Contact me directly if you want permission to use any part of the project.

The database design includes Row Level Security. Public visitors can see clinic information and available slots, but they cannot read private appointment or patient records.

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

Copyright (c) 2026 Kunal Shah. All rights reserved.

This is source-visible portfolio software, not open-source software. Copying, modification, redistribution, resale, and commercial use are prohibited without prior written permission. See [LICENSE](LICENSE).
