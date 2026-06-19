# Lab Test Booking Platform

A premium, full-stack Lab Test Booking platform featuring distinct portals for Patients, Lab Partners, and Platform Admins. Built with React (Vite) + Vanilla CSS on the frontend, and Node.js + Express + MongoDB + Socket.io on the backend.

## Key Features

- **Patient Portal**: Browse & compare test packages/prices from various labs, book lab tests, select walk-in slots or home collection address, pay securely with PayHere checkout, track the collection agent live via Google Maps + WebSockets, and download digital PDF results.
- **Lab Partner Portal**: Manage available slots, test catalog prices, home collection zones, collection agents, today's schedule, and upload patient results (PDF).
- **Admin Panel**: Track platform KPIs, approve/suspend lab partners, onboard new labs, handle booking disputes, pay out commissions to labs, and configure platform settings.
- **Custom Vanilla CSS Design System**: Features a high-fidelity glassmorphic aesthetic, responsive dark/light modes, curated HSL color themes, smooth transitions, and intuitive layouts.

## Directory Structure

```
Lab Test Booking/
├── client/             # Frontend React (Vite) application
├── server/             # Backend Node.js / Express server
├── docker-compose.yml  # Docker environment config
├── .gitignore          # Version control file exclusions
└── README.md           # Documentation
```

## Setup & Running Locally

### Option A: Running Manually

#### 1. Backend Setup
1. Open a terminal and navigate to `server/`:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file from sample config:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/lab_test_booking
   JWT_SECRET=super_secret_lab_jwt_token_2026_dev
   ```
4. Seed the database:
   ```bash
   npm run seed
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

#### 2. Frontend Setup
1. Open a separate terminal and navigate to `client/`:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the local site at `http://localhost:5173`.

### Option B: Running with Docker Compose

1. In the root directory, run:
   ```bash
   docker-compose up --build
   ```
2. The client will be available at `http://localhost:5173` and the server at `http://localhost:5000`.

## Developer Testing Credentials
- **Admin**: `admin@labflow.lk` / `admin123`
- **Lab Partner**: `contact@lankahospitals.lk` / `lanka123`
- **Patient**: Phone OTP login (mock panel provided on UI, or view terminal/server logs for generated OTP).
