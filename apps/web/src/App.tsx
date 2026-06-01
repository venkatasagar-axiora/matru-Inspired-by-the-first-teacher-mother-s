import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout";
import { Dashboard } from "./pages/Dashboard";
import { Login } from "./pages/Login";
import { ModulePage } from "./pages/ModulePage";
import { getStoredUser } from "./api/client";

function Protected() {
  const user = getStoredUser();
  if (!user && !localStorage.getItem("accessToken")) return <Navigate to="/login" replace />;
  return <AppLayout />;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected />}>
        <Route index element={<Dashboard />} />
        <Route path="students" element={<ModulePage module="students" />} />
        <Route path="attendance" element={<ModulePage module="attendance" />} />
        <Route path="courses" element={<ModulePage module="courses" />} />
        <Route path="gradebook" element={<ModulePage module="gradebook" />} />
        <Route path="analytics" element={<ModulePage module="analytics" />} />
        <Route path="messages" element={<ModulePage module="messages" />} />
        <Route path="schedule" element={<ModulePage module="schedule" />} />
        <Route path="tickets" element={<ModulePage module="tickets" />} />
      </Route>
    </Routes>
  );
}
