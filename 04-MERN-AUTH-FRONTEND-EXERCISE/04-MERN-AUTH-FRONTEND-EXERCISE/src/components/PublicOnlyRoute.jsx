import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";

// Logged-in users are sent to /dashboard.
export default function PublicOnlyRoute() {
  const { status } = useAuth();
  if (status === "loading") return <p>Checking session...</p>;
  if (status === "authenticated") return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
