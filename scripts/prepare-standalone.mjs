import { cpSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const standaloneDir = join(".next", "standalone");

if (!existsSync(standaloneDir)) {
  console.log("No Next.js standalone output found; skipping copy.");
  process.exit(0);
}

function copyDir(src, dest) {
  if (!existsSync(src)) return;
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true });
  console.log(`Copied ${src} -> ${dest}`);
}

copyDir(join(".next", "static"), join(standaloneDir, ".next", "static"));
copyDir("public", join(standaloneDir, "public"));
copyDir("prisma", join(standaloneDir, "prisma"));
copyDir("src/generated/prisma", join(standaloneDir, "src/generated/prisma"));

if (existsSync("prisma.config.mjs")) {
  cpSync("prisma.config.mjs", join(standaloneDir, "prisma.config.mjs"));
}
