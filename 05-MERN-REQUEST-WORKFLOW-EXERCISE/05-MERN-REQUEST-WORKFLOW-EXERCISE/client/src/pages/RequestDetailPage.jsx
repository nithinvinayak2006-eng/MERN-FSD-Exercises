import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useAuth } from "../context/AuthContext";
import {
  cancelRequestApi,
  decideRequestApi,
  discardRequestApi,
  editRequestApi,
  getRequestApi,
  submitRequestApi,
} from "../api/requestApi";
import { parseError } from "../api/axiosClient";
import { LOAN_TYPES, formatAmount, formatDate, validateRemarks, validateRequestForm } from "../utils/validators";
import StatusBadge from "../components/StatusBadge";
import ConfirmInline from "../components/ConfirmInline";
import Message from "../components/Message";
import Loading from "../components/Loading";

const NO_MSG = { type: "", text: "", errors: [] };

export default function RequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [mode, setMode] = useState("view"); // view | edit
  const [confirming, setConfirming] = useState(null); // submit | discard | cancel | approve | reject
  const [action, setAction] = useState("idle"); // idle | running | done | failed
  const [msg, setMsg] = useState(
    location.state?.message ? { type: "success", text: location.state.message, errors: [] } : NO_MSG
  );
  const [editForm, setEditForm] = useState(null);
  const [remarks, setRemarks] = useState("");
  const busy = useRef(false); // blocks double clicks before state updates

  // One fetch function: called on load and after EVERY action.
  const fetchRequest = useCallback(async () => {
    try {
      const res = await getRequestApi(id);
      setRequest(res.data.data);
      setLoadError(null);
    } catch (err) {
      setRequest(null);
      setLoadError(parseError(err));
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    fetchRequest().finally(() => setLoading(false));
  }, [fetchRequest]);

  // Runs any action. Success: show message, re-fetch. 409: show message, re-fetch.
  const run = async (apiCall, { onDone } = {}) => {
    if (busy.current) return;
    busy.current = true;
    setAction("running");
    setMsg(NO_MSG);
    try {
      const res = await apiCall();
      setAction("done");
      if (onDone) return onDone(res.data);
      setMsg({ type: "success", text: res.data.message, errors: [] });
      setMode("view");
      setConfirming(null);
      await fetchRequest();
    } catch (err) {
      const p = parseError(err);
      setAction("failed");
      setMsg({ type: "error", text: p.message, errors: p.errors });
      setConfirming(null);
      if (p.status === 409) {
        setMode("view");
        await fetchRequest(); // stale screen: show the real state
      } else if (p.status === 404) {
        await fetchRequest(); // shows "Request not found"
      }
    } finally {
      busy.current = false;
    }
  };

  if (loading) return <Loading text="Loading request..." />;

  if (loadError) {
    return (
      <section className="card">
        <Message type="error" text={loadError.message} errors={loadError.errors} />
        {msg.text && msg.type === "error" && msg.text !== loadError.message && (
          <Message type="error" text={msg.text} />
        )}
        {loadError.status === 0 && <button className="btn" onClick={fetchRequest}>Try again</button>}
        <p><Link to="/requests">Back to requests</Link></p>
      </section>
    );
  }

  const isAdmin = user.role === "ADMIN";
  const isOwner = !isAdmin && request.user?._id === user._id;
  const running = action === "running";

  // ---------- handlers ----------
  const startEdit = () => {
    setMsg(NO_MSG);
    setEditForm({
      loanType: request.loanType,
      amount: String(request.amount),
      tenureMonths: String(request.tenureMonths),
      purpose: request.purpose,
    });
    setMode("edit");
  };

  const saveEdit = (e) => {
    e.preventDefault();
    const errors = validateRequestForm(editForm);
    if (errors.length) return setMsg({ type: "error", text: "Please fix the following:", errors });
    run(() =>
      editRequestApi(id, {
        loanType: editForm.loanType,
        amount: Number(editForm.amount),
        tenureMonths: Number(editForm.tenureMonths),
        purpose: editForm.purpose.trim(),
      })
    );
  };

  const askDecision = (kind) => {
    const errors = validateRemarks(remarks, { required: kind === "reject" });
    if (errors.length) return setMsg({ type: "error", text: errors[0], errors: [] });
    setMsg(NO_MSG);
    setConfirming(kind);
  };

  const decide = (status) =>
    run(() => decideRequestApi(id, { status, ...(remarks.trim() ? { remarks: remarks.trim() } : {}) }));

  const discard = () =>
    run(() => discardRequestApi(id), {
      onDone: () => navigate("/requests", { replace: true, state: { message: "Draft discarded." } }),
    });

  // ---------- view ----------
  const r = request;
  return (
    <section className="card">
      <div className="row-between">
        <h1>Loan request</h1>
        <StatusBadge status={r.status} />
      </div>

      <Message {...msg} />

      {mode === "edit" ? (
        <form onSubmit={saveEdit} noValidate>
          <label>Loan type
            <select value={editForm.loanType} onChange={(e) => setEditForm({ ...editForm, loanType: e.target.value })}>
              {LOAN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label>Amount
            <input type="number" value={editForm.amount} onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })} />
          </label>
          <label>Tenure (months)
            <input type="number" value={editForm.tenureMonths} onChange={(e) => setEditForm({ ...editForm, tenureMonths: e.target.value })} />
          </label>
          <label>Purpose
            <textarea rows={3} value={editForm.purpose} onChange={(e) => setEditForm({ ...editForm, purpose: e.target.value })} />
          </label>
          <div className="actions">
            <button className="btn btn-primary" disabled={running}>{running ? "Saving..." : "Save changes"}</button>
            <button type="button" className="btn" disabled={running} onClick={() => { setMode("view"); setMsg(NO_MSG); }}>
              Cancel edit
            </button>
          </div>
        </form>
      ) : (
        <dl className="details">
          {isAdmin && (
            <>
              <dt>Requester</dt>
              <dd>{r.user?.name} ({r.user?.email})</dd>
            </>
          )}
          <dt>Loan type</dt><dd>{r.loanType}</dd>
          <dt>Amount</dt><dd>{formatAmount(r.amount)}</dd>
          <dt>Tenure</dt><dd>{r.tenureMonths} months</dd>
          <dt>Purpose</dt><dd>{r.purpose}</dd>
          <dt>Created</dt><dd>{formatDate(r.createdAt)}</dd>
          <dt>Submitted</dt><dd>{formatDate(r.submittedAt)}</dd>
          <dt>Reviewed by</dt><dd>{r.reviewedBy ? `${r.reviewedBy.name} (${r.reviewedBy.email})` : "-"}</dd>
          <dt>Reviewed at</dt><dd>{formatDate(r.reviewedAt)}</dd>
          <dt>Remarks</dt><dd>{r.remarks || "-"}</dd>
        </dl>
      )}

      {/* Buttons depend on role and status. APPROVED, REJECTED and CANCELLED are read-only. */}
      {mode === "view" && isOwner && r.status === "DRAFT" && (
        <div className="actions">
          {confirming === null && (
            <>
              <button className="btn" onClick={startEdit} disabled={running}>Edit</button>
              <button className="btn btn-primary" onClick={() => setConfirming("submit")} disabled={running}>Submit</button>
              <button className="btn btn-danger" onClick={() => setConfirming("discard")} disabled={running}>Discard</button>
            </>
          )}
          {confirming === "submit" && (
            <ConfirmInline question="After submitting you cannot edit. Submit?" yesLabel="Yes, submit"
              disabled={running} onNo={() => setConfirming(null)} onYes={() => run(() => submitRequestApi(id))} />
          )}
          {confirming === "discard" && (
            <ConfirmInline question="Discard this draft?" yesLabel="Yes, discard"
              disabled={running} onNo={() => setConfirming(null)} onYes={discard} />
          )}
        </div>
      )}

      {isOwner && r.status === "PENDING" && (
        <div className="actions">
          {confirming === "cancel" ? (
            <ConfirmInline question="Cancel this request?" yesLabel="Yes, cancel"
              disabled={running} onNo={() => setConfirming(null)} onYes={() => run(() => cancelRequestApi(id))} />
          ) : (
            <button className="btn btn-danger" onClick={() => setConfirming("cancel")} disabled={running}>Cancel request</button>
          )}
        </div>
      )}

      {isAdmin && r.status === "PENDING" && (
        <div className="review-box">
          <label>Remarks (required to reject, max 300 characters)
            <textarea rows={3} value={remarks} maxLength={400} disabled={running || confirming !== null}
              onChange={(e) => setRemarks(e.target.value)} />
          </label>
          <div className="actions">
            {confirming === null && (
              <>
                <button className="btn btn-success" onClick={() => askDecision("approve")} disabled={running}>Approve</button>
                <button className="btn btn-danger" onClick={() => askDecision("reject")} disabled={running}>Reject</button>
              </>
            )}
            {confirming === "approve" && (
              <ConfirmInline question="Approve this request?" yesLabel="Yes, approve"
                disabled={running} onNo={() => setConfirming(null)} onYes={() => decide("APPROVED")} />
            )}
            {confirming === "reject" && (
              <ConfirmInline question="Reject this request?" yesLabel="Yes, reject"
                disabled={running} onNo={() => setConfirming(null)} onYes={() => decide("REJECTED")} />
            )}
          </div>
        </div>
      )}

      <p><Link to="/requests">Back to requests</Link></p>
    </section>
  );
}
