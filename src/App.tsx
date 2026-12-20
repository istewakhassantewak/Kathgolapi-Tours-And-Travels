import { BrowserRouter, Navigate, Route, Routes, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { ErrorBoundary, ToastContainer } from './components/Common';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AppProvider, useApp } from './context/AppContext';
import { HomePage } from './pages/HomePage';
import { PackagesPage } from './pages/PackagesPage';
import { PackageDetailPage } from './pages/PackageDetailPage';
import { DestinationDetailPage, DestinationsPage } from './pages/DestinationsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { OperatorDetailPage, OperatorsPage } from './pages/OperatorsPage';
import { BlogDetailPage, BlogsPage } from './pages/BlogsPage';
import { PlanTripPage } from './pages/PlanTripPage';
import { AboutPage, ContactPage, TermsPage } from './pages/StaticPages';
import { LoginPage } from './pages/LoginPage';
import { AccountPage } from './pages/AccountPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminCrudPage } from './pages/admin/AdminCrudPage';
import { AdminLeadsPage } from './pages/admin/AdminLeadsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function AdminGuard() {
  const { authReady, user, isAdmin } = useApp();
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8FC] text-[#12306B]">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        <span className="text-sm font-medium">Checking authentication...</span>
      </div>
    );
  }
  if (!user || !isAdmin) {
    return <AdminLoginPage />;
  }
  return <AdminLayout />;
}

function AdminLoginRoute() {
  const { authReady, user, isAdmin } = useApp();
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8FC] text-[#12306B]">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        <span className="text-sm font-medium">Checking authentication...</span>
      </div>
    );
  }
  if (user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }
  return <AdminLoginPage />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Site Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/packages" element={<PackagesPage />} />
              <Route path="/packages/:slug" element={<PackageDetailPage />} />
              <Route path="/destinations" element={<DestinationsPage />} />
              <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
              <Route path="/themes" element={<CategoriesPage />} />
              <Route path="/themes/:slug" element={<CategoriesPage />} />
              <Route path="/operators" element={<OperatorsPage />} />
              <Route path="/operators/:slug" element={<OperatorDetailPage />} />
              <Route path="/blogs" element={<BlogsPage />} />
              <Route path="/blogs/:slug" element={<BlogDetailPage />} />
              <Route path="/plan-trip" element={<PlanTripPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/account" element={<AccountPage />} />
            </Route>

            {/* Admin Login & Protected Admin Routes */}
            <Route path="/admin/login" element={<AdminLoginRoute />} />
            <Route path="/admin" element={<AdminGuard />}>
              <Route index element={<AdminDashboard />} />
              <Route path="packages" element={<AdminCrudPage collectionName="packages" />} />
              <Route path="destinations" element={<AdminCrudPage collectionName="destinations" />} />
              <Route path="categories" element={<AdminCrudPage collectionName="categories" />} />
              <Route path="operators" element={<AdminCrudPage collectionName="operators" />} />
              <Route path="blogs" element={<AdminCrudPage collectionName="blogs" />} />
              <Route path="banners" element={<AdminCrudPage collectionName="banners" />} />
              <Route path="faqs" element={<AdminCrudPage collectionName="faqs" />} />
              <Route path="leads" element={<AdminLeadsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <ToastContainer />
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
