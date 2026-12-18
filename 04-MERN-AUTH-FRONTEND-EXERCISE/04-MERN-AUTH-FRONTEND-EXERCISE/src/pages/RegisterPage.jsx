import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import {
  parseApiError,
  validateAge,
  validateEmail,
  validateName,
  validatePassword,
} from "../utils/validators";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", age: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [serverList, setServerList] = useState([]);
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false); // blocks a quick double click

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting.current) return;

    setServerError("");
    setServerList([]);
    const errs = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      age: validateAge(form.age),
    };
    Object.keys(errs).forEach((k) => !errs[k] && delete errs[k]);
    setFieldErrors(errs);
    if (Object.keys(errs).length) return; // invalid: no request

    submitting.current = true;
    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        age: Number(form.age),
      });
      navigate("/login", {
        replace: true,
        state: { message: "Registration successful. Please log in." },
      });
    } catch (err) {
      const { message, errors } = parseApiError(err);
      setServerError(message);
      setServerList(errors);
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  return (
    <main>
      <h1>Register</h1>
      <form onSubmit={onSubmit} noValidate>
        <div>
          <label htmlFor="name">Name</label>
          <input id="name" name="name" value={form.name} onChange={onChange} />
          {fieldErrors.name && <p className="error">{fieldErrors.name}</p>}
        </div>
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
        <div>
          <label htmlFor="age">Age</label>
          <input id="age" name="age" type="text" inputMode="numeric" value={form.age} onChange={onChange} />
          {fieldErrors.age && <p className="error">{fieldErrors.age}</p>}
        </div>

        {serverError && (
          <div className="error" role="alert">
            <p>{serverError}</p>
            {serverList.length > 0 && (
              <ul>
                {serverList.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : "Register"}
        </button>
      </form>
      <p>
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </main>
  );
}
