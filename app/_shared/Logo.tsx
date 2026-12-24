"use client";
// E8: the logo never shows as a broken image. If the file fails to load, a text wordmark takes its place.
import Image from "next/image";
import { useState } from "react";

export function Logo({ width, height, priority }: { width: number; height: number; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span style={{ font: `700 ${Math.round(height * 0.9)}px/1 var(--font-funnel-display), sans-serif`, letterSpacing: "-0.03em" }}>iconcept</span>;
  return <Image src="/iconcept-logo.png" alt="iConcept" width={width} height={height} priority={priority} onError={() => setFailed(true)} />;
}
