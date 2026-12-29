const { publishedFilter, escapeRegex } = require("./publication");
function positiveInteger(value, fallback, max) {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^\d+$/.test(value))
    throw new Error("Invalid pagination.");
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > max)
    throw new Error("Invalid pagination.");
  return parsed;
}
function listOptions(params) {
  const query = publishedFilter();
  if (typeof params.category === "string" && params.category)
    query.categories = params.category;
  if (typeof params.search === "string" && params.search.trim()) {
    const term = new RegExp(
      escapeRegex(params.search.trim().slice(0, 200)),
      "i",
    );
    query.$and = [
      {
        $or: ["title", "description", "content", "tags", "categories"].map(
          (key) => ({ [key]: term }),
        ),
      },
    ];
  }
  if (["article", "project"].includes(params.kind)) query.kind = params.kind;
  const paginated = params.page !== undefined || params.limit !== undefined;
  return {
    query,
    paginated,
    page: positiveInteger(params.page, 1, 100000),
    limit: positiveInteger(params.limit, 9, 50),
    summary: params.summary === "1",
  };
}
function summarizePost(post) {
  const description =
    post.description ||
    String(post.content || "")
      .replace(/```[\s\S]*?```/g, "")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[#*`>_~]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 160);
  const { content: _content, caseStudy, ...metadata } = post;
  return {
    ...metadata,
    content: "",
    description,
    ...(caseStudy
      ? {
          caseStudy: {
            repositoryUrl: caseStudy.repositoryUrl,
            demoUrl: caseStudy.demoUrl,
            architectureImage: caseStudy.architectureImage,
          },
        }
      : {}),
  };
}
module.exports = { listOptions, summarizePost };
