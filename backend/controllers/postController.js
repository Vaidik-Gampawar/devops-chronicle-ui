const mongoose = require("mongoose");
const Post = require("../models/Post");
const Revision = require("../models/PostRevision");
const { publishedFilter, cleanPostInput } = require("../lib/publication");
const { listOptions, summarizePost } = require("../lib/post-list");
const validId = (value) =>
  typeof value === "string" && mongoose.isValidObjectId(value);
function errorResponse(res, error) {
  if (error.code === 11000)
    return res
      .status(409)
      .json({ message: "That URL slug is already in use." });
  if (error.name === "ValidationError" || error.name === "CastError")
    return res
      .status(400)
      .json({ message: "Check the post fields and try again." });
  console.error("Post operation failed", { errorName: error.name });
  return res
    .status(500)
    .json({ message: "The post could not be saved. Please try again." });
}
exports.getPosts = async (req, res) => {
  try {
    const options = listOptions(req.query);
    res.set("Cache-Control", "no-store");
    if (!options.paginated) {
      const posts = await Post.find(options.query).sort({ createdAt: -1 });
      return res.json(
        options.summary
          ? posts.map((post) => summarizePost(post.toObject()))
          : posts,
      );
    }
    const total = await Post.countDocuments(options.query);
    const totalPages = Math.max(1, Math.ceil(total / options.limit));
    const page = Math.min(options.page, totalPages);
    const posts = await Post.find(options.query)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * options.limit)
      .limit(options.limit)
      .lean();
    return res.json({
      posts: options.summary ? posts.map(summarizePost) : posts,
      page,
      limit: options.limit,
      total,
      totalPages,
    });
  } catch (error) {
    if (error.message === "Invalid pagination.")
      return res
        .status(400)
        .json({ message: "Use a positive page and a limit between 1 and 50." });
    errorResponse(res, error);
  }
};
exports.getAdminPosts = async (req, res) => {
  try {
    res.json(await Post.find({}).sort({ updatedAt: -1 }));
  } catch (error) {
    errorResponse(res, error);
  }
};
exports.getPostBySlug = async (req, res) => {
  try {
    const post = await Post.findOne({
      slug: req.params.slug,
      ...publishedFilter(),
    });
    if (!post) return res.status(404).json({ message: "Post not found." });
    res.set("Cache-Control", "no-store");
    res.json(post);
  } catch (error) {
    errorResponse(res, error);
  }
};
exports.createPost = async (req, res) => {
  try {
    const payload = cleanPostInput(req.body);
    if (
      payload.status === "scheduled" &&
      new Date(payload.publishAt) <= new Date()
    )
      return res
        .status(400)
        .json({ message: "Choose a future publishing time." });
    const post = await Post.create(payload);
    res.status(201).json(post);
  } catch (error) {
    if (/publish date/.test(error.message))
      return res.status(400).json({ message: error.message });
    errorResponse(res, error);
  }
};
async function updateWithRevision(req, res, payload) {
  if (!validId(req.params.id))
    return res.status(400).json({ message: "Invalid post ID." });
  const current = await Post.findById(req.params.id);
  if (!current) return res.status(404).json({ message: "Post not found." });
  if (
    !Number.isInteger(req.body.version) ||
    req.body.version !== (current.__v || 0)
  )
    return res.status(409).json({
      message:
        "This post changed in another session. Refresh before saving so no work is overwritten.",
    });
  if (
    payload.status === "scheduled" &&
    new Date(payload.publishAt) <= new Date()
  )
    return res
      .status(400)
      .json({ message: "Choose a future publishing time, or publish now." });
  await new Post({ ...current.toObject(), ...payload }).validate();
  await Revision.create({
    postId: current._id,
    snapshot: cleanPostInput(current.toObject()),
    sourceVersion: current.__v || 0,
  });
  const post = await Post.findOneAndUpdate(
    { _id: current._id, __v: req.body.version },
    { $set: payload, $inc: { __v: 1 } },
    { new: true, runValidators: true },
  );
  if (!post)
    return res.status(409).json({
      message: "Another session saved this post first. Refresh and try again.",
    });
  const old = await Revision.find({ postId: current._id })
    .sort({ createdAt: -1, _id: -1 })
    .skip(20)
    .select("_id");
  if (old.length)
    await Revision.deleteMany({ _id: { $in: old.map((x) => x._id) } });
  return res.json(post);
}
exports.updatePost = async (req, res) => {
  try {
    return await updateWithRevision(req, res, cleanPostInput(req.body));
  } catch (error) {
    if (/publish date/.test(error.message))
      return res.status(400).json({ message: error.message });
    return errorResponse(res, error);
  }
};
exports.getRevisions = async (req, res) => {
  if (!validId(req.params.id))
    return res.status(400).json({ message: "Invalid post ID." });
  try {
    res.json(
      await Revision.find({ postId: req.params.id })
        .sort({ createdAt: -1, _id: -1 })
        .limit(20),
    );
  } catch (error) {
    errorResponse(res, error);
  }
};
exports.restoreRevision = async (req, res) => {
  if (!validId(req.params.id) || !validId(req.params.revisionId))
    return res.status(400).json({ message: "Invalid revision ID." });
  try {
    const revision = await Revision.findOne({
      _id: req.params.revisionId,
      postId: req.params.id,
    });
    if (!revision)
      return res.status(404).json({ message: "Revision not found." });
    // Restores are drafts so old content cannot be published accidentally.
    return await updateWithRevision(req, res, {
      ...cleanPostInput(revision.snapshot),
      status: "draft",
      publishAt: null,
    });
  } catch (error) {
    errorResponse(res, error);
  }
};
exports.deletePost = async (req, res) => {
  if (!validId(req.params.id))
    return res.status(400).json({ message: "Invalid post ID." });
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });
    await Revision.deleteMany({ postId: req.params.id });
    res.json({ message: "Post removed." });
  } catch (error) {
    errorResponse(res, error);
  }
};
exports.getStats = async (req, res) => {
  try {
    const [totalPosts, publishedPosts, drafts, scheduled] = await Promise.all([
      Post.countDocuments({}),
      Post.countDocuments(publishedFilter()),
      Post.countDocuments({ status: "draft" }),
      Post.countDocuments({
        status: "scheduled",
        publishAt: { $gt: new Date() },
      }),
    ]);
    res.json({ totalPosts, publishedPosts, drafts, scheduled });
  } catch (error) {
    errorResponse(res, error);
  }
};
