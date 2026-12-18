// type: "success" | "error" | "info". errors: list shown under the message (400).
export default function Message({ type = "info", text, errors = [] }) {
  if (!text) return null;
  return (
    <div className={`message message-${type}`} role={type === "error" ? "alert" : "status"}>
      <div>{text}</div>
      {errors.length > 0 && (
        <ul>
          {errors.map((e, i) => (
            <li key={i}>{e}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
