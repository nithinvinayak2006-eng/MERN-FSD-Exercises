import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { parseError } from "../api/axiosClient";
import { validateLogin } from "../utils/validators";
import Message from "../components/Message";

export default function LoginPage() {
  const { login, sessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState({ type: "", text: "", errors: [] });
  const [running, setRunning] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (running) return;
    const errors = validateLogin(form);
    if (errors.length) return setMsg({ type: "error", text: errors.join(". ") });

    setRunning(true);
    setMsg({ type: "", text: "", errors: [] });
    try {
      await login(form);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const p = parseError(err);
      setMsg({ type: "error", text: p.message, errors: p.errors });
    } finally {
      setRunning(false);
    }
  };

  return (
    <section className="card narrow">
      <h1>Login</h1>
      {location.state?.message && !msg.text && <Message type="success" text={location.state.message} />}
      {sessionMessage && !msg.text && <Message type="error" text={sessionMessage} />}
      <Message {...msg} />
      <form onSubmit={onSubmit} noValidate>
        <label>Email<input name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" /></label>
        <label>Password<input name="password" type="password" value={form.password} onChange={onChange} autoComplete="current-password" /></label>
        <button className="btn btn-primary" disabled={running}>{running ? "Logging in..." : "Login"}</button>
      </form>
      <p>New here? <Link to="/register">Register</Link></p>
    </section>
  );
}
