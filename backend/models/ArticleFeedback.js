const mongoose = require("mongoose");
const schema = new mongoose.Schema(
  {
    _id: String,
    post: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    value: { type: String, enum: ["yes", "no"], required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
module.exports = mongoose.model("ArticleFeedback", schema);
