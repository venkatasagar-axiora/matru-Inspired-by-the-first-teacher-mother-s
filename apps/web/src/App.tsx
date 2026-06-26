import { Navigate, Route, Routes } from "react-router-dom";
import { Suspense, lazy } from "react";
import { AppLayout } from "./layouts/AppLayout";
import { Dashboard } from "./pages/Dashboard";
import { Login } from "./pages/Login";
import { ModulePage } from "./pages/ModulePage";
import { SuperAdminDashboard } from "./pages/SuperAdminDashboard";
import { OnboardingWizard } from "./pages/OnboardingWizard";
import { getStoredUser } from "./api/client";

const AnalyticsView = lazy(() => import("./pages/AnalyticsView"));
const ReportCardView = lazy(() => import("./pages/ReportCardView"));

function Protected() {
  const user = getStoredUser();
  if (!user && !localStorage.getItem("accessToken")) {
    return <Navigate to="/login" replace />;
  }
  return <AppLayout />;
}

function PageLoader() {
  return (
    <div className="flex h-[70vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        <p className="text-gray-500 font-medium">Loading...</p>
      </div>
    </div>
  );
}

export function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/onboarding" element={<OnboardingWizard />} />

        <Route element={<Protected />}>
          <Route index element={<Dashboard />} />
          <Route path="platform" element={<SuperAdminDashboard />} />
          <Route path="students" element={<ModulePage module="students" />} />
          <Route path="attendance" element={<ModulePage module="attendance" />} />
          <Route path="courses" element={<ModulePage module="courses" />} />
          <Route path="gradebook" element={<ModulePage module="gradebook" />} />
          <Route path="analytics" element={<AnalyticsView />} />
          <Route path="report-card" element={<ReportCardView />} />
          <Route path="results" element={<ModulePage module="results" />} />
          <Route path="messages" element={<ModulePage module="messages" />} />
          <Route path="schedule" element={<ModulePage module="schedule" />} />
          <Route path="tickets" element={<ModulePage module="tickets" />} />
          <Route path="exams" element={<ModulePage module="exams" />} />
          <Route path="skills" element={<ModulePage module="skills" />} />
          <Route path="proctor" element={<ModulePage module="proctor" />} />
          <Route path="settings" element={<ModulePage module="settings" />} />
          <Route path="billing" element={<ModulePage module="billing" />} />
        </Route>
      </Routes>
    </Suspense>
  );
}