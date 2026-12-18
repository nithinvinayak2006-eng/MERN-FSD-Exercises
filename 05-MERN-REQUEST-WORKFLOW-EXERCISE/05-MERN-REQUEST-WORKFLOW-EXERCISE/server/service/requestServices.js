const Request = require("../model/requestSchema");
const ApiError = require("../utils/ApiError");
const { toValidationError } = require("../utils/validation");

const EDITABLE = ["loanType", "amount", "tenureMonths", "purpose"];
const OWNER_ONLY_MSG =
  "Access denied: only the owner can edit, submit, cancel or discard this request";

// Soft delete lives in ONE place: every query starts from this filter.
const notDeleted = { isDeleted: { $ne: true } };

const populateFull = (query) =>
  query.populate("user", "name email role").populate("reviewedBy", "name email");

const pick = (body, keys) => {
  const out = {};
  keys.forEach((k) => {
    if (body && body[k] !== undefined) out[k] = body[k];
  });
  return out;
};

const saveOrValidationError = async (doc) => {
  try {
    await doc.save();
  } catch (err) {
    throw toValidationError(err);
  }
};

const fetchOne = async (id) => populateFull(Request.findOne({ _id: id, ...notDeleted }));

/*
 * Order of checks (3, 4, 5): valid id -> exists and not discarded -> visible.
 * An ADMIN can never see a DRAFT, so it is treated like a missing request.
 * Returns the (unpopulated) document.
 */
const loadVisible = async (id, viewer) => {
  if (!/^[a-f\d]{24}$/i.test(String(id))) throw new ApiError(400, "Invalid request id");
  const doc = await Request.findOne({ _id: id, ...notDeleted });
  if (!doc) throw new ApiError(404, "Request not found");
  if (viewer.role === "ADMIN" && doc.status === "DRAFT") {
    throw new ApiError(404, "Request not found");
  }
  return doc;
};

// Step 6 for owner-only actions (an ADMIN gets 403 here too).
const assertOwner = (doc, viewer) => {
  if (!doc.user.equals(viewer._id)) throw new ApiError(403, OWNER_ONLY_MSG);
};

// Step 7: state guard.
const assertStatus = (doc, status, message) => {
  if (doc.status !== status) throw new ApiError(409, message);
};

// ---------- create / read ----------

const createDraft = async (body, user) => {
  // user and status come from the server; extra body keys are ignored.
  const doc = new Request({ ...pick(body, EDITABLE), user: user._id, status: "DRAFT" });
  await saveOrValidationError(doc);
  return fetchOne(doc._id);
};

const listMine = (user) =>
  populateFull(Request.find({ ...notDeleted, user: user._id }).sort({ createdAt: -1 }));

const listAll = () =>
  populateFull(Request.find({ ...notDeleted, status: { $ne: "DRAFT" } }).sort({ createdAt: -1 }));

const getOne = async (id, viewer) => {
  const doc = await loadVisible(id, viewer);
  if (viewer.role === "USER" && !doc.user.equals(viewer._id)) {
    throw new ApiError(403, "Access denied: you can only access your own requests");
  }
  return fetchOne(doc._id);
};

// ---------- owner actions ----------

const editDraft = async (id, body, viewer) => {
  const doc = await loadVisible(id, viewer);
  assertOwner(doc, viewer);
  assertStatus(doc, "DRAFT", "Only DRAFT requests can be edited");

  const keys = Object.keys(body || {});
  if (keys.length === 0) throw new ApiError(400, "No fields provided to update");
  if (keys.some((k) => !EDITABLE.includes(k))) {
    throw new ApiError(400, "Only loanType, amount, tenureMonths and purpose can be edited");
  }
  keys.forEach((k) => doc.set(k, body[k]));
  await saveOrValidationError(doc);
  return fetchOne(doc._id);
};

const submitDraft = async (id, viewer) => {
  const doc = await loadVisible(id, viewer);
  assertOwner(doc, viewer);
  assertStatus(doc, "DRAFT", "Only DRAFT requests can be submitted");
  doc.status = "PENDING";
  doc.submittedAt = new Date();
  await saveOrValidationError(doc);
  return fetchOne(doc._id);
};

// Soft delete: an update, never deleteOne.
const discardDraft = async (id, viewer) => {
  const doc = await loadVisible(id, viewer);
  assertOwner(doc, viewer);
  assertStatus(doc, "DRAFT", "Only DRAFT requests can be discarded");
  doc.isDeleted = true;
  doc.deletedAt = new Date();
  await doc.save();
};

const cancelRequest = async (id, viewer) => {
  const doc = await loadVisible(id, viewer);
  assertOwner(doc, viewer);
  assertStatus(doc, "PENDING", "Only PENDING requests can be cancelled");
  doc.status = "CANCELLED";
  await doc.save();
  return fetchOne(doc._id);
};

// ---------- ADMIN decision ----------

const decide = async (id, body, admin) => {
  const doc = await loadVisible(id, admin);
  assertStatus(doc, "PENDING", "Only PENDING requests can be approved or rejected");

  const { status } = body || {};
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw new ApiError(400, "Status must be APPROVED or REJECTED");
  }
  const remarks =
    body.remarks === undefined || body.remarks === null ? "" : String(body.remarks).trim();
  if (status === "REJECTED" && !remarks) {
    throw new ApiError(400, "Remarks are required when rejecting a request");
  }

  doc.status = status;
  doc.reviewedBy = admin._id;
  doc.reviewedAt = new Date();
  if (remarks) doc.remarks = remarks;
  await saveOrValidationError(doc);
  return fetchOne(doc._id);
};

module.exports = {
  createDraft,
  listMine,
  listAll,
  getOne,
  editDraft,
  submitDraft,
  discardDraft,
  cancelRequest,
  decide,
};
