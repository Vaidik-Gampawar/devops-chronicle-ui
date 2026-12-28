const express = require("express");
const router = express.Router();
const settingsController = require("../controllers/settingsController");
const { protect } = require("../middleware/authMiddleware");

// Get all settings or a specific module (publicly readable for UI render)
router.get("/", protect, settingsController.getSettingsModule);
router.get("/:module", protect, settingsController.getSettingsModule);

// Change Admin Password (Strictly Protected)
router.put("/change-password", protect, settingsController.changePassword);

// Update a specific settings module (Strictly Protected)
router.put("/:module", protect, settingsController.updateSettingsModule);

module.exports = router;
