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
    child.on("exit", (code, signal) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(
        new Error(
          `${command} ${args.join(" ")} exited with ${code ?? signal ?? "unknown"}`,
        ),
      );
    });
  });
}

function startServer() {
  const child = spawn("node", ["server.js"], {
    stdio: "inherit",
    env: process.env,
  });
  child.on("exit", (code, signal) => {
    process.exit(code ?? (signal ? 1 : 0));
  });
  return child;
}

function prismaCommand() {
  const cli = "/opt/prisma/node_modules/prisma/build/index.js";
  if (existsSync(cli)) return ["node", [cli]];
  const bin = [
    "/opt/prisma/node_modules/.bin/prisma",
    join(process.cwd(), "node_modules", ".bin", "prisma"),
    "/usr/local/bin/prisma",
  ].find((path) => existsSync(path));
  return bin ? [bin, []] : null;
}

const server = startServer();

if (process.env.SKIP_DB_PUSH !== "true") {
  const command = prismaCommand();
  if (!command) {
    console.error("[railway-start] Prisma CLI not found; skipping db push.");
  } else {
    const [bin, prefix] = command;
    run(bin, [...prefix, "db", "push", "--skip-generate"], { CI: "true" }).catch(
      (error) => {
        console.error("[railway-start] db push failed:", error);
      },
    );
  }
}

await new Promise((_, reject) => {
  server.on("error", reject);
});
