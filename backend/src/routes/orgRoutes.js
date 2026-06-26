const express = require("express");
const router = express.Router();
const { createOrg, getAllOrgs } = require("../controllers/orgController");
const { verifyToken, requireRole } = require("../middleware/auth");

router.post("/", verifyToken, requireRole("super_admin"), createOrg);
router.get("/", verifyToken, requireRole("super_admin"), getAllOrgs);

module.exports =  router;