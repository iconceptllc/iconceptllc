"use client";
// Page transition: each new page plays a short entrance (CSS in site.module.css; off with reduced motion).
// Kept in its own module so the layout's shared bundle does not pull in page-specific client code.
import { usePathname } from "next/navigation";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return <div key={path} className="ui-pt">{children}</div>;
}
