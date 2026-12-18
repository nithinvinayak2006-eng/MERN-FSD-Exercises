import { Link, Navigate, Route, Routes, useNavigate } from "react-router";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicOnlyRoute from "./components/PublicOnlyRoute";
import RoleRoute from "./components/RoleRoute";
import Loading from "./components/Loading";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import RequestsPage from "./pages/RequestsPage";
import RequestNewPage from "./pages/RequestNewPage";
import RequestDetailPage from "./pages/RequestDetailPage";
import NotFoundPage from "./pages/NotFoundPage";

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };
  return (
    <header className="app-header">
      <Link to="/" className="brand">Loan Requests</Link>
      {user && (
        <nav>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/requests">Requests</Link>
          <span className="who">{user.name} ({user.role})</span>
          <button className="btn" onClick={handleLogout}>Logout</button>
        </nav>
      )}
    </header>
  );
}

function Home() {
  const { user, loading } = useAuth();
  if (loading) return <Loading text="Checking your session..." />;
  return <Navigate to={user ? "/dashboard" : "/login"} replace />;
}

export default function App() {
  return (
    <>
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />

          <Route element={<PublicOnlyRoute />}>
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/requests" element={<RequestsPage />} />
            <Route element={<RoleRoute role="USER" />}>
              <Route path="/requests/new" element={<RequestNewPage />} />
            </Route>
            <Route path="/requests/:id" element={<RequestDetailPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}
