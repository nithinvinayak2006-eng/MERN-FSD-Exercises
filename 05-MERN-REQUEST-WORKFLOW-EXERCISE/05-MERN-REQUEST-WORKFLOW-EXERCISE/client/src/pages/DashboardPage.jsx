import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";

export default function DashboardPage() {
  const { user, logout, reloadProfile } = useAuth();
  const navigate = useNavigate();
  const [reloading, setReloading] = useState(false);
  const [note, setNote] = useState("");

  const onReload = async () => {
    setReloading(true);
    setNote("");
    const u = await reloadProfile();
    setNote(u ? "Profile reloaded" : "Could not reload profile");
    setReloading(false);
  };

  const onLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <section className="card">
      <h1>{user.role === "ADMIN" ? "Admin dashboard: review loan requests" : "My dashboard: manage my loan requests"}</h1>
      <dl className="details">
        <dt>Name</dt><dd>{user.name}</dd>
        <dt>Email</dt><dd>{user.email}</dd>
        <dt>Age</dt><dd>{user.age}</dd>
        <dt>Role</dt><dd>{user.role}</dd>
      </dl>
      <Message type="info" text={note} />
      <div className="actions">
        <Link className="btn btn-primary" to="/requests">Requests</Link>
        <button className="btn" onClick={onReload} disabled={reloading}>{reloading ? "Reloading..." : "Reload profile"}</button>
        <button className="btn" onClick={onLogout}>Logout</button>
      </div>
    </section>
  );
}
