import { spawn } from "node:child_process";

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

if (process.env.SKIP_DB_PUSH !== "true") {
  await run(
    "/usr/local/bin/prisma",
    ["db", "push", "--skip-generate"],
    { CI: "true" },
  );
}

await run("node", ["server.js"]);
