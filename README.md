# LabFlow - Complete Lab Test Booking & Diagnostics Platform

LabFlow is a premium, full-stack healthcare platform connecting patients with diagnostic laboratories. It provides a seamless digital experience for booking clinical tests, managing home sample collections, and delivering digital PDF results.

The platform is split into three powerful portals: **Patient Portal**, **Lab Partner Portal**, and **Admin Dashboard**.

## 📸 Project Preview

### Landing Page (Theme Toggled)
![LabFlow Light Mode](screenshots/home_light.png)
![LabFlow Dark Mode](screenshots/home_dark.png)

## 🚀 Tech Stack

- **Frontend:** React.js, Vite, React Router DOM, Vanilla CSS (Glassmorphism UI), Lucide React Icons
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Real-time:** Socket.IO (Live Tracking & Chat)
- **Authentication:** JWT (JSON Web Tokens), Role-Based Access Control (RBAC)
- **Deployment:** Docker & Docker Compose

---

## 🎯 Key Modules & Features

### 1. Patient Portal

![Patient Dashboard](screenshots/patient_dashboard.png)

- **Advanced Search & Filter:** Browse test catalogs, compare prices, and filter by distance or lab rating.

  ![Tests Catalog](screenshots/tests_catalog.png)

- **Dual Booking Modes:** Choose between visiting the lab in person (Walk-in) or requesting Home Sample Collection.
- **Interactive Checkout Wizard:** A premium step-by-step booking stepper guiding the user through the process.
- **Visual Credit Card Payment Interface:** A stunning, interactive virtual credit card UI for PayHere online payments.
- **Live Agent Tracking:** Real-time map interface to track the assigned phlebotomist using WebSockets.
- **Digital Reports:** Instant PDF report downloads from the secure dashboard once released by the lab.
- **Feedback System:** Rate and review completed tests/labs.

### 2. Lab Partner Dashboard

![Lab Partner Dashboard](screenshots/lab_dashboard.png)

- **Booking Management:** View, accept, and manage incoming test appointments.
- **Logistics & Dispatch:** Assign home collection agents to bookings and manage service zones.
- **Results Portal:** Securely upload and attach PDF medical reports to patient bookings.
- **Financial Payouts:** Track revenue and request balance payouts from the platform admin.
- **Review Management:** Reply to or delete patient feedback directly from the dashboard.
- **Profile & Catalog:** Manage offered tests, pricing, and lab operational hours.

### 3. Admin Control Panel

![Admin Dashboard](screenshots/admin_dashboard.png)

- **Global KPI Dashboard:** Real-time metrics on platform revenue, active labs, and patient growth.
- **Lab Verification:** Approve or suspend new laboratory partner registrations.
- **Financial Hub:** Process withdrawal requests and transfer funds to lab partners.
- **Dispute Resolution:** Handle and monitor canceled bookings and refunds.
- **Global Settings:** Configure platform-wide variables and commission rates.

### 4. Doctor Portal (New)
- **Doctor Registration & Login:** Dedicated authentication flow with SLMC number validation.
- **Referred Bookings Dashboard:** Doctors can view all lab test bookings referred by them in a centralized dashboard.
- **Digital Report Access:** Doctors can securely view patient PDF test results immediately after lab upload.
- **Online Consultation Hub:** Built-in messaging system allowing real-time chat between the doctor and patient regarding the lab results.

### 5. Advanced Features & Premium UX (New)

![AI Symptom Checker](screenshots/ai_symptom_checker.png)

- **AI Medical Report Analyzer:** Integrated with Google Gemini API to analyze complex lab reports and provide simplified, patient-friendly summaries.
- **MFA Security:** Simulated OTP and verification checks when accessing sensitive pathology reports.
- **Premium Glassmorphism UI:** The entire application features a stunning, state-of-the-art glassmorphic design with subtle micro-animations, vibrant gradients, and a sleek dark-mode aesthetic.
- **Role-Based Dynamic Routing:** Secure middleware that automatically redirects Users, Doctors, Admins, and Labs to their respective customized dashboards upon login.

---

## 🛠️ Setup & Installation

### Option 1: Docker (Recommended)
Ensure Docker and Docker Compose are installed on your machine.
1. Clone the repository.
2. Run the following command in the root directory:
   ```bash
   docker-compose up --build
   ```
3. The frontend will be available at `http://localhost:5173` and the API at `http://localhost:5000`.

### Option 2: Manual Setup

#### 1. Backend (Server) Setup
```bash
cd server
npm install
```
Create a `.env` file in the `server` directory:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/lab_test_booking
JWT_SECRET=super_secret_lab_jwt_token_2026_dev
PAYHERE_MERCHANT_ID=123456
PAYHERE_SECRET=secret
```
Seed the database with sample data:
```bash
npm run seed
```
Start the server:
```bash
npm run dev
```

#### 2. Frontend (Client) Setup
Open a new terminal.
```bash
cd client
npm install
```
Start the frontend:
```bash
npm run dev
```

---

## 🔐 Demo Credentials

Use the following accounts to test the different portals after running the seeder:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@labflow.lk` | `admin123` |
| **Lab Partner** | `contact@lankahospitals.lk` | `lanka123` |
| **Lab Partner** | `info@asiri.lk` | `asiri123` |
| **Doctor** | (Register a new account) | - |

*Note: Patient login utilizes OTP verification. During development, the OTP is printed directly in the backend terminal console for easy login.*

---

## 📡 WebSockets Architecture
LabFlow uses a real-time event-driven architecture to keep patients updated:
- `bookingStatusUpdate`: Notifies the patient instantly when their report is ready to download.
- `locationUpdate`: Emits live GPS coordinates from the delivery agent to the patient's tracking map.
- `chatMessage`: Powers the built-in real-time support chatbot system.
