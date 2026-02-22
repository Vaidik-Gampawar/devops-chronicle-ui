const mongoose = require('mongoose');

const SettingsSchema = new mongoose.Schema({
  security: {
    // Note: Admin password hash is strictly handled separately, but we could store it here too if desired.
    // For now, we will store the hash here to allow dynamic changes without changing .env
    adminPasswordHash: { type: String }, 
    sessionTimeout: { type: Number, default: 24 } // in hours
  },
  blog: {
    postsPerPage: { type: Number, default: 10 },
    commentsEnabled: { type: Boolean, default: true },
    defaultPostStatus: { type: String, enum: ["draft", "published"], default: "draft" },
    showReadingTime: { type: Boolean, default: true }
  },
  media: {
    maxUploadSizeMB: { type: Number, default: 5 },
    allowedFileTypes: [{ type: String, default: ["image/jpeg", "image/png", "image/gif"] }],
    storageProvider: { type: String, default: "local" },
    autoCompressImages: { type: Boolean, default: true }
  },
  analytics: {
    analyticsEnabled: { type: Boolean, default: false },
    trackingId: { type: String, default: "" }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Settings', SettingsSchema);
