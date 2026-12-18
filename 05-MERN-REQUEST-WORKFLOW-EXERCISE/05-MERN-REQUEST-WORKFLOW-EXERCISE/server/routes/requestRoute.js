const express = require("express");
const c = require("../controller/requestController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect); // step 1: 401 for everything below

router.post("/", authorize("USER"), c.createDraft);
router.get("/my", authorize("USER"), c.myRequests); // must be before /:id
router.get("/", authorize("ADMIN"), c.allRequests);

router.get("/:id", c.getRequest);
router.patch("/:id/submit", c.submitRequest);
router.patch("/:id/cancel", c.cancelRequest);
router.patch("/:id/status", authorize("ADMIN"), c.decideRequest);
router.patch("/:id", c.editRequest);
router.delete("/:id", c.discardRequest);

module.exports = router;
