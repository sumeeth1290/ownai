import { createHash, randomBytes } from "crypto";

export function hashPassword(password: string) {
  return createHash("sha256").update(`bitego:${password}`).digest("hex");
}

export function newId(prefix: string) {
  return `${prefix}_${randomBytes(6).toString("hex")}`;
}
