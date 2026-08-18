import { createHash } from "crypto";

export function hashAuthSecret(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
