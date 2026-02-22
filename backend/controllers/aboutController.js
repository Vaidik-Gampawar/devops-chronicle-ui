const AboutProfile = require('../models/AboutProfile');

// Get the about profile (always returns the first document)
exports.getProfile = async (req, res) => {
  try {
    let profile = await AboutProfile.findOne();
    
    // Return empty placeholders if nothing exists yet
    if (!profile) {
      return res.status(200).json({
        name: "Your Name",
        role: "Your Role",
        bio: "Your biography goes here...",
        profileImage: "",
        socials: { github: "", twitter: "", linkedin: "", email: "" },
        skills: [],
        journey: []
      });
    }

    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update the about profile (creates it if it doesn't exist)
exports.updateProfile = async (req, res) => {
  try {
    const updateData = req.body;
    
    // Find the first (and only) profile
    let profile = await AboutProfile.findOne();

    if (!profile) {
      profile = new AboutProfile(updateData);
      await profile.save();
      return res.status(201).json(profile);
    }

    // Update existing
    profile = await AboutProfile.findOneAndUpdate({}, updateData, { new: true, runValidators: true });
    
    res.status(200).json(profile);
  } catch (error) {
    res.status(400).json({ message: "Update failed", error: error.message });
  }
};
