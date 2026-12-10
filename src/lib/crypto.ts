import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

const PREFIX = "enc:v1:";

function resolveKey(): Buffer {
  const raw =
    process.env.ENCRYPTION_KEY?.trim() ||
    process.env.SESSION_SECRET?.trim() ||
    (process.env.NODE_ENV !== "production"
      ? "voidsouls-dev-at-rest-encryption-key-only"
      : "");

  if (!raw) {
    throw new Error("ENCRYPTION_KEY must be configured in production.");
  }

  // If valid 32-byte base64 key is provided, use it directly; otherwise derive 32 bytes via SHA-256.
  try {
    const decoded = Buffer.from(raw, "base64");
    if (decoded.length === 32) return decoded;
  } catch {
    // Derive below
  }
  return createHash("sha256").update(raw).digest();
}

export function encryptAtRest(plaintext: string): string {
  if (!plaintext) return plaintext;
  if (plaintext.startsWith(PREFIX)) return plaintext;
  const key = resolveKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString("base64url")}:${tag.toString("base64url")}:${ciphertext.toString("base64url")}`;
}

export function decryptAtRest(payload: string | null | undefined): string {
  if (!payload) return "";
  if (!payload.startsWith(PREFIX)) return payload;
  try {
    const parts = payload.slice(PREFIX.length).split(":");
    if (parts.length !== 3) return payload;
    const [ivB64, tagB64, dataB64] = parts;
    const key = resolveKey();
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(ivB64, "base64url"));
    decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(dataB64, "base64url")),
      decipher.final(),
    ]);
    return plaintext.toString("utf8");
  } catch {
    return "[Encrypted note unavailable under current key]";
  }
}

export function encryptJsonAtRest<T>(value: T): string {
  return encryptAtRest(JSON.stringify(value));
}

export function decryptJsonAtRest<T>(payload: string | null | undefined): T | null {
  if (!payload) return null;
  try {
    const raw = decryptAtRest(payload);
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
