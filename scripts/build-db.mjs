import { execSync } from "node:child_process";

function run(cmd) {
  execSync(cmd, { stdio: "inherit" });
}

// 1. Always generate Prisma Client
run("npx prisma generate");

// 2. Sync schema & seed only if DATABASE_URL is reachable (never use --accept-data-loss)
if (process.env.DATABASE_URL) {
  try {
    console.log("[build-db] Syncing Prisma schema with PostgreSQL...");
    run("npx prisma db push --skip-generate");
    console.log("[build-db] Running idempotent seed...");
    run("npx tsx prisma/seed.ts");
  } catch (err) {
    console.warn(
      "[build-db] Skipping DB push/seed (database unreachable during build). App will still build safely:",
      err?.message || err
    );
  }
} else {
  console.log("[build-db] No DATABASE_URL set; skipping DB push/seed.");
}
