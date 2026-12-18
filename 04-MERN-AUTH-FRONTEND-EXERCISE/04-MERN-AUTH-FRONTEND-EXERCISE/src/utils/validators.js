// Pure functions: return an error message, or undefined when the value is fine.

export const NETWORK_ERROR = "Cannot reach the server. Please try again.";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateName(value) {
  if (!String(value ?? "").trim()) return "Name is required.";
}

export function validateEmail(value) {
  const v = String(value ?? "").trim();
  if (!v) return "Email is required.";
  if (!EMAIL_RE.test(v)) return "Enter a valid email address.";
}

// Register-time password rules (same as backend).
export function validatePassword(value) {
  const v = String(value ?? "");
  if (!v) return "Password is required.";
  const problems = [];
  if (v.length < 8) problems.push("at least 8 characters");
  if (!/[A-Z]/.test(v)) problems.push("an uppercase letter");
  if (!/[a-z]/.test(v)) problems.push("a lowercase letter");
  if (!/[^A-Za-z0-9]/.test(v)) problems.push("a special character");
  if (problems.length) return `Password needs ${problems.join(", ")}.`;
}

// Login only needs the field to be present.
export function validateLoginPassword(value) {
  if (!String(value ?? "")) return "Password is required.";
}

export function validateAge(value) {
  const v = String(value ?? "").trim();
  if (!v) return "Age is required.";
  const n = Number(v);
  if (!Number.isInteger(n)) return "Age must be a whole number.";
  if (n < 18) return "Age must be 18 or above.";
}

// Turn a failed axios call into one friendly message plus optional detail list.
export function parseApiError(error) {
  if (!error.response) return { message: NETWORK_ERROR, errors: [] };
  const data = error.response.data || {};
  const raw = Array.isArray(data.errors) ? data.errors : [];
  const errors = raw.map((e) =>
    typeof e === "string" ? e : e?.message || e?.msg || JSON.stringify(e)
  );
  return {
    message: data.message || "Something went wrong. Please try again.",
    errors,
    status: error.response.status,
  };
}
