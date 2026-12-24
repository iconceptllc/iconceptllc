import type { Metadata, Viewport } from "next";
import { Funnel_Display, Geist_Mono } from "next/font/google";
import "./globals.css";
import JsonLd from "./_site/JsonLd";
import s from "./_spectrum/e.module.css";
import { kit } from "./_spectrum/kit";
import { EFooter, ETop } from "./_spectrum/EChrome";
import { MobileActions, QuickEnquiry } from "./_spectrum/EQuick";
import { CaseTransitions, FocusClearance } from "./_spectrum/EMotion";
import { PageTransition } from "./_site/transition";
import { serviceOptions } from "./_site/business";
import { flags } from "@/config/flags";
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  organizationJsonLd,
  websiteJsonLd,
  DEFAULT_SHARE_IMAGE,
} from "@/lib/site";

const funnelDisplay = Funnel_Display({
  variable: "--font-funnel-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | iConcept",
  },
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    locale: "en_AE",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_SHARE_IMAGE.url],
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = { themeColor: "#0b0b0f", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr">
      <body className={`${funnelDisplay.variable} ${mono.variable}`}>
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={websiteJsonLd()} />
        <div className={`site-root ${s.page} ${kit.s.root} ${kit.s.site}`}>
          <a className="skip-link" href="#main">Skip to content</a>
          <ETop />
          <main id="main"><PageTransition>{children}</PageTransition></main>
          <EFooter />
          <QuickEnquiry options={serviceOptions()} />
          <MobileActions />
          <FocusClearance />
          {flags.caseTransition && <CaseTransitions />}
        </div>
      </body>
    </html>
  );
}
