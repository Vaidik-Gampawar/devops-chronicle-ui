const express = require('express');
const router = express.Router();
const { login } = require('../controllers/authController');

// Define admin login route
router.post('/login', login);

module.exports = router;
