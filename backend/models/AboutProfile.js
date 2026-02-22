const mongoose = require("mongoose");

const AboutProfileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    role: { type: String, required: true },
    bio: { type: String, required: true },
    profileImage: { type: String },
    socials: {
      github: { type: String },
      twitter: { type: String },
      linkedin: { type: String },
      email: { type: String },
    },
    skills: [
      {
        name: { type: String, required: true },
        percentage: { type: Number, required: true, min: 0, max: 100 },
      },
    ],
    journey: [
      {
        date: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String, required: true },
      },
    ],
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("AboutProfile", AboutProfileSchema);
