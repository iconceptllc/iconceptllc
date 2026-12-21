"use client";
// Concept E: quick enquiry drawer (right on desktop, full-height sheet on phones) and a compact phone action bar.
// The drawer never opens by itself: only CTAs (openEnquiry) open it. It lives outside <header> so no ancestor
// filter/transform can become its containing block. Submissions are simulated.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { captureScroll, useDialog } from "../_shared/ui";
import { ContactChannels } from "../_site/channels";
import { openEnquiry, type EnquiryDetail, type ServiceOption } from "../_site/enquiry";
import { EnquiryForm } from "../_site/enquiry-form";
import s from "./e.module.css";
import { L } from "./base";

export function QuickEnquiry({ options }: { options: ServiceOption[] }) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<EnquiryDetail>({});
  const [n, setN] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDialog(open, close, ref);
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<EnquiryDetail>).detail ?? {};
      setDetail({ ...d, source: d.source ?? document.title.split(" | ")[0] });
      captureScroll();
      setN((x) => x + 1);
      setOpen(true);
    };
    window.addEventListener("iconcept:enquire", on);
    return () => window.removeEventListener("iconcept:enquire", on);
  }, []);
  const label = options.flatMap((g) => g.items).find((x) => x.value === detail.service)?.label;
  return (
    <div className={s.qeWrap} hidden={!open}>
      <div className={s.qeScrim} onClick={close} aria-hidden="true" />
      <div ref={ref} id="e-enquiry" className={s.qe} role="dialog" aria-modal="true" aria-labelledby="qe-title">
        <div className={s.qeTop}>
          <div>
            <p className={s.qeKicker}>Quick enquiry</p>
            <h2 id="qe-title" className={s.qeTitle}>{label ? `About ${label}` : "Tell us about your project"}</h2>
          </div>
          <button type="button" className={s.qeClose} onClick={close} aria-label="Close quick enquiry">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className={s.qeBody}>
          <p className={s.qeLede}>Your name, email and a sentence about the project are all we need. You stay on this page.</p>
          {open && <EnquiryForm key={n} idPrefix="qe" compact options={options} defaultService={detail.service} context={detail.context} source={detail.source} onDone={close} />}
          <div className={s.qeAlt}>
            <p>Prefer to talk?</p>
            <ContactChannels className={s.channels} itemClass={s.channel} context={detail.context} compact />
            <p className={s.qeMore}>Need more detail? <Link href={L("start")} onClick={close}>Build a full project brief</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Phones only: appears after the first screen, hides over the footer. Enquire + WhatsApp + Call. */
export function MobileActions() {
  const [show, setShow] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const foot = document.querySelector("footer");
    let nearFoot = false;
    const io = foot ? new IntersectionObserver(([e]) => { nearFoot = e.isIntersecting; update(); }) : null;
    const update = () => setShow(scrollY > innerHeight * 0.6 && !nearFoot);
    if (foot && io) io.observe(foot);
    addEventListener("scroll", update, { passive: true }); update();
    return () => { removeEventListener("scroll", update); io?.disconnect(); };
  }, [path]);
  if (path.endsWith("/start") || path.endsWith("/contact")) return null;
  return (
    <div className={s.mBar} data-show={show ? "true" : "false"} aria-hidden={!show} inert={!show}>
      <button type="button" className={s.mBarMain} onClick={() => openEnquiry({ source: document.title.split(" | ")[0] })} aria-haspopup="dialog">Quick enquiry</button>
      <ContactChannels className={s.mBarCh} itemClass={s.mBarBtn} include={["whatsapp", "call"]} compact />
    </div>
  );
}
