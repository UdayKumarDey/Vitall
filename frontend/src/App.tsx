import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout, PublicLayout } from './components/layout/Layout';
import { useAuthStore } from './store';

// Page imports
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/customer/DashboardPage';
import SymptomCheckerPage from './pages/customer/SymptomCheckerPage';
import AssessmentResultPage from './pages/customer/AssessmentResultPage';
import DoctorsPage from './pages/customer/DoctorsPage';
import AppointmentsPage from './pages/customer/AppointmentsPage';
import ChatPage from './pages/customer/ChatPage';
import RecordsPage from './pages/customer/RecordsPage';
import SettingsPage from './pages/customer/SettingsPage';
import HospitalDashboardPage from './pages/hospital/HospitalDashboardPage';
import HospitalAppointmentsPage from './pages/hospital/HospitalAppointmentsPage';
import HospitalDoctorsPage from './pages/hospital/HospitalDoctorsPage';
import StaffDashboardPage from './pages/staff/StaffDashboardPage';
import StaffHospitalsPage from './pages/staff/StaffHospitalsPage';
import StaffAnalyticsPage from './pages/staff/StaffAnalyticsPage';
import NotFoundPage from './pages/NotFoundPage';

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: string[] }) {
  const { user, isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-light dark:bg-surface-dark">
        <div className="w-12 h-12 border-4 border-vital-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicLayout><LandingPage /></PublicLayout>} />
      <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />
      <Route path="/register" element={<PublicLayout><RegisterPage /></PublicLayout>} />

      <Route element={<MainLayout />}>
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <Routes>
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="symptom-checker" element={<SymptomCheckerPage />} />
                <Route path="assessment/:id" element={<AssessmentResultPage />} />
                <Route path="doctors" element={<DoctorsPage />} />
                <Route path="appointments" element={<AppointmentsPage />} />
                <Route path="chat" element={<ChatPage />} />
                <Route path="chat/:id" element={<ChatPage />} />
                <Route path="records" element={<RecordsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Routes>
            </ProtectedRoute>
          }
        />

        <Route
          path="/hospital/*"
          element={
            <ProtectedRoute allowedRoles={['hospital_staff']}>
              <Routes>
                <Route path="hospital" element={<HospitalDashboardPage />} />
                <Route path="appointments" element={<HospitalAppointmentsPage />} />
                <Route path="doctors" element={<HospitalDoctorsPage />} />
              </Routes>
            </ProtectedRoute>
          }
        />

        <Route
          path="/staff/*"
          element={
            <ProtectedRoute allowedRoles={['vitalbytes_staff']}>
              <Routes>
                <Route path="staff" element={<StaffDashboardPage />} />
                <Route path="hospitals" element={<StaffHospitalsPage />} />
                <Route path="analytics" element={<StaffAnalyticsPage />} />
              </Routes>
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;