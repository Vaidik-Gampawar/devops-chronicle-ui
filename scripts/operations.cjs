const fs = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const {
  collectBackup,
  packBackup,
  unpackBackup,
  restoreBackup,
} = require("../backend/lib/backup");
const HOME_DIR = path.join(os.homedir(), ".local/share/devops-chronicle");
const command = process.argv[2] || "status";
const args = process.argv.slice(3);
const option = (name) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
};
const configPath = option("--config") || path.join(HOME_DIR, "operations.env");
let config;
async function configure() {
  await fs.mkdir(HOME_DIR, { recursive: true, mode: 0o700 });
  let saved = {};
  try {
    saved = dotenv.parse(await fs.readFile(configPath));
  } catch {}
  const local = dotenv.parse(
    await fs
      .readFile(path.join(__dirname, "../backend/.env"))
      .catch(() => Buffer.from("")),
  );
  config = { ...local, ...saved, ...process.env };
  config.SITE_URL ||= "https://devops-chronicle.vercel.app";
  if (!config.BACKUP_PASSPHRASE) {
    config.BACKUP_PASSPHRASE = crypto.randomBytes(32).toString("base64url");
    await fs.writeFile(
      configPath,
      `MONGO_URI=${JSON.stringify(config.MONGO_URI || "")}\nBACKUP_PASSPHRASE=${config.BACKUP_PASSPHRASE}\nSITE_URL=${config.SITE_URL}\n`,
      { mode: 0o600 },
    );
  }
}
async function connect() {
  if (!config.MONGO_URI)
    throw new Error(
      "Configure MONGO_URI in your local operations.env or backend/.env.",
    );
  const client = new mongoose.mongo.MongoClient(config.MONGO_URI, {
    serverSelectionTimeoutMS: 7000,
  });
  await client.connect();
  return client;
}
async function state() {
  try {
    return JSON.parse(
      await fs.readFile(path.join(HOME_DIR, "state.json"), "utf8"),
    );
  } catch {
    return {};
  }
}
async function saveState(value) {
  await fs.writeFile(
    path.join(HOME_DIR, "state.json"),
    JSON.stringify(value, null, 2),
    { mode: 0o600 },
  );
}
async function backup() {
  const client = await connect();
  try {
    const manifest = await collectBackup(client.db());
    const archive = await packBackup(manifest, config.BACKUP_PASSPHRASE);
    const folder = path.join(HOME_DIR, "backups");
    await fs.mkdir(folder, { recursive: true, mode: 0o700 });
    const filename = path.join(
      folder,
      `chronicle-${new Date().toISOString().replace(/[:.]/g, "-")}.dcb`,
    );
    await fs.writeFile(filename, archive, { mode: 0o600 });
    const verified = await unpackBackup(
      await fs.readFile(filename),
      config.BACKUP_PASSPHRASE,
    );
    console.log(
      `Backup saved and verified: ${filename} (${verified.collections.reduce((n, c) => n + c.documents.length, 0)} documents)`,
    );
    const files = (await fs.readdir(folder))
      .filter((f) => f.endsWith(".dcb"))
      .sort()
      .reverse();
    for (const old of files.slice(7)) await fs.unlink(path.join(folder, old));
    const s = await state();
    await saveState({
      ...s,
      lastBackup: new Date().toISOString(),
      lastBackupFile: filename,
    });
    return filename;
  } finally {
    await client.close();
  }
}
async function monitor() {
  const s = await state();
  let healthy = false;
  try {
    const response = await fetch(
      config.SITE_URL.replace(/\/$/, "") + "/api/health",
      { signal: AbortSignal.timeout(15000) },
    );
    const result = await response.json();
    healthy = response.ok && result.database === "connected";
  } catch {}
  const record = { checkedAt: new Date().toISOString(), healthy };
  if (s.healthy !== healthy)
    console[healthy ? "log" : "error"](
      `${healthy ? "RECOVERED" : "ALERT"}: CommitYard database ${healthy ? "is available" : "is unavailable"}.`,
    );
  await saveState({ ...s, ...record });
  console.log(
    `${record.checkedAt} / health: ${healthy ? "ok" : "unavailable"}`,
  );
  return healthy;
}
async function tick() {
  await monitor();
  const s = await state();
  if (
    !s.lastBackup ||
    Date.now() - new Date(s.lastBackup).getTime() > 24 * 60 * 60 * 1000
  )
    await backup();
}
async function install() {
  if (process.platform !== "darwin")
    throw new Error(
      "On Linux/Windows, schedule npm run ops:tick with cron or Task Scheduler. See docs/operations.md.",
    );
  const dest = path.join(
    os.homedir(),
    "Library/LaunchAgents/dev.chronicle.operations.plist",
  );
  const escape = (v) =>
    v.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const stdout = path.join(HOME_DIR, "monitor.log");
  const values = [
    process.execPath,
    path.resolve(__filename),
    "tick",
    "--config",
    configPath,
  ];
  const plist = `<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict><key>Label</key><string>dev.chronicle.operations</string><key>ProgramArguments</key><array>${values.map((v) => `<string>${escape(v)}</string>`).join("")}</array><key>StartInterval</key><integer>900</integer><key>RunAtLoad</key><true/><key>StandardOutPath</key><string>${escape(stdout)}</string><key>StandardErrorPath</key><string>${escape(stdout)}</string></dict></plist>`;
  await fs.mkdir(path.dirname(dest), { recursive: true });
  try {
    await fs.access(dest);
    throw new Error(
      "A CommitYard schedule already exists. Run ops:uninstall before replacing it.",
    );
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  await fs.writeFile(dest, plist, { mode: 0o600 });
  const result = spawnSync(
    "launchctl",
    ["bootstrap", `gui/${process.getuid()}`, dest],
    { encoding: "utf8" },
  );
  if (result.status !== 0)
    throw new Error(
      "Could not start the local schedule. Run ops:tick manually.",
    );
  console.log(
    `Local schedule enabled: health checks every 15 minutes, one backup per day. Alerts are written to ${stdout}. Your Mac must be awake.`,
  );
}
async function uninstall() {
  const dest = path.join(
    os.homedir(),
    "Library/LaunchAgents/dev.chronicle.operations.plist",
  );
  if (process.platform === "darwin")
    spawnSync("launchctl", ["bootout", `gui/${process.getuid()}`, dest]);
  await fs.unlink(dest).catch(() => {});
  console.log("Local schedule removed. Existing backups are retained.");
}
(async () => {
  await configure();
  if (command === "backup") await backup();
  else if (command === "monitor") await monitor();
  else if (command === "tick") await tick();
  else if (command === "install") await install();
  else if (command === "uninstall") await uninstall();
  else if (command === "restore") {
    const file = option("--file");
    if (!file)
      throw new Error(
        "Pass --file /absolute/path/to/backup.dcb. Verification is the default; restoration needs --apply --database new_empty_database.",
      );
    const manifest = await unpackBackup(
      await fs.readFile(file),
      config.BACKUP_PASSPHRASE,
    );
    console.log(
      `Archive verified: ${manifest.collections.length} collections, created ${manifest.createdAt}.`,
    );
    if (args.includes("--apply")) {
      const database = option("--database");
      if (!database || !/^chronicle_restore_[a-zA-Z0-9_-]+$/.test(database))
        throw new Error(
          "Use a new target named chronicle_restore_<name>. The original database is never overwritten.",
        );
      const client = await connect();
      try {
        console.log(
          `Restored and checked ${await restoreBackup(client.db(database), manifest)} documents in ${database}.`,
        );
      } finally {
        await client.close();
      }
    }
  } else console.log(JSON.stringify(await state(), null, 2));
})().catch((error) => {
  console.error(
    error.message?.includes("mongodb")
      ? "Database operation failed. Check the private connection configuration."
      : error.message,
  );
  process.exitCode = 1;
});
