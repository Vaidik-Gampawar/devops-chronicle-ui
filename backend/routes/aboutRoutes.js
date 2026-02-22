const express = require('express');
const router = express.Router();
const { getProfile, updateProfile } = require('../controllers/aboutController');
const { protect } = require('../middleware/authMiddleware');

// Public route to get the profile
router.get('/', getProfile);

// Protected admin route to update the profile
router.put('/', protect, updateProfile);

module.exports = router;
