const express = require("express");
const router = express.Router();

const {
    superAdminLogin,
    adminSignup,
    adminLogin,
    userSignup,
    userLogin,
} = require("../controllers/authController");
  
//Super Admin
router.post("/super-admin/login", superAdminLogin);

//Org Admin
router.post("/admin/signup", adminSignup);
router.post("/admin/login", adminLogin);

//End User
router.post("/user/signup", userSignup);
router.post("/user/login", userLogin)

module.exports = router;
