const Settings = require('../models/Settings');
const bcrypt = require('bcryptjs');

// Helper to ensure we always have exactly one settings doc
const getOrCreateSettings = async () => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = new Settings();
    await settings.save();
  }
  return settings;
};

// GET /api/settings/:module
exports.getSettingsModule = async (req, res) => {
  try {
    const { module } = req.params;
    const settings = await getOrCreateSettings();

    // If a specific module is requested, return just that part (ensure object shape)
    if (module) {
      const rawModule = settings[module];
      const moduleData = rawModule && typeof rawModule === 'object' && typeof rawModule.toObject === 'function'
        ? rawModule.toObject()
        : (rawModule || {});
      
      if (module === 'security') {
        delete moduleData.adminPasswordHash;
      }
      return res.status(200).json(moduleData);
    }

    // Otherwise return entire settings object (be careful to remove secure data)
    const allSettings = settings.toObject();
    if (allSettings.security) {
        delete allSettings.security.adminPasswordHash;
    }
    res.status(200).json(allSettings);
  } catch (error) {
    res.status(500).json({ message: "Error fetching settings", error: error.message });
  }
};

// PUT /api/settings/:module
exports.updateSettingsModule = async (req, res) => {
  try {
    const { module } = req.params;
    const updateData = req.body;
    
    // We cannot update modules that don't exist in our schema natively
    const validModules = ['security', 'blog', 'media', 'analytics'];
    if (!validModules.includes(module)) {
      return res.status(400).json({ message: "Invalid settings module" });
    }

    let settings = await getOrCreateSettings();

    // Avoid accidental password overwrites via generic PUT
    if (module === 'security' && updateData.adminPasswordHash) {
        delete updateData.adminPasswordHash;
    }

    const existingModule = settings[module] && typeof settings[module] === 'object' && typeof settings[module].toObject === 'function'
      ? settings[module].toObject()
      : (settings[module] || {});
    settings[module] = { ...existingModule, ...updateData };
    await settings.save();

    const responseData = settings[module] && typeof settings[module] === 'object' && typeof settings[module].toObject === 'function'
      ? settings[module].toObject()
      : settings[module];
    if (module === 'security') delete responseData.adminPasswordHash;

    res.status(200).json(responseData);
  } catch (error) {
    res.status(400).json({ message: "Update failed", error: error.message });
  }
};

// PUT /api/settings/change-password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Both current and new passwords are required" });
    }

    let settings = await getOrCreateSettings();

    // Verify current password. Fallback to .env ADMIN_PASSWORD if no hash exists yet
    const isEnvMatch = currentPassword === process.env.ADMIN_PASSWORD;
    const isHashMatch = settings.security && settings.security.adminPasswordHash ? 
      await bcrypt.compare(currentPassword, settings.security.adminPasswordHash) : false;

    if (!isEnvMatch && !isHashMatch) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Ensure security object exists before setting the hash
    if (!settings.security) {
        settings.security = {};
    }

    // Save
    settings.security.adminPasswordHash = hashedPassword;
    await settings.save();

    res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to change password", error: error.message });
  }
};
