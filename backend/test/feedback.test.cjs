const { test, mock } = require("node:test");
const assert = require("node:assert/strict");
const Post = require("../models/Post");
const Feedback = require("../models/ArticleFeedback");
const AuthLimit = require("../models/AuthLimit");
const {
  validateFeedback,
  feedbackLimiter,
  submitFeedback,
} = require("../controllers/feedbackController");
const id = "11111111-1111-4111-8111-111111111111";
function response() {
  return {
    statusCode: 200,
    headers: {},
    set(k, v) {
      this.headers[k] = v;
      return this;
    },
    status(s) {
      this.statusCode = s;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}
test("feedback validates primitive values and bounded browser IDs before proceeding", () => {
  for (const body of [
    { clientId: id, value: { $gt: "" } },
    { clientId: { $ne: null }, value: "yes" },
    { clientId: "x".repeat(500), value: "no" },
  ]) {
    const res = response();
    validateFeedback({ params: { slug: "valid-note" }, body }, res, () =>
      assert.fail("Invalid input must stop"),
    );
    assert.equal(res.statusCode, 400);
  }
  let called = false;
  validateFeedback(
    { params: { slug: "valid-note" }, body: { clientId: id, value: "yes" } },
    response(),
    () => {
      called = true;
    },
  );
  assert.equal(called, true);
});
test("feedback refuses drafts and uses the publication filter", async () => {
  let filter;
  const stub = mock.method(Post, "findOne", (value) => {
    filter = value;
    return { select: () => ({ lean: async () => null }) };
  });
  const write = mock.method(Feedback, "findOneAndUpdate", () =>
    assert.fail("No write for an unpublished article"),
  );
  try {
    const res = response();
    await submitFeedback(
      { params: { slug: "draft" }, body: { clientId: id, value: "yes" } },
      res,
    );
    assert.equal(res.statusCode, 404);
    assert.equal(filter.$or[0].status, "published");
  } finally {
    stub.mock.restore();
    write.mock.restore();
  }
});
test("feedback refuses writes if retention index setup fails", async () => {
  const post = mock.method(Post, "findOne", () => ({
    select: () => ({ lean: async () => ({ _id: "507f1f77bcf86cd799439011" }) }),
  }));
  const indexes = mock.method(Feedback, "createIndexes", async () => {
    throw new Error("Index setup failed");
  });
  const write = mock.method(Feedback, "findOneAndUpdate", () =>
    assert.fail("Must not write without retention setup"),
  );
  try {
    const res = response();
    await submitFeedback(
      { params: { slug: "note" }, body: { clientId: id, value: "yes" } },
      res,
    );
    assert.equal(res.statusCode, 503);
  } finally {
    post.mock.restore();
    indexes.mock.restore();
    write.mock.restore();
  }
});
test("changed answers use the same unique record without storing a raw browser ID", async () => {
  const indexes = mock.method(Feedback, "createIndexes", async () => {});
  const limitIndexes = mock.method(AuthLimit, "createIndexes", async () => {});
  const stub = mock.method(Post, "findOne", () => ({
    select: () => ({ lean: async () => ({ _id: "507f1f77bcf86cd799439011" }) }),
  }));
  const writes = [];
  const write = mock.method(Feedback, "findOneAndUpdate", async (...args) => {
    writes.push(args);
  });
  try {
    for (const value of ["yes", "no"]) {
      const res = response();
      await submitFeedback(
        { params: { slug: "note" }, body: { clientId: id, value } },
        res,
      );
      assert.equal(res.statusCode, 200);
      assert.equal(res.body.value, value);
    }
    assert.equal(writes[0][0]._id, writes[1][0]._id);
    assert.equal(writes[0][0]._id.length, 64);
    assert.equal(writes[1][1].$set.value, "no");
    assert.equal(writes[1][2].upsert, true);
    assert.equal(JSON.stringify(writes).includes(id), false);
  } finally {
    stub.mock.restore();
    write.mock.restore();
    indexes.mock.restore();
    limitIndexes.mock.restore();
  }
});
test("feedback rate limits fail closed and return retry guidance", async () => {
  const stub = mock.method(AuthLimit, "findOneAndUpdate", async () => ({
    count: 301,
  }));
  try {
    const res = response();
    await feedbackLimiter({ ip: "127.0.0.1" }, res, () =>
      assert.fail("Over-limit writes must stop"),
    );
    assert.equal(res.statusCode, 429);
    assert.ok(Number(res.headers["Retry-After"]) > 0);
  } finally {
    stub.mock.restore();
  }
  const failure = mock.method(AuthLimit, "findOneAndUpdate", async () => {
    throw new Error("offline");
  });
  try {
    const res = response();
    await feedbackLimiter({ ip: "127.0.0.1" }, res, () =>
      assert.fail("Must stop when limiter is unavailable"),
    );
    assert.equal(res.statusCode, 503);
  } finally {
    failure.mock.restore();
  }
});
test("feedback totals require admin authentication", async () => {
  const express = require("express");
  const app = express();
  app.use("/api/feedback", require("../routes/feedbackRoutes"));
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    const result = await fetch(
      `http://127.0.0.1:${server.address().port}/api/feedback`,
    );
    assert.ok([401, 503].includes(result.status));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
