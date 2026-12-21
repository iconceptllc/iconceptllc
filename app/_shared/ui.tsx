"use client";
// Small shared client pieces for the concepts: dialog focus handling,
// click-to-play YouTube reel and count-up numbers. No external libraries.
import Image from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";


// Layout values read BEFORE a dialog opens. Reading them after React has shown the dialog forces a
// synchronous layout of the new DOM (measured 19–25 ms at 4× CPU in Phase 4B). Openers call
// captureScroll() in their click handler; useDialog falls back to reading them itself.
let captured: { gutter: number; y: number; at: number } | null = null;
export function captureScroll() {
  captured = { gutter: window.innerWidth - document.documentElement.clientWidth, y: window.scrollY, at: performance.now() };
}

/** Escape closes, focus moves inside on open, Tab stays inside, focus returns on close. */
export function useDialog(open: boolean, onClose: () => void, ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const root = ref.current;
    const focusables = () =>
      Array.from(root?.querySelectorAll<HTMLElement>("a[href]:not([tabindex='-1']), button:not([disabled]), input, select, textarea, summary, [tabindex='0']") ?? []).filter(
        (el) => el.offsetParent !== null
      );
    const pre = captured && performance.now() - captured.at < 1000 ? captured : null;
    captured = null;
    const prevOverflow = document.body.style.overflow, prevPad = document.body.style.paddingRight, prevY = pre ? pre.y : window.scrollY;
    // Keep the scrollbar's width when locking, so the page behind doesn't reflow and jump (Safari has no scroll anchoring).
    const gutter = pre ? pre.gutter : window.innerWidth - document.documentElement.clientWidth;
    if (gutter > 0) document.body.style.paddingRight = `${gutter}px`;
    document.body.style.overflow = "hidden";
    focusables()[0]?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key !== "Tab") return;
      const active = document.activeElement;
      if (active && !root?.contains(active) && active.closest("[aria-modal='true']")) return; // a dialog on top owns Tab
      const list = focusables();
      if (!list.length) return;
      // Move focus ourselves so every browser cycles through the same list (Safari would otherwise skip links).
      e.preventDefault();
      const i = list.indexOf(document.activeElement as HTMLElement);
      const next = i === -1 ? (e.shiftKey ? list[list.length - 1] : list[0]) : list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length];
      next.focus();
    };
    // Backstop: if focus still escapes (e.g. a click on the page behind), bring it back.
    let back = false;
    const onTabDir = (e: KeyboardEvent) => { if (e.key === "Tab") back = e.shiftKey; };
    const onFocusIn = (e: FocusEvent) => {
      const t = e.target as Node | null;
      if (!root || !t || root.contains(t)) return;
      if (t instanceof Element && t.closest("[aria-modal='true']")) return; // another dialog opened on top
      const list = focusables();
      (back ? list[list.length - 1] : list[0])?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("keydown", onTabDir, true);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("keydown", onTabDir, true);
      document.removeEventListener("focusin", onFocusIn);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPad;
      // WebKit with classic scrollbars can reflow the page while it is locked; put the reader back where they were.
      if (Math.abs(window.scrollY - prevY) > 1) window.scrollTo({ top: prevY, behavior: "instant" });
      opener?.focus({ preventScroll: true });
    };
  }, [open, onClose, ref]);
}

/** Poster first; the YouTube (nocookie) iframe only loads after a click. */
export function ReelPlayer({ youtubeId, poster, title, className, sizes = "100vw", priority = false }: {
  youtubeId: string | null | undefined; poster: string; title: string; className?: string; sizes?: string; priority?: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={className} style={{ position: "relative", overflow: "hidden" }}>
      {playing && youtubeId ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
        />
      ) : null}
      {playing && youtubeId ? (
        // E8: if the embed is blocked or fails, the visitor can still watch it on YouTube.
        <a className="reel-yt" href={`https://www.youtube.com/watch?v=${youtubeId}`} target="_blank" rel="noopener noreferrer">Watch on YouTube<span className="visually-hidden"> (opens in a new tab)</span></a>
      ) : (
        <>
          <Image src={poster} alt="" fill sizes={sizes} priority={priority} style={{ objectFit: "cover" }} />
          {youtubeId && (
            <button type="button" className="reel-play" onClick={() => setPlaying(true)} aria-label={`Play ${title}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor" /></svg>
              <span>Play {title}</span>
            </button>
          )}
        </>
      )}
    </div>
  );
}

/** Renders the final number on the server (crawlable, no-JS safe); counts up once when scrolled into view. */
export function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / 900);
        setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref}>{shown}{suffix}</span>;
}
