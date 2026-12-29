const crypto = require("node:crypto");
const zlib = require("node:zlib");
const { promisify } = require("node:util");
const { mongo } = require("mongoose");
const gzip = promisify(zlib.gzip);
const gunzip = promisify(zlib.gunzip);
// Preserve the archive signature so existing backups remain restorable.
const MAGIC = Buffer.from("DCHRONICLE1\n");
const COLLECTIONS = [
  "posts",
  "categories",
  "tags",
  "aboutprofiles",
  "settings",
  "postrevisions",
  "articlefeedbacks",
];
async function collectBackup(db) {
  const collections = [];
  for (const name of COLLECTIONS) {
    const exists = await db
      .listCollections({ name }, { nameOnly: true })
      .hasNext();
    if (!exists) continue;
    const documents = await db.collection(name).find({}).toArray();
    const indexes = (await db.collection(name).indexes())
      .filter((index) => index.name !== "_id_")
      .map(({ key, name, unique, sparse, expireAfterSeconds }) => ({
        key,
        name,
        ...(unique ? { unique } : {}),
        ...(sparse ? { sparse } : {}),
        ...(expireAfterSeconds !== undefined ? { expireAfterSeconds } : {}),
      }));
    collections.push({ name, documents, indexes });
  }
  return {
    version: 1,
    database: db.databaseName,
    createdAt: new Date().toISOString(),
    collections,
  };
}
async function packBackup(manifest, passphrase) {
  if (typeof passphrase !== "string" || passphrase.length < 16)
    throw new Error("Use a backup passphrase of at least 16 characters.");
  const plain = await gzip(
    Buffer.from(mongo.BSON.EJSON.stringify(manifest, { relaxed: false })),
  );
  const salt = crypto.randomBytes(16),
    iv = crypto.randomBytes(12);
  const key = crypto.scryptSync(passphrase, salt, 32);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plain), cipher.final()]);
  return Buffer.concat([MAGIC, salt, iv, cipher.getAuthTag(), encrypted]);
}
async function unpackBackup(archive, passphrase) {
  if (
    archive.length < MAGIC.length + 45 ||
    !archive.subarray(0, MAGIC.length).equals(MAGIC)
  )
    throw new Error("Not a supported CommitYard backup.");
  let offset = MAGIC.length;
  const salt = archive.subarray(offset, (offset += 16)),
    iv = archive.subarray(offset, (offset += 12)),
    tag = archive.subarray(offset, (offset += 16));
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    crypto.scryptSync(passphrase, salt, 32),
    iv,
  );
  decipher.setAuthTag(tag);
  let manifest;
  try {
    const plain = Buffer.concat([
      decipher.update(archive.subarray(offset)),
      decipher.final(),
    ]);
    manifest = mongo.BSON.EJSON.parse(
      (await gunzip(plain, { maxOutputLength: 512 * 1024 * 1024 })).toString(),
    );
  } catch {
    throw new Error("The passphrase is incorrect or the backup is damaged.");
  }
  if (
    manifest.version !== 1 ||
    !Array.isArray(manifest.collections) ||
    manifest.collections.some(
      (c) => !COLLECTIONS.includes(c.name) || !Array.isArray(c.documents),
    )
  )
    throw new Error("The backup structure is invalid.");
  return manifest;
}
async function restoreBackup(db, manifest) {
  if (db.databaseName === manifest.database)
    throw new Error(
      "Restore into a separate empty database, not the source database.",
    );
  for (const { name } of manifest.collections)
    if (await db.collection(name).countDocuments({}))
      throw new Error(
        "The target database must be empty. No documents were restored.",
      );
  for (const { name, documents, indexes } of manifest.collections) {
    for (let i = 0; i < documents.length; i += 500)
      await db.collection(name).insertMany(documents.slice(i, i + 500));
    if (indexes?.length) await db.collection(name).createIndexes(indexes);
    if ((await db.collection(name).countDocuments({})) !== documents.length)
      throw new Error(`Restore count mismatch for ${name}.`);
  }
  return manifest.collections.reduce(
    (count, c) => count + c.documents.length,
    0,
  );
}
module.exports = {
  collectBackup,
  packBackup,
  unpackBackup,
  restoreBackup,
  COLLECTIONS,
};
