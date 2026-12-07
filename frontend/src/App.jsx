import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/ToastContainer';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ProfilePanel from './pages/ProfilePage';

import HouseholdLayout from './pages/household/HouseholdLayout';
import HouseholdOverview from './pages/household/HouseholdOverview';
import SchedulePickupPage from './pages/household/SchedulePickupPage';
import HouseholdRequestsPage from './pages/household/HouseholdRequestsPage';

import CollectorDashboard from './pages/collector/CollectorDashboard';
import RecyclerDashboard from './pages/recycler/RecyclerDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <ToastContainer />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            <Route
              path="/dashboard/household"
              element={
                <ProtectedRoute allowedRoles={['household']}>
                  <HouseholdLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<HouseholdOverview />} />
              <Route path="schedule" element={<SchedulePickupPage />} />
              <Route path="requests" element={<HouseholdRequestsPage historyOnly={false} />} />
              <Route path="history" element={<HouseholdRequestsPage historyOnly={true} />} />
              <Route path="profile" element={<ProfilePanel />} />
            </Route>

            <Route
              path="/dashboard/collector"
              element={
                <ProtectedRoute allowedRoles={['collector']}>
                  <CollectorDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/dashboard/recycler"
              element={
                <ProtectedRoute allowedRoles={['recycler']}>
                  <RecyclerDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/dashboard/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
