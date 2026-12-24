// Cloudflare Turnstile server-side check (free bot protection). Active only when TURNSTILE_SECRET_KEY is set;
// the browser widget is active only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. Set both for production.
import "server-only";

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export const turnstileEnabled = () => !!process.env.TURNSTILE_SECRET_KEY;

export type TurnstileResult = { ok: true } | { ok: false; reason: "missing" | "rejected" | "unreachable" };

export async function verifyTurnstile(token: string | undefined, ip: string, idempotencyKey: string): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: true };
  if (!token) return { ok: false, reason: "missing" };
  // Local tests can point this at a fake service; only when ALLOW_TEST_ENDPOINTS=1 (never set in production).
  const endpoint = (process.env.ALLOW_TEST_ENDPOINTS === "1" && process.env.TURNSTILE_TEST_ENDPOINT) || SITEVERIFY;
  try {
    const res = await fetch(endpoint, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(8_000),
      headers: { "Content-Type": "application/json" },
      // idempotency_key lets a retry of the same submission re-check the same token instead of failing as "spent".
      body: JSON.stringify({ secret, response: token, remoteip: ip === "local" || ip === "unknown" ? undefined : ip, idempotency_key: idempotencyKey }),
    });
    const data = (await res.json()) as { success?: boolean; hostname?: string };
    if (!data.success) return { ok: false, reason: "rejected" };
    const expected = process.env.TURNSTILE_EXPECTED_HOSTNAME;
    if (expected && data.hostname && data.hostname !== expected) return { ok: false, reason: "rejected" };
    return { ok: true };
  } catch {
    return { ok: false, reason: "unreachable" };
  }
}
