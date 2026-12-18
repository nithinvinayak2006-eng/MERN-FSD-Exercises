import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { parseError } from "../api/axiosClient";
import { validateRegister } from "../utils/validators";
import Message from "../components/Message";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", age: "" });
  const [msg, setMsg] = useState({ type: "", text: "", errors: [] });
  const [running, setRunning] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (running) return;
    const errors = validateRegister(form);
    if (errors.length) return setMsg({ type: "error", text: "Please fix the following:", errors });

    setRunning(true);
    setMsg({ type: "", text: "", errors: [] });
    try {
      const data = await register({ ...form, age: Number(form.age) });
      navigate("/login", { replace: true, state: { message: data.message } });
    } catch (err) {
      const p = parseError(err);
      setMsg({ type: "error", text: p.message, errors: p.errors });
    } finally {
      setRunning(false);
    }
  };

  return (
    <section className="card narrow">
      <h1>Register</h1>
      <Message {...msg} />
      <form onSubmit={onSubmit} noValidate>
        <label>Name<input name="name" value={form.name} onChange={onChange} autoComplete="name" /></label>
        <label>Email<input name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" /></label>
        <label>Password<input name="password" type="password" value={form.password} onChange={onChange} autoComplete="new-password" /></label>
        <label>Age<input name="age" type="number" value={form.age} onChange={onChange} /></label>
        <button className="btn btn-primary" disabled={running}>{running ? "Registering..." : "Register"}</button>
      </form>
      <p>Already registered? <Link to="/login">Login</Link></p>
    </section>
  );
}
