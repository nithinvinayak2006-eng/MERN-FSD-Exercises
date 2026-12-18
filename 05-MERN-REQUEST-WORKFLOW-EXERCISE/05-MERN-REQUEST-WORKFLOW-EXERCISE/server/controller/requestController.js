const asyncHandler = require("../utils/asyncHandler");
const svc = require("../service/requestServices");

const ok = (res, status, message, data, extra = {}) =>
  res.status(status).json({ success: true, message, data, ...extra });

const createDraft = asyncHandler(async (req, res) =>
  ok(res, 201, "Draft created successfully", await svc.createDraft(req.body, req.user))
);

const myRequests = asyncHandler(async (req, res) => {
  const data = await svc.listMine(req.user);
  ok(res, 200, "Requests fetched successfully", data, { count: data.length });
});

const allRequests = asyncHandler(async (req, res) => {
  const data = await svc.listAll();
  ok(res, 200, "Requests fetched successfully", data, { count: data.length });
});

const getRequest = asyncHandler(async (req, res) =>
  ok(res, 200, "Request fetched successfully", await svc.getOne(req.params.id, req.user))
);

const editRequest = asyncHandler(async (req, res) =>
  ok(res, 200, "Draft updated successfully", await svc.editDraft(req.params.id, req.body, req.user))
);

const submitRequest = asyncHandler(async (req, res) =>
  ok(res, 200, "Request submitted successfully", await svc.submitDraft(req.params.id, req.user))
);

const discardRequest = asyncHandler(async (req, res) => {
  await svc.discardDraft(req.params.id, req.user);
  ok(res, 200, "Draft discarded successfully", null);
});

const cancelRequest = asyncHandler(async (req, res) =>
  ok(res, 200, "Request cancelled successfully", await svc.cancelRequest(req.params.id, req.user))
);

const decideRequest = asyncHandler(async (req, res) => {
  const data = await svc.decide(req.params.id, req.body, req.user);
  const word = data.status === "APPROVED" ? "approved" : "rejected";
  ok(res, 200, `Request ${word} successfully`, data);
});

module.exports = {
  createDraft,
  myRequests,
  allRequests,
  getRequest,
  editRequest,
  submitRequest,
  discardRequest,
  cancelRequest,
  decideRequest,
};
