const mongoose = require("mongoose");

// Requests must await a connection instead of silently queueing model queries.
mongoose.set("bufferCommands", false);

function createDatabaseConnector(driver, getUri = () => process.env.MONGO_URI) {
  let pendingConnection;

  return async function connectDatabase() {
    if (driver.connection.readyState === 1) return driver.connection;
    if (pendingConnection) return pendingConnection;

    const uri = getUri();
    if (!uri || !uri.trim()) {
      const error = new Error("MONGO_URI is not configured");
      error.code = "DATABASE_NOT_CONFIGURED";
      throw error;
    }

    pendingConnection = driver
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        maxPoolSize: 5,
      })
      .then(() => driver.connection);

    try {
      return await pendingConnection;
    } finally {
      // A rejected attempt must not prevent a later invocation from reconnecting.
      pendingConnection = undefined;
    }
  };
}

const connectDatabase = createDatabaseConnector(mongoose);
module.exports = { connectDatabase, createDatabaseConnector };
