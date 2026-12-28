const express = require("express");
const router = express.Router();
const { loginLimiter } = require("../middleware/loginLimiter");
const { login } = require("../controllers/authController");

// Define admin login route
router.post("/login", loginLimiter, login);

module.exports = router;
