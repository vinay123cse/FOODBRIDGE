import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import { Skeleton } from './components/ui';
import ErrorBoundary from './components/ErrorBoundary';

const Landing = lazy(() => import('./pages/public/Landing'));
const About = lazy(() => import('./pages/public/About'));
const Contact = lazy(() => import('./pages/public/Contact'));
const Login = lazy(() => import('./pages/public/Login'));
const Signup = lazy(() => import('./pages/public/Signup'));
const NotFound = lazy(() => import('./pages/public/NotFound'));

const DonorDashboard = lazy(() => import('./pages/donor/Dashboard'));
const NewDonation = lazy(() => import('./pages/donor/NewDonation'));
const MyDonations = lazy(() => import('./pages/donor/MyDonations'));
const DonationDetail = lazy(() => import('./pages/shared/DonationDetail'));
const Profile = lazy(() => import('./pages/shared/Profile'));

const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const Requests = lazy(() => import('./pages/admin/Requests'));
const AllDonations = lazy(() => import('./pages/admin/AllDonations'));
const Agents = lazy(() => import('./pages/admin/Agents'));
const Donors = lazy(() => import('./pages/admin/Donors'));

const AgentDashboard = lazy(() => import('./pages/agent/Dashboard'));
const AgentHistory = lazy(() => import('./pages/agent/History'));

const Loading = () => <div className="space-y-3 p-8"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full" /></div>;

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Landing />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="login" element={<Login />} />
            <Route path="signup" element={<Signup />} />
          </Route>

          <Route path="donor" element={<ProtectedRoute role="donor" />}>
            <Route element={<DashboardLayout />}>
              <Route index element={<DonorDashboard />} />
              <Route path="new" element={<NewDonation />} />
              <Route path="donations" element={<MyDonations />} />
              <Route path="donations/:id" element={<DonationDetail />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Route>

          <Route path="admin" element={<ProtectedRoute role="admin" />}>
            <Route element={<DashboardLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="requests" element={<Requests />} />
              <Route path="donations" element={<AllDonations />} />
              <Route path="donations/:id" element={<DonationDetail />} />
              <Route path="agents" element={<Agents />} />
              <Route path="donors" element={<Donors />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Route>

          <Route path="agent" element={<ProtectedRoute role="agent" />}>
            <Route element={<DashboardLayout />}>
              <Route index element={<AgentDashboard />} />
              <Route path="history" element={<AgentHistory />} />
              <Route path="donations/:id" element={<DonationDetail />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
