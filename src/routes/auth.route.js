const express = require("express");
const router = express.Router();
const authControl = require("../controller/auth.controller");

// register
router.post("/register", authControl.userRegister);
// login
router.post("/login", authControl.userLogin);

module.exports = router;
