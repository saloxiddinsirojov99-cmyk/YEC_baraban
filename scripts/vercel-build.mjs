import { execSync } from "node:child_process";

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
}

run("npx prisma generate");

if (process.env.DATABASE_URL && process.env.VERCEL === "1") {
  try {
    console.log("Running prisma migrate deploy on Vercel...");
    run("npx prisma migrate deploy");
  } catch (err) {
    console.warn("Warning: prisma migrate deploy skipped or failed during build:", err?.message || err);
  }
}

run("npx next build");
