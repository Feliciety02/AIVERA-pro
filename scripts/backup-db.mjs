/** Back up the live SQLite database, then restore and verify a disposable copy. */
import { createHmac } from "node:crypto";
import { copyFile, mkdir, mkdtemp, readFile, readdir, rmdir, stat, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import Database from "better-sqlite3";

process.loadEnvFile("server/.env");
const configured = process.env.DATABASE_URL;
if (!configured?.startsWith("file:")) throw new Error("Set a SQLite DATABASE_URL in server/.env.");
const dbFile = configured.slice(5);
const sourcePath = resolve(process.cwd(), "server/prisma", dbFile);
const backupDir = resolve(process.env.AIVERA_BACKUP_DIR || join(dirname(sourcePath), "backups"));
const auditKey = process.env.AIVERA_AUDIT_KEY?.trim();
if (!auditKey) throw new Error("AIVERA_AUDIT_KEY is missing; start the API once before backing up.");
if (backupDir === dirname(sourcePath)) throw new Error("Invalid backup location.");
const sourceAnchor = JSON.parse(await readFile(`${sourcePath}.audit-anchor.json`, "utf8"));
if (!Number.isInteger(sourceAnchor.seq) || sourceAnchor.seq < 0 || typeof sourceAnchor.hash !== "string")
  throw new Error("The live audit anchor is invalid.");

function verifyDatabase(path) {
  const db = new Database(path, { readonly: true, fileMustExist: true });
  try {
    const integrity = db.pragma("integrity_check", { simple: true });
    if (integrity !== "ok") throw new Error(`SQLite integrity check failed: ${integrity}`);
    const foreignKeys = db.pragma("foreign_key_check");
    if (foreignKeys.length) throw new Error(`SQLite found ${foreignKeys.length} broken foreign key(s).`);
    const rows = db.prepare("SELECT id, type, userId, timestamp, entityType, entityId, entityLabel, description, seq, prevHash, hash FROM ActivityLog WHERE seq IS NOT NULL ORDER BY seq").all();
    let previous = "GENESIS";
    for (const [index, row] of rows.entries()) {
      if (row.seq !== index + 1 || row.prevHash !== previous) throw new Error(`Audit chain broken at entry ${index + 1}.`);
      const canonical = JSON.stringify([row.seq, row.prevHash, row.id, row.type, row.userId, new Date(row.timestamp).toISOString(), row.entityType, row.entityId ?? null, row.entityLabel, row.description]);
      const expected = createHmac("sha256", auditKey).update(canonical).digest("hex");
      if (expected !== row.hash) throw new Error(`Audit signature failed at entry ${row.seq}.`);
      previous = row.hash;
    }
    return { seq: rows.length, hash: previous, unsealed: db.prepare("SELECT count(*) AS n FROM ActivityLog WHERE seq IS NULL").get().n };
  } finally {
    db.close();
  }
}

async function verifyRestoredCopy(backupFile) {
  const temp = await mkdtemp(join(tmpdir(), "aivera-restore-"));
  const restored = join(temp, "restored.db");
  try {
    await copyFile(backupFile, restored);
    await copyFile(`${backupFile}.audit-anchor.json`, `${restored}.audit-anchor.json`);
    const head = verifyDatabase(restored);
    const anchor = JSON.parse(await readFile(`${restored}.audit-anchor.json`, "utf8"));
    if (anchor.seq !== head.seq || anchor.hash !== head.hash) throw new Error("Restored audit anchor does not match the database.");
    return head;
  } finally {
    await unlink(restored).catch(() => undefined);
    await unlink(`${restored}.audit-anchor.json`).catch(() => undefined);
    await rmdir(temp).catch(() => undefined);
  }
}

async function pruneBackups() {
  const names = (await readdir(backupDir)).filter((name) => /^aivera-\d{8}T\d{6}-[a-f0-9]{6}\.db$/.test(name));
  const dated = await Promise.all(names.map(async (name) => ({ name, mtime: (await stat(join(backupDir, name))).mtimeMs })));
  dated.sort((a, b) => b.mtime - a.mtime);
  const cutoff = Date.now() - 30 * 86400_000;
  for (const item of dated.slice(7)) {
    if (item.mtime >= cutoff) continue;
    const file = join(backupDir, item.name);
    if (dirname(file) !== backupDir) continue;
    await unlink(file);
    await unlink(`${file}.audit-anchor.json`).catch(() => undefined);
  }
}

await mkdir(backupDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "");
const suffix = Math.random().toString(16).slice(2, 8).padEnd(6, "0");
const backupFile = join(backupDir, `aivera-${stamp}-${suffix}.db`);
const source = new Database(sourcePath, { readonly: true, fileMustExist: true });
try {
  await source.backup(backupFile);
} finally {
  source.close();
}
try {
  const head = verifyDatabase(backupFile);
  // Read the live anchor before taking the snapshot. Every entry it committed must
  // appear unchanged in the snapshot, even if new entries were added concurrently.
  const snapshot = new Database(backupFile, { readonly: true, fileMustExist: true });
  try {
    const anchoredHash = sourceAnchor.seq === 0 ? "GENESIS" : snapshot.prepare("SELECT hash FROM ActivityLog WHERE seq = ?").get(sourceAnchor.seq)?.hash;
    if (sourceAnchor.seq > head.seq || sourceAnchor.hash !== anchoredHash)
      throw new Error("The live audit anchor does not match the backed-up chain.");
  } finally {
    snapshot.close();
  }
  await writeFile(`${backupFile}.audit-anchor.json`, JSON.stringify({ seq: head.seq, hash: head.hash, updatedAt: new Date().toISOString() }, null, 2));
  const restored = await verifyRestoredCopy(backupFile);
  await pruneBackups();
  console.log(JSON.stringify({ backup: backupFile, bytes: (await stat(backupFile)).size, auditEntries: restored.seq, unsealedEntries: restored.unsealed, restoreVerified: true }));
} catch (error) {
  await unlink(backupFile).catch(() => undefined);
  await unlink(`${backupFile}.audit-anchor.json`).catch(() => undefined);
  throw error;
}
