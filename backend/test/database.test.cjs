const { test, mock } = require("node:test");
const assert = require("node:assert/strict");
const { createDatabaseConnector } = require("../lib/database");
const {
  createDatabaseMiddleware,
} = require("../middleware/databaseMiddleware");

function fakeDriver(connect) {
  return { connection: { readyState: 0 }, connect };
}

test("concurrent cold requests share a single connection attempt", async () => {
  let finish;
  let calls = 0;
  const driver = fakeDriver(() => {
    calls++;
    return new Promise((resolve) => {
      finish = resolve;
    });
  });
  const connect = createDatabaseConnector(
    driver,
    () => "mongodb://localhost/test",
  );
  const first = connect();
  const second = connect();
  assert.equal(calls, 1);
  driver.connection.readyState = 1;
  finish();
  assert.equal(await first, driver.connection);
  assert.equal(await second, driver.connection);
  await connect();
  assert.equal(calls, 1);
});

test("a failed connection can be retried by a later request", async () => {
  let attempts = 0;
  const driver = fakeDriver(async () => {
    if (++attempts === 1) throw new Error("Unreachable");
    driver.connection.readyState = 1;
  });
  const connect = createDatabaseConnector(
    driver,
    () => "mongodb://localhost/test",
  );
  await assert.rejects(connect(), /Unreachable/);
  assert.equal(await connect(), driver.connection);
  assert.equal(attempts, 2);
});

test("missing production configuration fails before running a query", async () => {
  const driver = fakeDriver(() => assert.fail("Must not attempt connection"));
  const connect = createDatabaseConnector(driver, () => "");
  await assert.rejects(connect(), { code: "DATABASE_NOT_CONFIGURED" });
});

test("middleware waits for MongoDB before allowing the controller to run", async () => {
  let finish;
  let nextCalled = false;
  const middleware = createDatabaseMiddleware(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const pending = middleware({}, {}, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  finish();
  await pending;
  assert.equal(nextCalled, true);
});

test("connection failures return an uncached 503 without exposing secrets", async () => {
  const log = mock.method(console, "error", () => {});
  const error = new Error("mongodb://private:secret@host/database");
  const middleware = createDatabaseMiddleware(async () => {
    throw error;
  });
  let status, body, cache;
  const response = {
    set(key, value) {
      cache = value;
    },
    status(value) {
      status = value;
      return this;
    },
    json(value) {
      body = value;
    },
  };
  try {
    await middleware({}, response, () =>
      assert.fail("Must not run controller"),
    );
    assert.equal(status, 503);
    assert.equal(cache, "no-store");
    assert.equal(body.code, "DATABASE_UNAVAILABLE");
    assert.equal(JSON.stringify(body).includes("secret"), false);
    assert.equal(JSON.stringify(log.mock.calls).includes("private"), false);
  } finally {
    log.mock.restore();
  }
});

test("health, content, and login endpoints all wait for a configured database", async () => {
  const oldMode = process.env.NODE_ENV;
  const oldUri = process.env.MONGO_URI;
  process.env.NODE_ENV = "production";
  process.env.MONGO_URI = "";
  const errorLog = mock.method(console, "error", () => {});
  let server;
  try {
    const app = require("../server");
    server = await new Promise((resolve) => {
      const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
    });
    for (const [path, method] of [
      ["/api/health", "GET"],
      ["/api/posts", "GET"],
      ["/api/auth/login", "POST"],
    ]) {
      const response = await fetch(
        `http://127.0.0.1:${server.address().port}${path}`,
        { method },
      );
      assert.equal(response.status, 503, path);
      assert.equal(
        (await response.json()).code,
        "DATABASE_NOT_CONFIGURED",
        path,
      );
    }
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    errorLog.mock.restore();
    if (oldMode === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = oldMode;
    if (oldUri === undefined) delete process.env.MONGO_URI;
    else process.env.MONGO_URI = oldUri;
  }
});
