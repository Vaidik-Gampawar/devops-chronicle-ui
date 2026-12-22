const { connectDatabase } = require("../lib/database");

function createDatabaseMiddleware(connect = connectDatabase) {
  return async function requireDatabase(req, res, next) {
    try {
      await connect();
      next();
    } catch (error) {
      const code =
        error.code === "DATABASE_NOT_CONFIGURED"
          ? "DATABASE_NOT_CONFIGURED"
          : "DATABASE_UNAVAILABLE";
      // Connection strings and driver error messages can contain credentials.
      console.error("MongoDB connection failed", {
        code,
        errorName: error.name,
      });
      res.set("Cache-Control", "no-store");
      res.status(503).json({
        message:
          "The database is temporarily unavailable. Please try again later.",
        code,
      });
    }
  };
}

module.exports = {
  requireDatabase: createDatabaseMiddleware(),
  createDatabaseMiddleware,
};
