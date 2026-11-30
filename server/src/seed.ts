/**
 * Loads the starting data. It REPLACES everything in the database, so it protects existing data:
 *
 *   npm run db:seed                 refuses if the database already has data
 *   npm run db:seed -- --if-empty   seeds a new database, does nothing otherwise (used by db:setup)
 *   npm run db:seed -- --force      makes a verified backup beside the configured database, then replaces it
 */
import { execFileSync } from "node:child_process";
import { prisma } from "./db.ts";
import { seedDatabase } from "./seedData.ts";

const args = process.argv.slice(2);
const force = args.includes("--force");
const ifEmpty = args.includes("--if-empty");

async function main() {
  // Any account means the database is in use; a brand-new database has none.
  const users = await prisma.user.count().catch(() => 0);
  if (users > 0) {
    if (ifEmpty) {
      console.log("Database already has data, so the starting data was not loaded. Your data is unchanged.");
      return;
    }
    if (!force) {
      console.error(
        "Stopped: this database already has data, and seeding would erase all of it (websites, scans, findings, reports).\n" +
          "To replace it anyway, run: npm run db:seed -- --force   (a backup is saved first)",
      );
      process.exitCode = 1;
      return;
    }
    // Refuse to reset data unless the snapshot, audit anchor and disposable restore all verify.
    execFileSync(process.execPath, ["scripts/backup-db.mjs"], { cwd: process.cwd(), env: process.env, stdio: "inherit" });
  }
  await seedDatabase();
  const counts = { users: await prisma.user.count(), projects: await prisma.project.count(), findings: await prisma.finding.count() };
  console.log("Loaded AIVERA starting data (UMERCH3.0):", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
