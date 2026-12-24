import { makeKit, type Kit } from "../_site/kit";
import { EnquireButton } from "../_site/enquiry";
import { EnquiryForm } from "../_site/enquiry-form";
import { ContactChannels } from "../_site/channels";
import { business, serviceOptions } from "../_site/business";
import s from "./site.module.css";
import { BASE, L } from "./base";

const k0 = makeKit({ id: "e", name: "Spectrum", base: BASE, L, s });

const Enquire: NonNullable<Kit["Enquire"]> = ({ children, service, context, source, variant = "primary" }) => (
  <EnquireButton className={`${k0.s.btn} ${variant === "primary" ? k0.s.btnPrimary : k0.s.btnSecondary}`} service={service} context={context} source={source}>{children}</EnquireButton>
);

/** Contact page: the same form and validation as the quick panel, plus every direct channel from business.ts. */
function ContactBody() {
  return (
    <section className={k0.s.section} aria-label="Send an enquiry">
      <div className={`${k0.s.sectionInner} ${k0.s.contactGrid}`}>
        <div>
          <h2 className={k0.s.sectionTitle}>Send an enquiry</h2>
          <EnquiryForm idPrefix="cf" options={serviceOptions()} source="Contact page" />
        </div>
        <aside className={k0.s.contactAside} aria-label="Other ways to reach us">
          <h2>Talk to us</h2>
          <ContactChannels className={k0.s.channels} itemClass={k0.s.channel} />
          <h2>Hours</h2>
          <p>{business.hours.text}</p>
          <h2>Offices</h2>
          <ul className={k0.s.offices}>{business.offices.map((o) => (
            <li key={o.city}><b>{o.city}, {o.country}</b> <span>{o.role}</span>{o.address ? <span>{o.address}</span> : null}</li>
          ))}</ul>
          <h2>Bigger project?</h2>
          <p>The <a href={L("start")}>project brief builder</a> walks through goals, services, timing and budget in about two minutes.</p>
        </aside>
      </div>
    </section>
  );
}

export const kit: Kit = { ...k0, Enquire, ContactBody };
