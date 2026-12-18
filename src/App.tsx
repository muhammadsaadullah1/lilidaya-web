import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import RouteSeo from './components/RouteSeo';
import { FullScreenLoader } from './components/Spinner';

const WelcomePage = lazy(() => import('./pages/WelcomePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const VerifyCodePage = lazy(() => import('./pages/VerifyCodePage'));
const PaywallPage = lazy(() => import('./pages/PaywallPage'));
const HomePage = lazy(() => import('./pages/HomePage'));
const EntriesPage = lazy(() => import('./pages/EntriesPage'));
const WriteTypePage = lazy(() => import('./pages/WriteTypePage'));
const CreateMemoryPage = lazy(() => import('./pages/CreateMemoryPage'));
const MemoryDetailPage = lazy(() => import('./pages/MemoryDetailPage'));
const AllMemoriesPage = lazy(() => import('./pages/AllMemoriesPage'));
const CapsulesPage = lazy(() => import('./pages/CapsulesPage'));
const DiscoverPage = lazy(() => import('./pages/DiscoverPage'));
const FriendsPage = lazy(() => import('./pages/FriendsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const DataCollectionPage = lazy(() => import('./pages/DataCollectionPage'));
const AgeSustainabilityPage = lazy(() => import('./pages/AgeSustainabilityPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const MarketingPage = lazy(() => import('./pages/MarketingPage'));
const DeleteAccountPage = lazy(() => import('./pages/DeleteAccountPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

function LandingGate({ children }: { children: React.ReactNode }) {
  const { user, loading, needsPaywall, paywallLoading } = useAuth();
  if (loading || (user && paywallLoading)) return <FullScreenLoader />;
  if (user && needsPaywall) return <Navigate to="/upgrade" replace />;
  if (user) return <Navigate to="/home" replace />;
  return <>{children}</>;
}

function AuthOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireOnboarded() {
  const { user, loading, needsPaywall, paywallLoading } = useAuth();
  if (loading || paywallLoading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (needsPaywall) return <Navigate to="/upgrade" replace />;
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="text-5xl">🌸</span>
      <h1 className="font-serif text-3xl italic text-cream">This page drifted away</h1>
      <p className="text-sm text-muted">The page you're looking for doesn't exist.</p>
      <a href="/home" className="btn-primary h-11 px-6 text-sm">
        Go home
      </a>
    </div>
  );
}

function AppRoutes() {
  return (
    <>
      <RouteSeo />
      <Routes>
      <Route path="/" element={<LandingGate><WelcomePage /></LandingGate>} />
      <Route path="/login" element={<LandingGate><LoginPage /></LandingGate>} />
      <Route path="/verify" element={<LandingGate><VerifyCodePage /></LandingGate>} />
      <Route path="/upgrade" element={<AuthOnly><PaywallPage /></AuthOnly>} />

      {/* Public legal, company & marketing pages */}
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/data-we-collect" element={<DataCollectionPage />} />
      <Route path="/age-sustainability" element={<AgeSustainabilityPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/marketing" element={<MarketingPage />} />
      <Route path="/delete-account" element={<DeleteAccountPage />} />

      <Route element={<RequireOnboarded />}>
        <Route path="/home" element={<HomePage />} />
        <Route path="/entries" element={<EntriesPage />} />
        <Route path="/write" element={<WriteTypePage />} />
        <Route path="/write/:type" element={<CreateMemoryPage />} />
        <Route path="/memory/:id" element={<MemoryDetailPage />} />
        <Route path="/memories" element={<AllMemoriesPage />} />
        <Route path="/capsules" element={<CapsulesPage />} />
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/friends" element={<FriendsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <ToastProvider>
          <Suspense fallback={<FullScreenLoader />}>
            <AppRoutes />
          </Suspense>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
