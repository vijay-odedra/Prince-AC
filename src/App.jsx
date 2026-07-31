import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import ScrollToTop from './components/ScrollToTop';

import Home from './components/Home';
import About from './components/About';
import ServicesPage from './components/ServicesPage';
import ContactPage from './components/ContactPage';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import BookServicePage from './components/BookServicePage';

// Admin Infrastructure
import ProtectedRoute from './components/admin/ProtectedRoute';
import AdminLayout from './components/admin/AdminLayout';
import LiveDashboard from './components/admin/LiveDashboard';
import LeadsPipeline from './components/admin/LeadsPipeline';
import TechniciansModule from './components/admin/TechniciansModule';
import ScheduleModule from './components/admin/ScheduleModule';
import BillingModule from './components/admin/BillingModule';
import InventoryModule from './components/admin/InventoryModule';
import StaffModule from './components/admin/StaffModule';
import ReportsModule from './components/admin/ReportsModule';

function MainContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="app-container">
      {!isAdminRoute && <Navbar />}
      <main>
        <Routes>
          {/* PUBLIC CUSTOMER ROUTES */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/book-service" element={<BookServicePage />} />

          {/* ADMIN & ERP SYSTEM ROUTES */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={['admin', 'office_staff', 'technician']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<LiveDashboard />} />
            <Route path="leads" element={<LeadsPipeline />} />
            <Route path="technicians" element={<TechniciansModule />} />
            <Route path="schedule" element={<ScheduleModule />} />
            <Route path="billing" element={<BillingModule />} />
            <Route path="inventory" element={<InventoryModule />} />
            <Route path="staff" element={<StaffModule />} />
            <Route path="reports" element={<ReportsModule />} />
          </Route>

          {/* LEGACY REDIRECT */}
          <Route path="/admin-dashboard" element={<Navigate to="/admin/dashboard" replace />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <MainContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
