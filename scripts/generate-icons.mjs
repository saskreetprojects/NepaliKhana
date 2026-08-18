import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const logo = path.join(dirname, "../public/images/nepalikhana-logo.png");
const appDir = path.join(dirname, "../src/app");
const resizeOpts = {
  fit: "contain",
  background: { r: 0, g: 0, b: 0, alpha: 0 },
};

async function main() {
  await Promise.all([
    sharp(logo).resize(32, 32, resizeOpts).png().toFile(path.join(appDir, "icon.png")),
    sharp(logo).resize(180, 180, resizeOpts).png().toFile(path.join(appDir, "apple-icon.png")),
  ]);
  console.log("Generated src/app/icon.png and src/app/apple-icon.png from nepalikhana-logo.png");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
