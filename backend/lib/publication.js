function publishedFilter(now = new Date()) {
  return {
    $or: [
      { status: "published", publishAt: null },
      { status: { $in: ["published", "scheduled"] }, publishAt: { $lte: now } },
    ],
  };
}
function isPublished(post, now = new Date()) {
  return (
    (post.status === "published" && !post.publishAt) ||
    (["published", "scheduled"].includes(post.status) &&
      !!post.publishAt &&
      new Date(post.publishAt) <= now)
  );
}
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function cleanPostInput(input) {
  const fields = [
    "title",
    "slug",
    "content",
    "description",
    "categories",
    "tags",
    "featuredImage",
    "status",
    "publishAt",
    "kind",
    "series",
    "caseStudy",
    "readTime",
  ];
  const result = {};
  for (const key of fields)
    if (Object.hasOwn(input, key)) result[key] = input[key];
  if (result.publishAt === "") result.publishAt = null;
  if (
    result.status === "scheduled" &&
    (!result.publishAt ||
      !Number.isFinite(new Date(result.publishAt).getTime()))
  )
    throw new Error("A valid publish date is required for scheduled posts.");
  return result;
}
module.exports = { publishedFilter, isPublished, escapeRegex, cleanPostInput };
