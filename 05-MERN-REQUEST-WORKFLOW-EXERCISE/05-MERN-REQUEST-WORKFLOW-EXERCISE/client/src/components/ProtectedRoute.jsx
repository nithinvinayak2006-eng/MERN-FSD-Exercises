import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import Loading from "./Loading";

// Guests are sent to /login. Waits for the session restore first.
export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loading text="Checking your session..." />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}
