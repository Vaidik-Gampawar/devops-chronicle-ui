const mongoose = require("mongoose");

const PostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please add a title"],
      trim: true,
    },
    slug: {
      // e.g. "my-first-post"
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    content: {
      // Markdown or HTML payload
      type: String,
      required: [true, "Please add some content"],
    },
    categories: {
      type: [String],
      validate: {
        validator: function (v) {
          return v && v.length > 0;
        },
        message: "Please select at least one category",
      },
      required: [true, "Categories are required"],
    },
    tags: {
      // Array of string labels e.g. ["docker", "networking"]
      type: [String],
      default: [],
    },
    featuredImage: {
      // Path to the multer-uploaded image
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["draft", "published", "scheduled"],
      default: "draft",
    },
    description: { type: String, default: "", maxlength: 320 },
    publishAt: { type: Date, default: null, index: true },
    kind: {
      type: String,
      enum: ["article", "project"],
      default: "article",
      index: true,
    },
    series: {
      title: { type: String, default: "", maxlength: 120 },
      slug: { type: String, default: "", trim: true, match: /^[a-z0-9-]*$/ },
      order: { type: Number, default: 1, min: 1 },
    },
    caseStudy: {
      repositoryUrl: { type: String, default: "" },
      demoUrl: { type: String, default: "" },
      architectureImage: { type: String, default: "" },
      architecture: { type: String, default: "" },
      deployment: { type: String, default: "" },
      challenges: { type: String, default: "" },
      lessons: { type: String, default: "" },
      outcomes: { type: String, default: "" },
    },
    views: {
      type: Number,
      default: 0,
    },
    readTime: {
      // e.g., "5 min read"
      type: String,
      default: "3 min read",
    },
  },
  {
    timestamps: true, // adds createdAt, updatedAt
  },
);

PostSchema.index({ status: 1, publishAt: 1, createdAt: -1 });
module.exports = mongoose.model("Post", PostSchema);
