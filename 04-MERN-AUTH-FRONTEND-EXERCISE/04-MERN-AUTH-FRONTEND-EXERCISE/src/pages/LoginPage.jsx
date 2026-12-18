import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { parseApiError, validateEmail, validateLoginPassword } from "../utils/validators";

export default function LoginPage() {
  const { login, notice, clearNotice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const success = location.state?.message; // from register
  const [form, setForm] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting.current) return;

    setServerError("");
    clearNotice();
    const errs = {
      email: validateEmail(form.email),
      password: validateLoginPassword(form.password),
    };
    Object.keys(errs).forEach((k) => !errs[k] && delete errs[k]);
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    submitting.current = true;
    setLoading(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setServerError(parseApiError(err).message);
      submitting.current = false;
      setLoading(false);
    }
  };

  return (
    <main>
      <h1>Login</h1>
      {success && <p className="success" role="status">{success}</p>}
      {notice && <p className="error" role="alert">{notice}</p>}
      <form onSubmit={onSubmit} noValidate>
        <div>
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={onChange} />
          {fieldErrors.email && <p className="error">{fieldErrors.email}</p>}
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
          />
          {fieldErrors.password && <p className="error">{fieldErrors.password}</p>}
        </div>
        {serverError && <p className="error" role="alert">{serverError}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : "Login"}
        </button>
      </form>
      <p>
        New here? <Link to="/register">Register</Link>
      </p>
    </main>
  );
}
