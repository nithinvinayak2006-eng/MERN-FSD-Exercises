// Inline "Are you sure?" (not window.confirm).
export default function ConfirmInline({ question, yesLabel = "Yes", onYes, onNo, disabled }) {
  return (
    <span className="confirm-inline" role="group" aria-label="Confirm">
      <strong>{question}</strong>
      <button type="button" className="btn btn-danger" onClick={onYes} disabled={disabled}>
        {disabled ? "Working..." : yesLabel}
      </button>
      <button type="button" className="btn" onClick={onNo} disabled={disabled}>
        No
      </button>
    </span>
  );
}
