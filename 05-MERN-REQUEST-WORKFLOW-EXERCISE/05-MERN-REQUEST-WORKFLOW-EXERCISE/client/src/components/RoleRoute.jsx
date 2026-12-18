import { Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import NotAllowedPage from "../pages/NotAllowedPage";

// Nicer experience only: the backend still enforces every role rule.
export default function RoleRoute({ role }) {
  const { user } = useAuth();
  if (!user || user.role !== role) return <NotAllowedPage />;
  return <Outlet />;
}
