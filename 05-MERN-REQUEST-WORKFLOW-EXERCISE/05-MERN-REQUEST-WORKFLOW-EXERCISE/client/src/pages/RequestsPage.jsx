import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { getAllRequestsApi, getMyRequestsApi } from "../api/requestApi";
import { parseError } from "../api/axiosClient";
import { formatAmount, formatDate } from "../utils/validators";
import StatusBadge from "../components/StatusBadge";
import Message from "../components/Message";
import Loading from "../components/Loading";

const USER_FILTERS = ["ALL", "DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];
const ADMIN_FILTERS = ["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];

export default function RequestsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user.role === "ADMIN";

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [note] = useState(location.state?.message || "");

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await (isAdmin ? getAllRequestsApi() : getMyRequestsApi());
      setRequests(res.data.data);
    } catch (err) {
      setError(parseError(err));
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const filters = isAdmin ? ADMIN_FILTERS : USER_FILTERS;
  const visible = filter === "ALL" ? requests : requests.filter((r) => r.status === filter);

  return (
    <section className="card">
      <div className="row-between">
        <h1>{isAdmin ? "All requests" : "My requests"}</h1>
        {!isAdmin && <Link className="btn btn-primary" to="/requests/new">New request</Link>}
      </div>

      <Message type="success" text={note} />

      <label className="inline-label">
        Status
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          {filters.map((f) => (
            <option key={f} value={f}>{f === "ALL" ? "All" : f}</option>
          ))}
        </select>
      </label>

      {loading && <Loading text="Loading requests..." />}
      {error && (
        <>
          <Message type="error" text={error.message} errors={error.errors} />
          <button className="btn" onClick={fetchRequests}>Try again</button>
        </>
      )}

      {!loading && !error && visible.length === 0 && <p>No requests yet.</p>}

      {!loading && !error && visible.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {isAdmin && <th>Requester</th>}
                <th>Loan type</th>
                <th>Amount</th>
                <th>Tenure</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r._id} className="clickable" tabIndex={0}
                    onClick={() => navigate(`/requests/${r._id}`)}
                    onKeyDown={(e) => e.key === "Enter" && navigate(`/requests/${r._id}`)}>
                  {isAdmin && (
                    <td>{r.user?.name}<br /><small>{r.user?.email}</small></td>
                  )}
                  <td>{r.loanType}</td>
                  <td>{formatAmount(r.amount)}</td>
                  <td>{r.tenureMonths} months</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>{formatDate(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
