import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

process.env.HOSTNAME = "0.0.0.0";
process.env.PORT ??= "3000";

function run(command, args, extraEnv = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: "inherit",
      env: { ...process.env, ...extraEnv },
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(`${command} ${args.join(" ")} exited with code ${code}`));
    });
  });
}

const prismaBin = [
  "/opt/prisma/node_modules/.bin/prisma",
  join(process.cwd(), "node_modules", ".bin", "prisma"),
  "/usr/local/bin/prisma",
].find((bin) => existsSync(bin));

if (process.env.SKIP_DB_PUSH !== "true") {
  if (!prismaBin) {
    throw new Error("Prisma CLI was not found in the container.");
  }
  await run(prismaBin, ["db", "push", "--skip-generate"], { CI: "true" });
}

await run("node", ["server.js"]);
