import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { parseApiError } from "../utils/validators";

export default function DashboardPage() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const onLogout = async () => {
    await logout(); // always clears state, even if the call fails
    navigate("/login", { replace: true });
  };

  const onReload = async () => {
    setError("");
    setInfo("");
    setBusy(true);
    try {
      await refreshUser();
      setInfo("Profile reloaded.");
    } catch (err) {
      // A 401 is handled by the interceptor (logout + redirect to /login).
      if (!err.response) setError(parseApiError(err).message);
      else if (err.response.status !== 401) setError(parseApiError(err).message);
    } finally {
      setBusy(false);
    }
  };

  if (!user) return null;

  return (
    <main>
      <h1>{user.role === "ADMIN" ? "Admin Dashboard" : "Customer Dashboard"}</h1>
      <dl>
        <dt>Name</dt>
        <dd>{user.name}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
        <dt>Age</dt>
        <dd>{user.age}</dd>
        <dt>Role</dt>
        <dd>{user.role}</dd>
      </dl>
      {error && <p className="error" role="alert">{error}</p>}
      {info && <p className="success" role="status">{info}</p>}
      <button onClick={onReload} disabled={busy}>
        {busy ? "Please wait..." : "Reload profile"}
      </button>{" "}
      <button onClick={onLogout}>Logout</button>
    </main>
  );
}
