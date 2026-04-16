import { Navigate, Route, Routes } from "react-router-dom";
import { useAuthStore } from "./store/authStore";
import { EducatorLayout } from "./components/layout/EducatorLayout";
import { ClientLayout } from "./components/layout/ClientLayout";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { EducatorDashboard } from "./pages/educator/Dashboard";
import { ClientsPage } from "./pages/educator/ClientsPage";
import { ClientDetailPage } from "./pages/educator/ClientDetailPage";
import { ClientFormPage } from "./pages/educator/ClientFormPage";
import { DogsPage } from "./pages/educator/DogsPage";
import { DogDetailPage } from "./pages/educator/DogDetailPage";
import { DogFormPage } from "./pages/educator/DogFormPage";
import { CasesPage } from "./pages/educator/CasesPage";
import { CaseDetailPage } from "./pages/educator/CaseDetailPage";
import { CaseFormPage } from "./pages/educator/CaseFormPage";
import { PlansPage } from "./pages/educator/PlansPage";
import { PlanDetailPage } from "./pages/educator/PlanDetailPage";
import { PlanFormPage } from "./pages/educator/PlanFormPage";
import { SessionsPage } from "./pages/educator/SessionsPage";
import { SessionDetailPage } from "./pages/educator/SessionDetailPage";
import { SessionFormPage } from "./pages/educator/SessionFormPage";
import { SettingsPage } from "./pages/educator/SettingsPage";
import { AdminUserFormPage } from "./pages/educator/AdminUserFormPage";
import { PortalCases } from "./pages/portal/PortalCases";
import { PortalCaseDetail } from "./pages/portal/PortalCaseDetail";
import { PortalDashboard } from "./pages/portal/PortalDashboard";
import { PortalDogs } from "./pages/portal/PortalDogs";
import { PortalPlans } from "./pages/portal/PortalPlans";
import { PortalPlanDetail } from "./pages/portal/PortalPlanDetail";
import { PortalSessions } from "./pages/portal/PortalSessions";

function ProtectedRoute({
  children,
  allowedRole,
}: {
  children: React.ReactNode;
  allowedRole?: "educator" | "client";
}) {
  const { isAuthenticated, role } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRole && role !== allowedRole) {
    return <Navigate to={role === "educator" ? "/dashboard" : "/portal"} replace />;
  }
  return <>{children}</>;
}

export default function App() {
  const { isAuthenticated, role } = useAuthStore();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={role === "educator" ? "/dashboard" : "/portal"} replace />
          ) : (
            <LoginPage />
          )
        }
      />
      <Route
        path="/register"
        element={
          isAuthenticated ? (
            <Navigate to={role === "educator" ? "/dashboard" : "/portal"} replace />
          ) : (
            <RegisterPage />
          )
        }
      />

      {/* Educator routes */}
      <Route
        element={
          <ProtectedRoute allowedRole="educator">
            <EducatorLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<EducatorDashboard />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/clients/new" element={<ClientFormPage />} />
        <Route path="/clients/:id" element={<ClientDetailPage />} />
        <Route path="/clients/:id/edit" element={<ClientFormPage />} />
        <Route path="/dogs" element={<DogsPage />} />
        <Route path="/dogs/new" element={<DogFormPage />} />
        <Route path="/dogs/:id" element={<DogDetailPage />} />
        <Route path="/dogs/:id/edit" element={<DogFormPage />} />
        <Route path="/cases" element={<CasesPage />} />
        <Route path="/cases/new" element={<CaseFormPage />} />
        <Route path="/cases/:id" element={<CaseDetailPage />} />
        <Route path="/cases/:id/edit" element={<CaseFormPage />} />
        <Route path="/plans" element={<PlansPage />} />
        <Route path="/plans/new" element={<PlanFormPage />} />
        <Route path="/plans/:id" element={<PlanDetailPage />} />
        <Route path="/plans/:id/edit" element={<PlanFormPage />} />
        <Route path="/sessions" element={<SessionsPage />} />
        <Route path="/sessions/new" element={<SessionFormPage />} />
        <Route path="/sessions/:id" element={<SessionDetailPage />} />
        <Route path="/sessions/:id/edit" element={<SessionFormPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/settings/users/new" element={<AdminUserFormPage />} />
      </Route>

      {/* Client portal routes */}
      <Route
        element={
          <ProtectedRoute allowedRole="client">
            <ClientLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/portal" element={<PortalDashboard />} />
        <Route path="/portal/dogs" element={<PortalDogs />} />
        <Route path="/portal/cases" element={<PortalCases />} />
        <Route path="/portal/cases/:id" element={<PortalCaseDetail />} />
        <Route path="/portal/plans" element={<PortalPlans />} />
        <Route path="/portal/plans/:id" element={<PortalPlanDetail />} />
        <Route path="/portal/sessions" element={<PortalSessions />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
