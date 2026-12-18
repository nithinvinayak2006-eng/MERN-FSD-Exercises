// DRAFT blue, PENDING amber, APPROVED green, REJECTED red, CANCELLED grey.
export default function StatusBadge({ status }) {
  return <span className={`badge badge-${(status || "").toLowerCase()}`}>{status}</span>;
}
