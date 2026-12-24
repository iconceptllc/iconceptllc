"use client";
// Cloudflare Turnstile widget for the enquiry forms. Nothing loads until the visitor first interacts with a
// form (keeps the page light), and nothing loads at all without NEXT_PUBLIC_TURNSTILE_SITE_KEY. Most visitors
// never see a challenge ("interaction-only"); the token is sent with the enquiry and checked on the server.
import { useCallback, useEffect, useRef } from "react";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global { interface Window { turnstile?: TurnstileApi } }

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SRC; s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { loading = null; reject(new Error("Turnstile failed to load")); };
    document.head.appendChild(s);
  });
  return loading;
}

/** Returns the widget container, a token getter (waits up to 10 s) and a reset for the next attempt. */
export function useTurnstile() {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const token = useRef<string | null>(null);
  const waiters = useRef<((t: string | null) => void)[]>([]);
  const settle = (t: string | null) => { token.current = t; if (t) { waiters.current.forEach((w) => w(t)); waiters.current = []; } };

  const start = useCallback(() => {
    if (!SITE_KEY || widget.current || !box.current) return;
    widget.current = "pending";
    loadScript().then(() => {
      if (!box.current || !window.turnstile) return;
      widget.current = window.turnstile.render(box.current, {
        sitekey: SITE_KEY, action: "enquiry", size: "flexible", appearance: "interaction-only",
        callback: (t: string) => settle(t), "expired-callback": () => settle(null), "error-callback": () => settle(null),
      });
    }).catch(() => { widget.current = null; });
  }, []);

  useEffect(() => () => { if (widget.current && widget.current !== "pending") window.turnstile?.remove(widget.current); }, []);

  const getToken = useCallback(async (): Promise<string | undefined> => {
    if (!SITE_KEY) return undefined;
    start();
    if (token.current) return token.current;
    const t = await new Promise<string | null>((resolve) => {
      waiters.current.push(resolve);
      window.setTimeout(() => resolve(null), 10_000);
    });
    return t ?? undefined;
  }, [start]);

  const reset = useCallback(() => {
    token.current = null;
    if (widget.current && widget.current !== "pending") window.turnstile?.reset(widget.current);
  }, []);

  const el = SITE_KEY ? <div ref={box} className="ui-turnstile ui-field-wide" /> : null;
  return { el, start, getToken, reset };
}
