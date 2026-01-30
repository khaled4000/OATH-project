import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./pages/home/HomPage";
import RegisterPage from "./pages/register/RegisterPage";
import LoginPage from "./pages/login/LoginPage";
import FamilyDashboard from "./pages/family/FamilyDashboard";
import DonorDashboard from "./pages/donor/DonorDashboard";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLogin from "./pages/admin/AdminLogin";
import CheckerDashboard from "./pages/dashboardChecker/CheckerDashboard";
import AdminRedirect from "./components/AdminRedirect/AdminRedirect";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import AdminProtectedRoute from "./components/AdminProtectedRoute/AdminProtectedRoute";
import EmailVerification from "./pages/emailVerification/EmailVerification";
import ForgotPassword from "./components/ForgotPassword/ForgotPassword";
import { AuthProvider } from "./pages/authContext/AuthContext";
import About from "./pages/about/about";
import UserSettings from "./pages/userSettings/UserSettings";

import "./utils/devTools"; // Load developer tools in development
import "./App.css";

function App() {
  return (
    <AuthProvider>
      <Router
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <div className="App">
          <Routes>
            <Route path="/" element={<AdminRedirect><HomePage /></AdminRedirect>} />
            <Route path="/register" element={<AdminRedirect><RegisterPage /></AdminRedirect>} />
            <Route path="/login" element={<AdminRedirect><LoginPage /></AdminRedirect>} />
            <Route path="/family-dashboard" element={
              <AdminRedirect>
                <ProtectedRoute requiredUserType="family" requireEmailVerification={true}>
                  <FamilyDashboard />
                </ProtectedRoute>
              </AdminRedirect>
            } />
            <Route path="/family-dashboard/settings" element={
              <AdminRedirect>
                <ProtectedRoute requiredUserType="family" requireEmailVerification={true}>
                  <UserSettings />
                </ProtectedRoute>
              </AdminRedirect>
            } />
            <Route path="/donor-dashboard" element={
              <AdminRedirect>
                <ProtectedRoute requiredUserType="donor" requireEmailVerification={true}>
                  <DonorDashboard />
                </ProtectedRoute>
              </AdminRedirect>
            } />
            <Route path="/donor-dashboard/settings" element={
              <AdminRedirect>
                <ProtectedRoute requiredUserType="donor" requireEmailVerification={true}>
                  <UserSettings />
                </ProtectedRoute>
              </AdminRedirect>
            } />

            <Route path="/about" element={<AdminRedirect><About /></AdminRedirect>} />

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={
              <AdminProtectedRoute>
                <AdminDashboard />
              </AdminProtectedRoute>
            } />
            <Route path="/admin-dashboard" element={
              <AdminProtectedRoute>
                <AdminDashboard />
              </AdminProtectedRoute>
            } />

            {/* Checker Routes - Redirect to admin dashboard for now */}
            <Route path="/checker-dashboard" element={
              <AdminProtectedRoute>
                <AdminDashboard />
              </AdminProtectedRoute>
            } />

            {/* Email Verification Route */}
            <Route path="/verify-email" element={<EmailVerification />} />

            {/* Forgot Password Route */}
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
