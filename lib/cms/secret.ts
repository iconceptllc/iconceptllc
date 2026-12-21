import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/** Constant-time string comparison (both sides hashed first so lengths never leak). */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHmac("sha256", "cmp").update(a).digest();
  const hb = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** A secret from the environment, or null when unset or too short to be safe (min 32 chars). */
export function secret(name: "PREVIEW_SECRET" | "REVALIDATE_SECRET"): string | null {
  const v = process.env[name];
  return v && v.length >= 32 ? v : null;
}

/** HMAC-SHA256 hex signature of a raw request body. */
export const sign = (body: string, key: string) => createHmac("sha256", key).update(body).digest("hex");
