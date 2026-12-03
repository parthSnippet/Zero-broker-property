import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { MarketplaceProvider } from './context/MarketplaceContext';
import { ToastContainer } from './components/common/UIPrimitives';
import { FullPageLoader } from './components/common/Loader';
import { PublicLayout } from './layouts/PublicLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { RoleGuard } from './routes/RoleGuard';
import { RouteSeoSync } from './components/seo/SeoHead';
import { UserRole } from './types/marketplace';

// Public Pages (Lazy-loaded)
const Home = lazy(() => import('./pages/Home').then((m) => ({ default: m.Home })));
const BrowseProperties = lazy(() =>
  import('./pages/BrowseProperties').then((m) => ({ default: m.BrowseProperties }))
);
const BuyProperties = lazy(() =>
  import('./pages/BuyProperties').then((m) => ({ default: m.BuyProperties }))
);
const RentProperties = lazy(() =>
  import('./pages/RentProperties').then((m) => ({ default: m.RentProperties }))
);
const RoomsAndPG = lazy(() =>
  import('./pages/RoomsAndPG').then((m) => ({ default: m.RoomsAndPG }))
);
const Roommates = lazy(() =>
  import('./pages/Roommates').then((m) => ({ default: m.Roommates }))
);
const PropertyDetails = lazy(() =>
  import('./pages/PropertyDetails').then((m) => ({ default: m.PropertyDetails }))
);

// Informational Public Pages
const ListPropertyLandingPage = lazy(() =>
  import('./pages/public/StaticPages').then((m) => ({ default: m.ListPropertyLandingPage }))
);
const AboutUsPage = lazy(() =>
  import('./pages/public/StaticPages').then((m) => ({ default: m.AboutUsPage }))
);
const ContactUsPage = lazy(() =>
  import('./pages/public/StaticPages').then((m) => ({ default: m.ContactUsPage }))
);
const FAQsPage = lazy(() =>
  import('./pages/public/StaticPages').then((m) => ({ default: m.FAQsPage }))
);
const HowVerificationWorksPage = lazy(() =>
  import('./pages/public/StaticPages').then((m) => ({ default: m.HowVerificationWorksPage }))
);
const NoBrokerPolicyPage = lazy(() =>
  import('./pages/public/StaticPages').then((m) => ({ default: m.NoBrokerPolicyPage }))
);
const PricingPage = lazy(() =>
  import('./pages/public/StaticPages').then((m) => ({ default: m.PricingPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/public/StaticPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/public/StaticPages').then((m) => ({ default: m.TermsPage }))
);
const ReportPropertyPage = lazy(() =>
  import('./pages/public/StaticPages').then((m) => ({ default: m.ReportPropertyPage }))
);
const SitemapPage = lazy(() =>
  import('./pages/public/SitemapPage').then((m) => ({ default: m.SitemapPage }))
);

// Auth Pages
const Login = lazy(() => import('./pages/Login').then((m) => ({ default: m.Login })));
const Register = lazy(() => import('./pages/Register').then((m) => ({ default: m.Register })));
const AccessDenied = lazy(() =>
  import('./pages/AccessDenied').then((m) => ({ default: m.AccessDenied }))
);

// Seeker Role Pages
const SeekerDashboard = lazy(() =>
  import('./pages/seeker/SeekerDashboard').then((m) => ({ default: m.SeekerDashboard }))
);
const SavedProperties = lazy(() =>
  import('./pages/seeker/SavedProperties').then((m) => ({ default: m.SavedProperties }))
);
const MyEnquiries = lazy(() =>
  import('./pages/seeker/MyEnquiries').then((m) => ({ default: m.MyEnquiries }))
);
const SeekerProfile = lazy(() =>
  import('./pages/seeker/SeekerProfile').then((m) => ({ default: m.SeekerProfile }))
);

// Owner Role Pages
const OwnerDashboard = lazy(() =>
  import('./pages/owner/OwnerDashboard').then((m) => ({ default: m.OwnerDashboard }))
);
const MyProperties = lazy(() =>
  import('./pages/owner/MyProperties').then((m) => ({ default: m.MyProperties }))
);
const AddProperty = lazy(() =>
  import('./pages/owner/AddProperty').then((m) => ({ default: m.AddProperty }))
);
const EditProperty = lazy(() =>
  import('./pages/owner/EditProperty').then((m) => ({ default: m.EditProperty }))
);
const OwnerEnquiries = lazy(() =>
  import('./pages/owner/OwnerEnquiries').then((m) => ({ default: m.OwnerEnquiries }))
);
const OwnerProfile = lazy(() =>
  import('./pages/owner/OwnerProfile').then((m) => ({ default: m.OwnerProfile }))
);

// Admin Role Pages
const AdminDashboard = lazy(() =>
  import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const ManageUsers = lazy(() =>
  import('./pages/admin/ManageUsers').then((m) => ({ default: m.ManageUsers }))
);
const ManageProperties = lazy(() =>
  import('./pages/admin/ManageProperties').then((m) => ({ default: m.ManageProperties }))
);
const VerificationManagement = lazy(() =>
  import('./pages/admin/VerificationManagement').then((m) => ({
    default: m.VerificationManagement,
  }))
);
const Reports = lazy(() => import('./pages/admin/Reports').then((m) => ({ default: m.Reports })));
const AdminSettings = lazy(() =>
  import('./pages/admin/AdminSettings').then((m) => ({ default: m.AdminSettings }))
);

// Field Agent Role Pages
const AgentDashboard = lazy(() =>
  import('./pages/agent/AgentDashboard').then((m) => ({ default: m.AgentDashboard }))
);
const AssignedProperties = lazy(() =>
  import('./pages/agent/AssignedProperties').then((m) => ({ default: m.AssignedProperties }))
);
const VerificationTasks = lazy(() =>
  import('./pages/agent/VerificationTasks').then((m) => ({ default: m.VerificationTasks }))
);
const AgentProfile = lazy(() =>
  import('./pages/agent/AgentProfile').then((m) => ({ default: m.AgentProfile }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const renderGuarded = (roles: UserRole[], element: React.ReactNode) => (
  <ProtectedRoute>
    <RoleGuard allowedRoles={roles}>{element}</RoleGuard>
  </ProtectedRoute>
);

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <MarketplaceProvider>
          <BrowserRouter>
          <ScrollToTop />
          <RouteSeoSync />
          <Suspense fallback={<FullPageLoader message="Finding your perfect property..." />}>
            <Routes>
              {/* Public Website Routes */}
              <Route
                path="/"
                element={
                  <PublicLayout>
                    <Home />
                  </PublicLayout>
                }
              />
              <Route
                path="/browse"
                element={
                  <PublicLayout>
                    <BrowseProperties presetIntent="all" />
                  </PublicLayout>
                }
              />
              <Route
                path="/buy"
                element={
                  <PublicLayout>
                    <BuyProperties />
                  </PublicLayout>
                }
              />
              <Route
                path="/rent"
                element={
                  <PublicLayout>
                    <RentProperties />
                  </PublicLayout>
                }
              />
              <Route
                path="/rooms"
                element={
                  <PublicLayout>
                    <RoomsAndPG intent="room" />
                  </PublicLayout>
                }
              />
              <Route
                path="/pg"
                element={
                  <PublicLayout>
                    <RoomsAndPG intent="pg" />
                  </PublicLayout>
                }
              />
              <Route
                path="/roommates"
                element={
                  <PublicLayout>
                    <Roommates />
                  </PublicLayout>
                }
              />
              <Route
                path="/property/:id"
                element={
                  <PublicLayout>
                    <PropertyDetails />
                  </PublicLayout>
                }
              />
              <Route
                path="/pg/:id"
                element={
                  <PublicLayout>
                    <PropertyDetails />
                  </PublicLayout>
                }
              />
              <Route
                path="/list-property"
                element={
                  <PublicLayout>
                    <ListPropertyLandingPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/about"
                element={
                  <PublicLayout>
                    <AboutUsPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/contact"
                element={
                  <PublicLayout>
                    <ContactUsPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/faqs"
                element={
                  <PublicLayout>
                    <FAQsPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/how-verification-works"
                element={
                  <PublicLayout>
                    <HowVerificationWorksPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/no-broker-policy"
                element={
                  <PublicLayout>
                    <NoBrokerPolicyPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/pricing"
                element={
                  <PublicLayout>
                    <PricingPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/privacy"
                element={
                  <PublicLayout>
                    <PrivacyPolicyPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/terms"
                element={
                  <PublicLayout>
                    <TermsPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/report-property"
                element={
                  <PublicLayout>
                    <ReportPropertyPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/sitemap"
                element={
                  <PublicLayout>
                    <SitemapPage />
                  </PublicLayout>
                }
              />

              {/* Authentication Routes */}
              <Route
                path="/login"
                element={
                  <PublicLayout>
                    <Login />
                  </PublicLayout>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicLayout>
                    <Register />
                  </PublicLayout>
                }
              />
              <Route
                path="/access-denied"
                element={
                  <PublicLayout>
                    <AccessDenied />
                  </PublicLayout>
                }
              />
              <Route path="/auth" element={<Navigate to="/login" replace />} />

              {/* Seeker Protected Routes */}
              <Route path="/seeker" element={renderGuarded(['seeker'], <SeekerDashboard />)} />
              <Route path="/seeker/saved" element={renderGuarded(['seeker'], <SavedProperties />)} />
              <Route path="/seeker/enquiries" element={renderGuarded(['seeker'], <MyEnquiries />)} />
              <Route path="/seeker/profile" element={renderGuarded(['seeker'], <SeekerProfile />)} />
              <Route path="/seeker/*" element={renderGuarded(['seeker'], <SeekerDashboard />)} />

              {/* Owner Protected Routes */}
              <Route path="/owner" element={renderGuarded(['owner'], <OwnerDashboard />)} />
              <Route
                path="/owner/properties"
                element={renderGuarded(['owner'], <MyProperties />)}
              />
              <Route path="/owner/add" element={renderGuarded(['owner'], <AddProperty />)} />
              <Route path="/owner/edit" element={renderGuarded(['owner'], <OwnerDashboard initialTab="edit" />)} />
              <Route path="/owner/edit/:id" element={renderGuarded(['owner'], <EditProperty />)} />
              <Route
                path="/owner/enquiries"
                element={renderGuarded(['owner'], <OwnerEnquiries />)}
              />
              <Route path="/owner/profile" element={renderGuarded(['owner'], <OwnerProfile />)} />
              <Route path="/owner/*" element={renderGuarded(['owner'], <OwnerDashboard />)} />

              {/* Admin Protected Routes */}
              <Route path="/admin" element={renderGuarded(['admin'], <AdminDashboard />)} />
              <Route path="/admin/users" element={renderGuarded(['admin'], <ManageUsers />)} />
              <Route
                path="/admin/properties"
                element={renderGuarded(['admin'], <ManageProperties />)}
              />
              <Route
                path="/admin/verifications"
                element={renderGuarded(['admin'], <VerificationManagement />)}
              />
              <Route path="/admin/reports" element={renderGuarded(['admin'], <Reports />)} />
              <Route path="/admin/settings" element={renderGuarded(['admin'], <AdminSettings />)} />
              <Route path="/admin/*" element={renderGuarded(['admin'], <AdminDashboard />)} />

              {/* Field Agent Protected Routes */}
              <Route path="/agent" element={renderGuarded(['agent'], <AgentDashboard />)} />
              <Route
                path="/agent/properties"
                element={renderGuarded(['agent'], <AssignedProperties />)}
              />
              <Route
                path="/agent/tasks"
                element={renderGuarded(['agent'], <VerificationTasks />)}
              />
              <Route path="/agent/profile" element={renderGuarded(['agent'], <AgentProfile />)} />
              <Route path="/agent/*" element={renderGuarded(['agent'], <AgentDashboard />)} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          <ToastContainer />
          </BrowserRouter>
        </MarketplaceProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
