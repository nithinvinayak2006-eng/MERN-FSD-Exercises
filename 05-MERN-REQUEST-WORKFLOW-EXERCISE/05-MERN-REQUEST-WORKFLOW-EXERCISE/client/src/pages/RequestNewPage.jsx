import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { createDraftApi } from "../api/requestApi";
import { parseError } from "../api/axiosClient";
import { LOAN_TYPES, validateRequestForm } from "../utils/validators";
import Message from "../components/Message";

export default function RequestNewPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ loanType: "", amount: "", tenureMonths: "", purpose: "" });
  const [msg, setMsg] = useState({ type: "", text: "", errors: [] });
  const [running, setRunning] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (running) return;
    const errors = validateRequestForm(form);
    if (errors.length) return setMsg({ type: "error", text: "Please fix the following:", errors });

    setRunning(true);
    setMsg({ type: "", text: "", errors: [] });
    try {
      // only the four client fields are sent; user and status are set by the server
      const res = await createDraftApi({
        loanType: form.loanType,
        amount: Number(form.amount),
        tenureMonths: Number(form.tenureMonths),
        purpose: form.purpose.trim(),
      });
      navigate(`/requests/${res.data.data._id}`, {
        state: { message: "Draft saved. Submit it when you are ready." },
      });
    } catch (err) {
      const p = parseError(err);
      setMsg({ type: "error", text: p.message, errors: p.errors });
      setRunning(false);
    }
  };

  return (
    <section className="card narrow">
      <h1>New request</h1>
      <Message {...msg} />
      <form onSubmit={onSubmit} noValidate>
        <label>Loan type
          <select name="loanType" value={form.loanType} onChange={onChange}>
            <option value="">Select a loan type</option>
            {LOAN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label>Amount
          <input name="amount" type="number" value={form.amount} onChange={onChange} placeholder="10000 to 10000000" />
        </label>
        <label>Tenure (months)
          <input name="tenureMonths" type="number" value={form.tenureMonths} onChange={onChange} placeholder="6 to 360" />
        </label>
        <label>Purpose
          <textarea name="purpose" rows={3} value={form.purpose} onChange={onChange} placeholder="10 to 200 characters" />
        </label>
        <div className="actions">
          <button className="btn btn-primary" disabled={running}>{running ? "Saving..." : "Save as draft"}</button>
          <Link className="btn" to="/requests">Cancel</Link>
        </div>
      </form>
    </section>
  );
}
