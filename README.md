# GoYatri — Multi-Modal Travel Booking Platform

**GoYatri** is a full-stack travel booking web application built with **React 19**, **Vite**, **Zustand**, **Tailwind CSS**, and **Firebase (Auth & Firestore)**. It supports bus trip management and interactive seat selection backed by Firestore transactions, role-based traveler/operator/admin portals, and demo flight/train search flows.

- **Live Demo:** [goyatri.vercel.app](https://goyatri.vercel.app)

---

## Quick Start

```bash
git clone https://github.com/svrkishore-glitch/Go-Yatri.git
cd Go-Yatri
npm install
cp .env.example .env   # Fill Firebase keys, or set VITE_USE_FIREBASE_EMULATOR=true
npm run dev
```

For local Firebase Emulator usage without a cloud project:

1. Set `VITE_USE_FIREBASE_EMULATOR=true` in `.env`.
2. Start Firebase Auth (`9099`) and Firestore (`8080`) emulators (`firebase emulators:start --only auth,firestore`).
3. Run `npm run dev`.

---

## Features & User Roles

### Traveler
- Search buses, trains, and flights across Indian routes.
- Interactive bus seat selection with segment-aware availability (`tripSeats` / `seats`) and Firestore `runTransaction` conflict checks.
- Booking history, cancellation flow, and client-side PDF/printable ticket view.

### Operator
- Manage bus fleet, routes, and scheduled trips (including CSV trip upload).
- View bookings and live seat occupancy for operator-owned trips (`ownsOperatorResource` in `firestore.rules`).

### Admin
- Platform overview across users, operators, bookings, offers, and audit logs.
- Manage promo offers, popular destinations, and platform settings.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 4 |
| State & Forms | Zustand, React Hook Form, Zod |
| Charts & Motion | Recharts, Framer Motion, Lucide React |
| Backend / Auth | Firebase Authentication, Cloud Firestore, Firestore Security Rules |
| Optional Integrations | AviationStack / RapidAPI IRCTC (search), EmailJS, Cloudinary |

---

## Architecture & Security

- **Firestore Security Rules (`firestore.rules`):** Enforces role-based authorization (`admin`, `operator`, traveler ownership via `request.auth.uid`), restricts `bookings` creation to authenticated owners, and restricts seat updates to allowed status/lock fields.
- **Transactional Seat Booking (`src/services/bookingService.js`, `src/services/seatValidation.js`):** Reads all target seat documents inside `runTransaction`, validates that seats are neither already booked nor locked by another user (with segment-overlap detection for `tripSeats`), and writes the booking and seat updates atomically.
- **Environment-Based Config:** Firebase, EmailJS, Cloudinary, and external travel API keys are read from `import.meta.env.VITE_*` (`.env` is gitignored).

---

## Simulated & Prototype Boundaries

- **Payment Checkout:** Checkout records `paymentStatus: "paid"` in Firestore as a simulated flow; no real payment gateway (Razorpay/Stripe) is integrated.
- **Flight & Train Search:** Uses `VITE_AVIATIONSTACK_KEY` and `VITE_RAPIDAPI_KEY` when provided, and falls back to **simulated schedules, seat counts, and estimated fares** when keys are absent. Flight/train bookings are demo records rather than live airline/IRCTC GDS reservations.
- **Email & Image Uploads:** Optional EmailJS confirmations and Cloudinary profile uploads are skipped/disabled unless configured in `.env`.

---

## Testing

Run unit tests for seat availability and conflict validation (`src/services/seatValidation.test.mjs`) and verify the production build:

```bash
npm test
npm run build
```

---

## Project Structure

```text
Go-Yatri/
├── firestore.rules              Role-based Firestore security rules
├── firestore.indexes.json       Composite Firestore indexes
├── .env.example                 Environment variable template
├── src/
│   ├── admin/                   Admin dashboard pages and services
│   ├── operator/                Operator fleet, trips, and bookings views
│   ├── components/              Shared UI, auth, bus seat map, and booking components
│   ├── firebase/                Firebase & emulator initialization
│   ├── pages/                   Traveler search, seat selection, checkout, and bookings
│   ├── services/                Firestore booking transactions, seat validation, APIs
│   └── store/                   Zustand auth & booking state
└── .github/workflows/ci.yml     Automated test & build workflow
```
