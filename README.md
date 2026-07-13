# Clinic Booking Website

This is a clinic appointment booking website I made while learning React, TypeScript and Supabase.

Patients can check the doctors and services, choose an available time and book an appointment. I also made an admin dashboard for clinic staff to manage bookings and enquiries.

**Live demo:** [clinic-booking-platform.vercel.app](https://clinic-booking-platform.vercel.app)

> This is a learning project. The clinic, doctors and patient details shown in the demo are not real.

## Try the sample dashboard

Open the [Admin page](https://clinic-booking-platform.vercel.app/admin) and click **View Sample Dashboard**. It loads eight fictional Nepali patients, upcoming appointments, patient history and sample enquiries without asking for a login.

The sample dashboard is read-only. Phone, email and WhatsApp actions are disabled because all contact details are placeholders.

## Screenshots

### Home page

![Home page of the clinic website](public/screenshots/home-desktop.png)

### Booking page

![Appointment booking page](public/screenshots/booking-desktop.png)

### Admin dashboard

![Clinic admin dashboard](public/screenshots/admin-dashboard.png)

## Features

- View clinic services and doctors
- Book an appointment using available dates and time slots
- Send an enquiry to the clinic
- Responsive design for desktop and mobile
- Admin login and dashboard
- Read-only sample dashboard with fictional Nepali data
- Search and manage appointments
- View patients and their appointment history
- Manage doctors, services and closed dates
- Different roles for owner, receptionist, doctor and viewer
- Export appointment data

## Tech I used

- React
- TypeScript
- Tailwind CSS
- Supabase
- PostgreSQL
- Vite
- Playwright
- Vercel

## What I learned

This project helped me understand how a frontend connects with a database and authentication system. I also learned that form validation is not enough on its own, so I added database checks to stop two people from booking the same doctor and time slot.

I worked on protecting patient data with Supabase Row Level Security, handling different admin roles, writing browser tests and making the booking process work on mobile screens.

## Project note

This is a single-clinic portfolio project, not a finished hospital system. It does not have online payments, SMS reminders or a medical privacy review. Please do not enter real patient information in the demo.

## Usage and copyright

Copyright (c) 2026 Kunal Shah. All rights reserved.

The code is public so people can review my work, but it is not open-source software. Copying, modifying, redistributing, reselling or using this project commercially is not allowed without my written permission. See [LICENSE](LICENSE) for the full terms.
