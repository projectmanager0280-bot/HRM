import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ToastProvider } from './components/ui/Toast';
import { MainLayout } from './layouts/MainLayout';
import { ProtectedRoute } from './modules/auth/ProtectedRoute';
import { LoginPage } from './modules/auth/LoginPage';
import { ForgotPasswordPage } from './modules/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './modules/auth/ResetPasswordPage';
import { DashboardPage } from './modules/dashboard/DashboardPage';
import { EmployeesPage } from './modules/employees/EmployeesPage';
import { EmployeeProfilePage } from './modules/employees/EmployeeProfilePage';
import { OrganizationPage } from './modules/organization/OrganizationPage';
import { AttendancePage } from './modules/attendance/AttendancePage';
import { LeavePage } from './modules/leave/LeavePage';
import { PayrollPage } from './modules/payroll/PayrollPage';
import { RecruitmentPage } from './modules/recruitment/RecruitmentPage';
import { OnboardingPage } from './modules/onboarding/OnboardingPage';
import { DocumentsPage } from './modules/documents/DocumentsPage';
import { PerformancePage } from './modules/performance/PerformancePage';
import { TasksPage } from './modules/tasks/TasksPage';
import { AnnouncementsPage } from './modules/announcements/AnnouncementsPage';
import { CalendarPage } from './modules/calendar/CalendarPage';
import { AssetsPage } from './modules/assets/AssetsPage';
import { TrainingPage } from './modules/training/TrainingPage';
import { ReportsPage } from './modules/reports/ReportsPage';
import { SettingsPage } from './modules/settings/SettingsPage';
import { NotificationsPage } from './modules/notifications/NotificationsPage';

// Public Website Pages
import { Home as PublicHome } from './website/pages/Home';
import { About as PublicAbout } from './website/pages/About';
import { Services as PublicServices } from './website/pages/Services';
import { ServiceDetail as PublicServiceDetail } from './website/pages/ServiceDetail';
import { Industries as PublicIndustries } from './website/pages/Industries';
import { Expertise as PublicExpertise } from './website/pages/Expertise';
import { Insights as PublicInsights } from './website/pages/Insights';
import { ArticleDetail as PublicArticleDetail } from './website/pages/ArticleDetail';
import { Careers as PublicCareers } from './website/pages/Careers';
import { Contact as PublicContact } from './website/pages/Contact';
import { PrivacyPolicy as PublicPrivacyPolicy } from './website/pages/PrivacyPolicy';
import { Terms as PublicTerms } from './website/pages/Terms';
import { NotFound as PublicNotFound } from './website/pages/NotFound';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Public Website Routes */}
            <Route path="/" element={<PublicHome />} />
            <Route path="/about" element={<PublicAbout />} />
            <Route path="/services" element={<PublicServices />} />
            <Route path="/services/:slug" element={<PublicServiceDetail />} />
            <Route path="/industries" element={<PublicIndustries />} />
            <Route path="/expertise" element={<PublicExpertise />} />
            <Route path="/insights" element={<PublicInsights />} />
            <Route path="/insights/:slug" element={<PublicArticleDetail />} />
            <Route path="/careers" element={<PublicCareers />} />
            <Route path="/contact" element={<PublicContact />} />
            <Route path="/privacy-policy" element={<PublicPrivacyPolicy />} />
            <Route path="/terms" element={<PublicTerms />} />

            {/* HRM Authentication Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Protected HRM Application Routes */}
            <Route
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route
                path="/employees"
                element={
                  <ProtectedRoute permissions={['employees:read_all', 'employees:read_team']}>
                    <EmployeesPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/employees/:id" element={<EmployeeProfilePage />} />
              <Route path="/organization" element={<OrganizationPage />} />
              <Route path="/attendance" element={<AttendancePage />} />
              <Route path="/leave" element={<LeavePage />} />
              <Route path="/payroll" element={<PayrollPage />} />
              <Route
                path="/recruitment"
                element={
                  <ProtectedRoute permissions={['recruitment:read', 'recruitment:manage']}>
                    <RecruitmentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute permissions={['onboarding:read', 'onboarding:manage']}>
                    <OnboardingPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/performance" element={<PerformancePage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/announcements" element={<AnnouncementsPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/assets" element={<AssetsPage />} />
              <Route path="/training" element={<TrainingPage />} />
              <Route
                path="/reports"
                element={
                  <ProtectedRoute permissions={['reports:team', 'reports:hr', 'reports:all']}>
                    <ReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute permissions={['settings:read', 'settings:manage', 'users:read', 'roles:manage', 'audit:read']}>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/notifications" element={<NotificationsPage />} />
            </Route>

            <Route path="*" element={<PublicNotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
