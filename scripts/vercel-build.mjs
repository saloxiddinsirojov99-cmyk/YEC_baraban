import { execSync } from "node:child_process";

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
}

run("npx prisma generate");

if (process.env.DATABASE_URL && process.env.VERCEL === "1") {
  console.log("Running prisma migrate deploy on Vercel...");
  run("npx prisma migrate deploy");
}

run("npx next build");
