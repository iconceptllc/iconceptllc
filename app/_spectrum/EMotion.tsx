"use client";
// Phase 4B prototype: shared-element page transition from a project card to its case study, using the
// native View Transition API (no library). React 19.2 has no <ViewTransition> component yet, so this
// wraps the App Router navigation in document.startViewTransition and names the two images involved.
// Skipped when the API is missing, when the user prefers reduced motion, or for modified clicks
// (new tab, etc.). Links stay ordinary <a href> elements, so crawling and no-JS navigation are unchanged.
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Run a DOM update as a scoped view transition; falls back to an instant update. */
export function withViewTransition(kind: string, update: () => void) {
  const d = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
  if (!d.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { update(); return; }
  document.documentElement.dataset.vt = kind;
  d.startViewTransition(update).finished.finally(() => { delete document.documentElement.dataset.vt; });
}

/** Ask the browser to fetch a lazy image now (on hover/focus intent), so it is ready before it is shown. */
export function warmImage(selector: string) {
  const img = document.querySelector<HTMLImageElement>(selector);
  if (img && img.loading === "lazy") img.loading = "eager";
}

const CASE = /^\/portfolio\/(?!category\/)[^/]+\/?$/;
const NAME = "e-case-media";

export function CaseTransitions() {
  const router = useRouter();
  useEffect(() => {
    if (!("startViewTransition" in document)) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onClick = (e: MouseEvent) => {
      if (reduce.matches || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target || a.origin !== location.origin || !CASE.test(a.pathname) || a.pathname === location.pathname) return;
      const img = a.querySelector("img");
      if (!img) return;
      e.preventDefault();
      const target = a.pathname;
      img.style.viewTransitionName = NAME;
      document.documentElement.dataset.vt = "case";
      const t = document.startViewTransition(() => new Promise<void>((resolve) => {
        img.style.viewTransitionName = "";
        router.push(a.href);
        // Poll with timers, not requestAnimationFrame: some engines (Firefox) pause rendering callbacks
        // while a view transition is waiting for its update, so an rAF loop would never run.
        const started = performance.now();
        const check = () => {
          const dest = location.pathname === target && document.querySelector<HTMLElement>("main [class*=heroMedia] img, main [class*=reel] img");
          if (dest) { dest.style.viewTransitionName = NAME; resolve(); return; }
          if (performance.now() - started > 1500) { resolve(); return; } // never block navigation on a slow page
          window.setTimeout(check, 16);
        };
        window.setTimeout(check, 16);
      }));
      t.finished.finally(() => {
        delete document.documentElement.dataset.vt;
        document.querySelectorAll<HTMLElement>("main img").forEach((x) => { if (x.style.viewTransitionName === NAME) x.style.viewTransitionName = ""; });
      });
    };
    document.addEventListener("click", onClick, true); // capture: runs before next/link, which then sees defaultPrevented and stands down
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);
  return null;
}


/** E3 (WCAG 2.4.11): browsers differ in how far they scroll a newly focused element (Firefox leaves partly visible
 *  elements where they are, ignoring scroll-padding). After keyboard focus moves, nudge the page so the focused
 *  element clears the sticky header and the phone action bar. Keyboard focus only; no effect on pointer use. */
export function FocusClearance() {
  useEffect(() => {
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el?.matches?.(":focus-visible") || el.closest("header, [role=dialog], #e-sheet, [data-show]")) return;
      const clear = () => {
        if (document.activeElement !== el) return;
        const r = el.getBoundingClientRect();
        const top = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
        const bar = [...document.querySelectorAll<HTMLElement>("[data-show='true']")].map((b) => b.getBoundingClientRect()).find((b) => b.height > 0);
        const bottom = bar ? bar.top : innerHeight;
        if (r.top < top + 8 && r.height < bottom - top) scrollBy({ top: r.top - top - 16 });
        else if (r.bottom > bottom - 8 && r.height < bottom - top) scrollBy({ top: r.bottom - bottom + 16 });
      };
      // Check again shortly after: a long focus jump renders content-visibility sections on the way, which can
      // shift the layout after the browser has already scrolled.
      requestAnimationFrame(clear);
      setTimeout(clear, 150);
    };
    document.addEventListener("focusin", onFocus);
    return () => document.removeEventListener("focusin", onFocus);
  }, []);
  return null;
}
