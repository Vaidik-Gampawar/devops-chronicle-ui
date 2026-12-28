const mongoose = require("mongoose");
const schema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    sourceVersion: { type: Number, default: 0 },
  },
  { timestamps: true },
);
module.exports = mongoose.model("PostRevision", schema);
