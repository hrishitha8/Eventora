import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './routes/ProtectedRoute';
import AdminRoute from './routes/AdminRoute';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import UserLayout from './layouts/UserLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages (8)
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import ExploreEventsPage from './pages/public/ExploreEventsPage';
import EventDetailsPage from './pages/public/EventDetailsPage';
import ContactPage from './pages/public/ContactPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import ForgotPasswordPage from './pages/public/ForgotPasswordPage';

// User Pages (6)
import UserDashboardPage from './pages/user/UserDashboardPage';
import ProfilePage from './pages/user/ProfilePage';
import MyRegistrationsPage from './pages/user/MyRegistrationsPage';
import MyVolunteerApplicationsPage from './pages/user/MyVolunteerApplicationsPage';
import MyParticipatedEventsPage from './pages/user/MyParticipatedEventsPage';
import NotificationsPage from './pages/user/NotificationsPage';

// Admin Pages (10)
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ManageEventsPage from './pages/admin/ManageEventsPage';
import CreateEventPage from './pages/admin/CreateEventPage';
import EditEventPage from './pages/admin/EditEventPage';
import ManageUsersPage from './pages/admin/ManageUsersPage';
import ManageRegistrationsPage from './pages/admin/ManageRegistrationsPage';
import ManageVolunteersPage from './pages/admin/ManageVolunteersPage';
import DocumentManagementPage from './pages/admin/DocumentManagementPage';
import ReportsAnalyticsPage from './pages/admin/ReportsAnalyticsPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';

const App = () => (
  <BrowserRouter>
    <ToastProvider>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/events" element={<ExploreEventsPage />} />
            <Route path="/events/:id" element={<EventDetailsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          {/* Authenticated User / Volunteer Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <UserLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<UserDashboardPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="registrations" element={<MyRegistrationsPage />} />
            <Route path="volunteers" element={<MyVolunteerApplicationsPage />} />
            <Route path="participated" element={<MyParticipatedEventsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
          </Route>

          {/* Admin Console Routes */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="events" element={<ManageEventsPage />} />
            <Route path="events/create" element={<CreateEventPage />} />
            <Route path="events/:id/edit" element={<EditEventPage />} />
            <Route path="users" element={<ManageUsersPage />} />
            <Route path="registrations" element={<ManageRegistrationsPage />} />
            <Route path="volunteers" element={<ManageVolunteersPage />} />
            <Route path="documents" element={<DocumentManagementPage />} />
            <Route path="reports" element={<ReportsAnalyticsPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  </BrowserRouter>
);

export default App;
