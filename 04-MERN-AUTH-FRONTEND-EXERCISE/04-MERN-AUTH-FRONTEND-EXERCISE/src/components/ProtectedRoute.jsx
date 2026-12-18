import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";

// Guests are sent to /login. While /me is still loading, wait (no redirect).
export default function ProtectedRoute() {
  const { status } = useAuth();
  if (status === "loading") return <p>Checking session...</p>;
  if (status !== "authenticated") return <Navigate to="/login" replace />;
  return <Outlet />;
}
