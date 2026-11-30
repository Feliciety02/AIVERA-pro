import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

test("urgent notice survives a failed email attempt and keeps the in-app copy", { timeout: 30_000 }, async () => {
  const dir = await mkdtemp(join(tmpdir(), "aivera-mail-test-"));
  const root = resolve(import.meta.dirname, "../..");
  const env = { ...process.env, DATABASE_URL: `file:${join(dir, "test.db").replace(/\\/g, "/")}`,
    RUST_LOG: "trace",
    AIVERA_SMTP_HOST: "127.0.0.1", AIVERA_SMTP_PORT: "1", AIVERA_SMTP_USER: "test@invalid.local",
    AIVERA_SMTP_PASSWORD: "test-only", AIVERA_SMTP_FROM: "test@invalid.local" };
  try {
    try { execFileSync(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], { cwd: root, env, stdio: "pipe" }); }
    catch (error) { throw new Error(`Migration failed: ${String((error as { stdout?: Buffer }).stdout)} ${String((error as { stderr?: Buffer }).stderr)}`); }
    Object.assign(process.env, env);
    const [{ prisma }, { notify }] = await Promise.all([import("./db.ts"), import("./audit.ts")]);
    await prisma.user.create({ data: { id: "mail-test-user", name: "Mail test", email: "test@invalid.local", passwordHash: "unused", role: "administrator", title: "Tester", status: "active", assignedProjectIds: [] } });
    await notify({ title: "Fix overdue", message: "Test notice", tone: "critical", link: "/remediation" }, undefined, ["mail-test-user"]);
    let delivery = await prisma.emailDelivery.findFirst();
    for (let i = 0; i < 40 && delivery?.status !== "retry" && delivery?.status !== "failed"; i++) {
      await new Promise((done) => setTimeout(done, 50));
      delivery = await prisma.emailDelivery.findFirst();
    }
    assert.ok(delivery);
    assert.equal(delivery.status, "retry");
    assert.equal(delivery.attempts, 1);
    assert.ok(delivery.nextAttemptAt > new Date());
    assert.equal(await prisma.notification.count(), 1);
    await prisma.$disconnect();
  } finally {
    if (dir.startsWith(join(tmpdir(), "aivera-mail-test-"))) await rm(dir, { recursive: true, force: true });
  }
});
