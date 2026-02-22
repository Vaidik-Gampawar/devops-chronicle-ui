const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Settings = require('../models/Settings');

exports.login = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: "Password is required" });
    }

    // Try to get the hashed password from settings
    const settings = await Settings.findOne();
    const hasDbPassword = settings && settings.security && settings.security.adminPasswordHash;
    
    let isMatch = false;

    if (hasDbPassword) {
      // Check against DB hash
      isMatch = await bcrypt.compare(password, settings.security.adminPasswordHash);
    } else {
      // Fallback against the secure environment variable Admin Password
      isMatch = password === process.env.ADMIN_PASSWORD;
    }

    if (isMatch) {
      // Generate JWT expiring in 24 hours
      const token = jwt.sign(
        { role: 'admin' },
        process.env.JWT_SECRET || 'fallback_secret_key',
        { expiresIn: '24h' }
      );
      
      return res.status(200).json({ token });
    }

    return res.status(401).json({ message: "Invalid password" });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ message: "Server error during login" });
  }
};
