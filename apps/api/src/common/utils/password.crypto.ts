import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

const DERIVED_KEY_LENGTH = 64;

export function generateSalt(): string {
  return randomBytes(16).toString("hex");
}

/** One-way digest stored in `User.password` (not reversible). */
export function hashPassword(plainPassword: string, salt: string): string {
  return scryptSync(plainPassword, salt, DERIVED_KEY_LENGTH).toString("hex");
}

export function verifyPassword(
  plainPassword: string,
  salt: string,
  storedPassword: string,
): boolean {
  const derived = hashPassword(plainPassword, salt);
  const a = Buffer.from(derived, "hex");
  const b = Buffer.from(storedPassword, "hex");
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}

export function preparePasswordForStorage(plainPassword: string): {
  password: string;
  salt: string;
} {
  const salt = generateSalt();
  return {
    salt,
    password: hashPassword(plainPassword, salt),
  };
}
