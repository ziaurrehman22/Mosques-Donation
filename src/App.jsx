import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/auth/ProtectedRoute';

import { ToastProvider } from './context/ToastContext';
import { ConfirmProvider } from './context/ConfirmContext';
import { AuthProvider } from './context/AuthContext';
import { MosqueProvider } from './context/MosqueContext';
import { DonationProvider } from './context/DonationContext';
import { useAuth } from './hooks/useAuth';
import { ROLES } from './utils/constants';

import Home from './pages/public/Home';
import ExploreMosques from './pages/public/ExploreMosques';
import MosqueDetails from './pages/public/MosqueDetails';
import ExploreRequirements from './pages/public/ExploreRequirements';
import RequirementDetails from './pages/public/RequirementDetails';
import Donate from './pages/public/Donate';
import HowItWorks from './pages/public/HowItWorks';
import About from './pages/public/About';
import Contact from './pages/public/Contact';
import NotFound from './pages/NotFound';

import Login from './pages/auth/Login';
import RegisterMosque from './pages/auth/RegisterMosque';
import ForgotPassword from './pages/auth/ForgotPassword';

import NotificationsPage from './pages/NotificationsPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';

import { COMMITTEE_NAV } from './pages/committee/committeeNav';
import CommitteeDashboard from './pages/committee/CommitteeDashboard';
import MyMosque from './pages/committee/MyMosque';
import CommitteeManageRequirements from './pages/committee/ManageRequirements';
import AddRequirement from './pages/committee/AddRequirement';
import CommitteeDonations from './pages/committee/CommitteeDonations';
import CommitteeFinances from './pages/committee/CommitteeFinances';

import { DONOR_NAV } from './pages/donor/donorNav';
import DonorDashboard from './pages/donor/DonorDashboard';
import MyDonations from './pages/donor/MyDonations';
import AllDonors from './pages/donor/AllDonors';
import SavedMosques from './pages/donor/SavedMosques';

import AdminLogin from './pages/AdminLogin';
import { ADMIN_NAV } from './pages/admin/adminNav';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageMosques from './pages/admin/ManageMosques';
import VerificationRequests from './pages/admin/VerificationRequests';
import ManageDonations from './pages/admin/ManageDonations';
import ManageManagedFunds from './pages/admin/ManageManagedFunds';
import AdminManageRequirements from './pages/admin/ManageRequirements';
import ManageDonors from './pages/admin/ManageDonors';
import ManageWithdrawals from './pages/admin/ManageWithdrawals';
import ManageExpenses from './pages/admin/ManageExpenses';
import AuditLogs from './pages/admin/AuditLogs';
import AdminReports from './pages/admin/AdminReports';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function PublicLayout({ children }) {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="app-main">{children}</main>
      <Footer />
    </div>
  );
}

// Hidden URL-only Admin gate: shows passkey prompt until unlocked
function AdminGate({ children }) {
  const { isAdminUnlocked } = useAuth();
  return isAdminUnlocked ? children : <AdminLogin />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <ConfirmProvider>
          <AuthProvider>
          <MosqueProvider>
            <DonationProvider>
              <ScrollToTop />
              <Routes>
                <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
                <Route path="/mosques" element={<PublicLayout><ExploreMosques /></PublicLayout>} />
                <Route path="/mosques/:id" element={<PublicLayout><MosqueDetails /></PublicLayout>} />
                <Route path="/requirements" element={<PublicLayout><ExploreRequirements /></PublicLayout>} />
                <Route path="/requirements/:id" element={<PublicLayout><RequirementDetails /></PublicLayout>} />
                <Route path="/donate" element={<ProtectedRoute><PublicLayout><Donate /></PublicLayout></ProtectedRoute>} />
                <Route path="/how-it-works" element={<PublicLayout><HowItWorks /></PublicLayout>} />
                <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
                <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />

                <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
                <Route path="/register-mosque" element={<ProtectedRoute><PublicLayout><RegisterMosque /></PublicLayout></ProtectedRoute>} />
                <Route path="/forgot-password" element={<PublicLayout><ForgotPassword /></PublicLayout>} />

                <Route path="/committee" element={<ProtectedRoute allowedRoles={[ROLES.COMMITTEE]}><CommitteeDashboard /></ProtectedRoute>} />
                <Route path="/committee/my-mosque" element={<ProtectedRoute allowedRoles={[ROLES.COMMITTEE]}><MyMosque /></ProtectedRoute>} />
                <Route path="/committee/requirements" element={<ProtectedRoute allowedRoles={[ROLES.COMMITTEE]}><CommitteeManageRequirements /></ProtectedRoute>} />
                <Route path="/committee/add-requirement" element={<ProtectedRoute allowedRoles={[ROLES.COMMITTEE]}><AddRequirement /></ProtectedRoute>} />
                <Route path="/committee/donations" element={<ProtectedRoute allowedRoles={[ROLES.COMMITTEE]}><CommitteeDonations mode="donations" /></ProtectedRoute>} />
                <Route path="/committee/withdrawals" element={<ProtectedRoute allowedRoles={[ROLES.COMMITTEE]}><CommitteeFinances mode="withdrawals" /></ProtectedRoute>} />
                <Route path="/committee/expenses" element={<ProtectedRoute allowedRoles={[ROLES.COMMITTEE]}><CommitteeFinances mode="expenses" /></ProtectedRoute>} />
                <Route path="/committee/donors" element={<ProtectedRoute allowedRoles={[ROLES.COMMITTEE]}><CommitteeDonations mode="donors" /></ProtectedRoute>} />
                <Route path="/committee/notifications" element={<ProtectedRoute allowedRoles={[ROLES.COMMITTEE]}><NotificationsPage roleLabel="Mosque Committee" navItems={COMMITTEE_NAV} roleKey="committee" /></ProtectedRoute>} />
                <Route path="/committee/settings" element={<ProtectedRoute allowedRoles={[ROLES.COMMITTEE]}><ProfileSettingsPage roleLabel="Mosque Committee" navItems={COMMITTEE_NAV} /></ProtectedRoute>} />

                <Route path="/donor" element={<ProtectedRoute allowedRoles={[ROLES.DONOR]}><DonorDashboard /></ProtectedRoute>} />
                <Route path="/donor/my-donations" element={<ProtectedRoute allowedRoles={[ROLES.DONOR]}><MyDonations /></ProtectedRoute>} />
                <Route path="/donor/all-donors" element={<ProtectedRoute allowedRoles={[ROLES.DONOR]}><AllDonors /></ProtectedRoute>} />
                <Route path="/donor/saved-mosques" element={<ProtectedRoute allowedRoles={[ROLES.DONOR]}><SavedMosques mode="mosques" /></ProtectedRoute>} />
                <Route path="/donor/saved-requirements" element={<ProtectedRoute allowedRoles={[ROLES.DONOR]}><SavedMosques mode="requirements" /></ProtectedRoute>} />
                <Route path="/donor/notifications" element={<ProtectedRoute allowedRoles={[ROLES.DONOR]}><NotificationsPage roleLabel="Donor" navItems={DONOR_NAV} roleKey="donor" /></ProtectedRoute>} />
                <Route path="/donor/settings" element={<ProtectedRoute allowedRoles={[ROLES.DONOR]}><ProfileSettingsPage roleLabel="Donor Account" navItems={DONOR_NAV} pageTitle="Profile & Settings" /></ProtectedRoute>} />

                <Route path="/admin" element={<AdminGate><AdminDashboard /></AdminGate>} />
                <Route path="/admin/mosques" element={<AdminGate><ManageMosques /></AdminGate>} />
                <Route path="/admin/verifications" element={<AdminGate><VerificationRequests /></AdminGate>} />
                <Route path="/admin/donations" element={<AdminGate><ManageDonations /></AdminGate>} />
                <Route path="/admin/managed-funds" element={<AdminGate><ManageManagedFunds /></AdminGate>} />
                <Route path="/admin/requirements" element={<AdminGate><AdminManageRequirements /></AdminGate>} />
                <Route path="/admin/donors" element={<AdminGate><ManageDonors /></AdminGate>} />
                <Route path="/admin/withdrawals" element={<AdminGate><ManageWithdrawals /></AdminGate>} />
                <Route path="/admin/expenses" element={<AdminGate><ManageExpenses /></AdminGate>} />
                <Route path="/admin/audit-logs" element={<AdminGate><AuditLogs /></AdminGate>} />
                <Route path="/admin/reports" element={<AdminGate><AdminReports /></AdminGate>} />
                <Route path="/admin/notifications" element={<AdminGate><NotificationsPage roleLabel="Super Admin" navItems={ADMIN_NAV} roleKey="admin" /></AdminGate>} />
                <Route path="/admin/settings" element={<AdminGate><ProfileSettingsPage roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Admin Settings" /></AdminGate>} />

                <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
              </Routes>
            </DonationProvider>
          </MosqueProvider>
          </AuthProvider>
        </ConfirmProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
