// Client-side validation that mirrors the server. Each function returns an array of error messages.
export const LOAN_TYPES = ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"];

export function validateRequestForm({ loanType, amount, tenureMonths, purpose }) {
  const errors = [];

  if (!loanType) errors.push("Loan type is required");
  else if (!LOAN_TYPES.includes(loanType)) errors.push("Loan type must be HOME, PERSONAL, EDUCATION or VEHICLE");

  const amt = Number(amount);
  if (amount === "" || amount === undefined || amount === null) errors.push("Amount is required");
  else if (!Number.isFinite(amt)) errors.push("Amount must be a number");
  else if (amt < 10000 || amt > 10000000) errors.push("Amount must be between 10,000 and 10,000,000");

  const ten = Number(tenureMonths);
  if (tenureMonths === "" || tenureMonths === undefined || tenureMonths === null) errors.push("Tenure is required");
  else if (!Number.isFinite(ten) || !Number.isInteger(ten)) errors.push("Tenure must be a whole number of months");
  else if (ten < 6 || ten > 360) errors.push("Tenure must be between 6 and 360 months");

  const p = (purpose || "").trim();
  if (!p) errors.push("Purpose is required");
  else if (p.length < 10 || p.length > 200) errors.push("Purpose must be 10 to 200 characters");

  return errors;
}

export function validateRemarks(remarks, { required }) {
  const r = (remarks || "").trim();
  if (required && !r) return ["Remarks are required when rejecting a request"];
  if (r.length > 300) return ["Remarks must be at most 300 characters"];
  return [];
}

export function validateRegister({ name, email, password, age }) {
  const errors = [];
  if (!name || name.trim().length < 2) errors.push("Name must be at least 2 characters");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) errors.push("Email is not valid");
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9\s]).{8,}$/.test(password || "")) {
    errors.push("Password must be at least 8 characters with an uppercase letter, a lowercase letter and a special character");
  }
  const a = Number(age);
  if (!Number.isInteger(a) || a < 18) errors.push("Age must be a whole number, 18 or above");
  return errors;
}

export function validateLogin({ email, password }) {
  const errors = [];
  if (!email) errors.push("Email is required");
  if (!password) errors.push("Password is required");
  return errors;
}

export const formatDate = (d) => (d ? new Date(d).toLocaleString() : "-");
export const formatAmount = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
