const { test, mock } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Post = require("../models/Post");
const Revision = require("../models/PostRevision");
const AuthLimit = require("../models/AuthLimit");
const controller = require("../controllers/postController");
const { protect } = require("../middleware/authMiddleware");
const { loginLimiter } = require("../middleware/loginLimiter");
const {
  publishedFilter,
  isPublished,
  cleanPostInput,
  escapeRegex,
} = require("../lib/publication");
const { rss, sitemap, renderPage, postMeta } = require("../lib/seo");
const {
  collectBackup,
  packBackup,
  unpackBackup,
  restoreBackup,
} = require("../lib/backup");
function response() {
  return {
    statusCode: 200,
    headers: {},
    set(key, value) {
      this.headers[key] = value;
      return this;
    },
    status(value) {
      this.statusCode = value;
      return this;
    },
    json(value) {
      this.body = value;
      return this;
    },
  };
}
const now = new Date("2026-06-01T12:00:00Z");
const post = {
  _id: new mongoose.Types.ObjectId(),
  slug: "hello-cloud",
  title: "Cloud <notes> & lessons",
  content: "## Hello\nSome **useful** notes.",
  categories: ["Cloud & Linux"],
  createdAt: new Date("2026-01-01"),
  updatedAt: new Date("2026-02-01"),
  status: "published",
};
test("publication timing hides drafts and future entries, and releases due schedules", () => {
  assert.equal(isPublished({ ...post, status: "draft" }, now), false);
  assert.equal(
    isPublished(
      { ...post, status: "published", publishAt: new Date("2026-07-01") },
      now,
    ),
    false,
  );
  assert.equal(
    isPublished(
      { ...post, status: "scheduled", publishAt: new Date("2026-05-01") },
      now,
    ),
    true,
  );
  assert.equal(isPublished(post, now), true);
  assert.deepEqual(publishedFilter(now).$or[1].publishAt, { $lte: now });
});
test("public queries ignore a caller requesting private drafts and escape search metacharacters", async () => {
  let query;
  const stub = mock.method(Post, "find", (value) => {
    query = value;
    return { sort: async () => [] };
  });
  const res = response();
  try {
    await controller.getPosts(
      { query: { status: "draft", search: ".*" } },
      res,
    );
    assert.deepEqual(query.$or[0], { status: "published", publishAt: null });
    assert.equal(query.$and[0].$or[0].title.source, "\\.\\*");
    assert.deepEqual(res.body, []);
  } finally {
    stub.mock.restore();
  }
});
test("slug reads use the same publication filter and never increment views", async () => {
  let filter;
  const stub = mock.method(Post, "findOne", async (value) => {
    filter = value;
    return null;
  });
  const res = response();
  try {
    await controller.getPostBySlug({ params: { slug: "private-draft" } }, res);
    assert.equal(filter.slug, "private-draft");
    assert.deepEqual(filter.$or[0], { status: "published", publishAt: null });
    assert.equal(res.statusCode, 404);
  } finally {
    stub.mock.restore();
  }
});
test("updates whitelist content fields and reject incomplete schedules", () => {
  assert.deepEqual(
    cleanPostInput({
      title: "Note",
      views: 999,
      __v: 5,
      _id: "other",
      admin: true,
    }),
    { title: "Note" },
  );
  assert.throws(
    () => cleanPostInput({ status: "scheduled", publishAt: "" }),
    /publish date/,
  );
  assert.equal(new RegExp(escapeRegex("a+b")).test("aaab"), false);
});
test("stale editor versions cannot overwrite a newer post", async () => {
  const stub = mock.method(Post, "findById", async () => ({ ...post, __v: 2 }));
  const revision = mock.method(Revision, "create", async () =>
    assert.fail("Must not create revision on conflict"),
  );
  const res = response();
  try {
    await controller.updatePost(
      {
        params: { id: post._id.toString() },
        body: { version: 1, title: "Old version" },
      },
      res,
    );
    assert.equal(res.statusCode, 409);
    assert.equal(revision.mock.callCount(), 0);
  } finally {
    stub.mock.restore();
    revision.mock.restore();
  }
});
test("admin authentication fails closed when no secret is configured", () => {
  const old = process.env.JWT_SECRET;
  delete process.env.JWT_SECRET;
  const res = response();
  try {
    protect({ headers: { authorization: "Bearer anything" } }, res, () =>
      assert.fail("Must reject"),
    );
    assert.equal(res.statusCode, 503);
  } finally {
    if (old !== undefined) process.env.JWT_SECRET = old;
  }
});
test("valid admin JWTs work and expired JWTs fail", () => {
  const old = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-secret-used-only-for-functional-tests";
  try {
    const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, {
      expiresIn: "5m",
    });
    let next = false;
    protect(
      { headers: { authorization: `Bearer ${token}` } },
      response(),
      () => {
        next = true;
      },
    );
    assert.equal(next, true);
    const expired = jwt.sign({ role: "admin", exp: 1 }, process.env.JWT_SECRET);
    const res = response();
    protect({ headers: { authorization: `Bearer ${expired}` } }, res, () =>
      assert.fail("Expired token"),
    );
    assert.equal(res.statusCode, 401);
  } finally {
    if (old === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = old;
  }
});
test("MongoDB-backed rate limits persist across separate middleware calls", async () => {
  const counts = new Map();
  const stub = mock.method(AuthLimit, "findOneAndUpdate", async (filter) => {
    const count = (counts.get(filter._id) || 0) + 1;
    counts.set(filter._id, count);
    return { count };
  });
  try {
    let allowed = 0;
    for (let i = 0; i < 11; i++) {
      const res = response();
      await loginLimiter({ ip: "127.0.0.1", socket: {} }, res, () => {
        allowed++;
      });
      if (i === 10) {
        assert.equal(res.statusCode, 429);
        assert.ok(Number(res.headers["Retry-After"]) > 0);
      }
    }
    assert.equal(allowed, 10);
  } finally {
    stub.mock.restore();
  }
});
test("HTML metadata is unique, canonical, and escapes article text", async () => {
  const template =
    '<html><head><title>Old</title><meta name="description" content="old"></head><body><div id="root"></div></body></html>';
  const html = await renderPage(
    postMeta({ ...post, title: "<script>alert(1)</script>" }),
    template,
  );
  assert.equal((html.match(/<title>/g) || []).length, 1);
  assert.ok(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
  assert.ok(html.includes("application/ld+json"));
  assert.ok(html.includes("— CommitYard</title>"));
  assert.ok(html.includes('property="og:site_name" content="CommitYard"'));
  assert.equal(postMeta(post).title, `${post.title} — CommitYard`);
  assert.ok(
    html.includes("https://devops-chronicle.vercel.app/blog/hello-cloud"),
  );
  assert.equal(html.includes("<script>alert(1)</script>"), false);
  assert.ok(html.includes("\\u003cscript>"));
});
test("RSS and sitemap use canonical URLs and valid XML escaping", () => {
  const feed = rss([post]);
  assert.ok(feed.includes("Cloud &lt;notes&gt; &amp; lessons"));
  assert.ok(feed.includes("<channel><title>CommitYard</title>"));
  assert.ok(feed.includes("<category>Cloud &amp; Linux</category>"));
  assert.ok(feed.includes("/blog/hello-cloud"));
  const map = sitemap([
    { ...post, series: { title: "Cloud notes", slug: "cloud-notes" } },
  ]);
  assert.ok(map.includes("/series/cloud-notes"));
  assert.equal(map.includes("/admin"), false);
  assert.equal(map.includes("/saved"), false);
});
const passphrase = "an-isolated-backup-test-passphrase";
test("encrypted backups round-trip MongoDB IDs and dates and reject a wrong passphrase", async () => {
  const manifest = {
    version: 1,
    database: "test",
    createdAt: now.toISOString(),
    collections: [{ name: "posts", documents: [post], indexes: [] }],
  };
  const archive = await packBackup(manifest, passphrase);
  assert.equal(archive.includes(Buffer.from(post.title)), false);
  const unpacked = await unpackBackup(archive, passphrase);
  assert.equal(
    unpacked.collections[0].documents[0]._id.toString(),
    post._id.toString(),
  );
  assert.ok(unpacked.collections[0].documents[0].createdAt instanceof Date);
  await assert.rejects(
    unpackBackup(archive, "incorrect passphrase"),
    /incorrect or.*damaged/,
  );
  await assert.rejects(unpackBackup(archive.subarray(0, 50), passphrase));
});
test("restore refuses the source database and any non-empty destination before writing", async () => {
  const manifest = {
    database: "test",
    collections: [{ name: "posts", documents: [post], indexes: [] }],
  };
  await assert.rejects(
    restoreBackup({ databaseName: "test" }, manifest),
    /source database/,
  );
  await assert.rejects(
    restoreBackup(
      {
        databaseName: "chronicle_restore_test",
        collection: () => ({
          countDocuments: async () => 1,
          insertMany: () => assert.fail("No write"),
        }),
      },
      manifest,
    ),
    /must be empty/,
  );
});
test("restore recreates indexes and checks restored document counts", async () => {
  const docs = [];
  let indexCount = 0;
  const db = {
    databaseName: "chronicle_restore_test",
    collection: () => ({
      countDocuments: async () => docs.length,
      insertMany: async (rows) => docs.push(...rows),
      createIndexes: async (rows) => {
        indexCount = rows.length;
      },
    }),
  };
  const manifest = {
    database: "test",
    collections: [
      {
        name: "posts",
        documents: [post],
        indexes: [{ key: { slug: 1 }, name: "slug_1", unique: true }],
      },
    ],
  };
  assert.equal(await restoreBackup(db, manifest), 1);
  assert.equal(indexCount, 1);
  assert.equal(docs[0]._id, post._id);
});
test("revision restores preserve the current version and always return a private draft", async () => {
  const revisionId = new mongoose.Types.ObjectId();
  const current = new Post({ ...post, __v: 3, title: "Current content" });
  let update;
  const stubs = [
    mock.method(Post, "findById", async () => current),
    mock.method(Revision, "findOne", async () => ({
      snapshot: { ...post, title: "Earlier content", status: "published" },
    })),
    mock.method(Revision, "create", async (value) => {
      assert.equal(value.snapshot.title, "Current content");
      assert.equal(value.sourceVersion, 3);
    }),
    mock.method(Post, "findOneAndUpdate", async (filter, value) => {
      assert.equal(filter.__v, 3);
      update = value;
      return { ...value.$set, __v: 4 };
    }),
    mock.method(Revision, "find", () => ({
      sort: () => ({ skip: () => ({ select: async () => [] }) }),
    })),
  ];
  try {
    const res = response();
    await controller.restoreRevision(
      {
        params: { id: post._id.toString(), revisionId: revisionId.toString() },
        body: { version: 3 },
      },
      res,
    );
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.title, "Earlier content");
    assert.equal(res.body.status, "draft");
    assert.equal(update.$set.publishAt, null);
    assert.equal(update.$inc.__v, 1);
  } finally {
    for (const stub of stubs) stub.mock.restore();
  }
});

test("paginated summaries clamp the last page, keep publication filters, and omit article bodies", async () => {
  let skip, limit, filter;
  const stubs = [
    mock.method(Post, "countDocuments", async (query) => {
      filter = query;
      return 15;
    }),
    mock.method(Post, "find", () => ({
      sort: () => ({
        skip: (n) => {
          skip = n;
          return {
            limit: (n) => {
              limit = n;
              return { lean: async () => [post] };
            },
          };
        },
      }),
    })),
  ];
  try {
    const res = response();
    await controller.getPosts(
      {
        query: {
          page: "999",
          limit: "9",
          summary: "1",
          category: "Linux",
          search: ".*",
          kind: "project",
          status: "draft",
        },
      },
      res,
    );
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.page, 2);
    assert.equal(res.body.totalPages, 2);
    assert.equal(res.body.total, 15);
    assert.equal(skip, 9);
    assert.equal(limit, 9);
    assert.equal(filter.categories, "Linux");
    assert.equal(filter.kind, "project");
    assert.deepEqual(filter.$or[0], { status: "published", publishAt: null });
    assert.equal(filter.$and[0].$or[0].title.source, "\\.\\*");
    assert.equal(res.body.posts[0].content, "");
    assert.equal(res.body.posts[0].description, "Hello Some useful notes.");
  } finally {
    stubs.forEach((stub) => stub.mock.restore());
  }
});
test("pagination rejects malformed or excessive bounds before querying the database", async () => {
  for (const query of [
    { page: "0" },
    { page: "-1" },
    { limit: "51" },
    { page: "1.5" },
    { page: ["1"] },
    { limit: "0" },
  ]) {
    const res = response();
    await controller.getPosts({ query }, res);
    assert.equal(res.statusCode, 400);
  }
});
