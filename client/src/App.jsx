import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeLanguageProvider } from './components/common/ThemeLanguageContext';
import { Toaster } from 'react-hot-toast';

// Layout components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import AIChatbot from './components/common/AIChatbot';
import GlobalSocketListener from './components/common/GlobalSocketListener';

// Route guards
import PrivateRoute from './routes/PrivateRoute';
import LabRoute from './routes/LabRoute';
import AdminRoute from './routes/AdminRoute';
import DoctorRoute from './routes/DoctorRoute';

// Public pages
import Landing from './pages/public/Landing';
import Tests from './pages/public/Tests';
import TestDetail from './pages/public/TestDetail';
import Labs from './pages/public/Labs';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import DoctorRegister from './pages/doctor/DoctorRegister';

// Booking steps
import Step1SelectLab from './pages/booking/Step1SelectLab';
import Step2Address from './pages/booking/Step2Address';
import Step3Checkout from './pages/booking/Step3Checkout';
import ConfirmBooking from './pages/booking/ConfirmBooking';

// Patient portals
import Dashboard from './pages/patient/Dashboard';
import Results from './pages/patient/Results';
import Profile from './pages/patient/Profile';
import TrackAgent from './pages/patient/TrackAgent';
import AiSymptomChecker from './pages/patient/AiSymptomChecker';
import HealthTrends from './pages/patient/HealthTrends';

// Lab portals
import LabDashboard from './pages/lab/LabDashboard';
import LabBookings from './pages/lab/LabBookings';
import LabBookingDetail from './pages/lab/LabBookingDetail';
import LabResults from './pages/lab/LabResults';
import LabSlots from './pages/lab/LabSlots';
import LabTests from './pages/lab/LabTests';
import LabProfileEditor from './pages/lab/LabProfileEditor';
import LabPayouts from './pages/lab/LabPayouts';
import LabDispatch from './pages/lab/LabDispatch';
import LabReviews from './pages/lab/LabReviews';

// Admin portals
import AdminDashboard from './pages/admin/AdminDashboard';

// Doctor portals
import DoctorDashboard from './pages/doctor/DoctorDashboard';

function App() {
  return (
    <ThemeLanguageProvider>
      <Router>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Toaster position="top-center" toastOptions={{
            style: { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', backdropFilter: 'blur(10px)' },
            success: { iconTheme: { primary: 'var(--success)', secondary: 'white' } },
            error: { iconTheme: { primary: 'var(--danger)', secondary: 'white' } }
          }} />
          <GlobalSocketListener />
          <Navbar />
          
          <main style={{ flex: '1 0 auto' }}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/tests" element={<Tests />} />
              <Route path="/tests/:slug" element={<TestDetail />} />
              <Route path="/labs" element={<Labs />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/register/doctor" element={<DoctorRegister />} />
              <Route path="/about" element={<Landing />} />
              <Route path="/how-it-works" element={<Landing />} />
              <Route path="/ai-symptoms" element={<AiSymptomChecker />} />

              {/* Protected Patient Routes */}
              <Route element={<PrivateRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/book/:testId" element={<Step1SelectLab />} />
                <Route path="/book/collect" element={<Step2Address />} />
                <Route path="/book/pay" element={<Step3Checkout />} />
                <Route path="/book/confirm" element={<ConfirmBooking />} />
                <Route path="/results/:id" element={<Results />} />
                <Route path="/track/:bookingId" element={<TrackAgent />} />
                <Route path="/health-trends" element={<HealthTrends />} />
              </Route>

              {/* Protected Lab Partner Routes */}
              <Route element={<LabRoute />}>
                <Route path="/lab/dashboard" element={<LabDashboard />} />
                <Route path="/lab/bookings" element={<LabBookings />} />
                <Route path="/lab/bookings/:id" element={<LabBookingDetail />} />
                <Route path="/lab/results" element={<LabResults />} />
                <Route path="/lab/slots" element={<LabSlots />} />
                <Route path="/lab/tests" element={<LabTests />} />
                <Route path="/lab/profile" element={<LabProfileEditor />} />
                <Route path="/lab/payouts" element={<LabPayouts />} />
                <Route path="/lab/dispatch" element={<LabDispatch />} />
                <Route path="/lab/reviews" element={<LabReviews />} />
              </Route>

              {/* Protected Doctor Routes */}
              <Route element={<DoctorRoute />}>
                <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
              </Route>

              {/* Protected Admin Routes */}
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>

              {/* Fallback 404 Route */}
              <Route path="*" element={<Landing />} />
            </Routes>
          </main>

          <AIChatbot />
          <Footer />
        </div>
      </Router>
    </ThemeLanguageProvider>
  );
}

export default App;
