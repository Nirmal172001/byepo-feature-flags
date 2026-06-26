const express = require("express");
const router = express.Router();
const {
  getFlags,
  createFlag,
  updateFlag,
  deleteFlag,
  checkFlag,
} = require("../controllers/flagController");
const { verifyToken, requireRole } = require("../middleware/auth");

// Org Admin routes
router.get("/", verifyToken, requireRole("org_admin"), getFlags);
router.post("/", verifyToken, requireRole("org_admin"), createFlag);
router.patch("/:id", verifyToken, requireRole("org_admin"), updateFlag);
router.delete("/:id", verifyToken, requireRole("org_admin"), deleteFlag);

// End User route
router.post("/check", verifyToken, requireRole("end_user"), checkFlag);

module.exports = router;