"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function HideOnHome({ children, mobileOnly = false, until }: { children: React.ReactNode; mobileOnly?: boolean; until?: string }) {
  const path = (usePathname() || "/").replace(/^\/fr(?=\/|$)/, "") || "/";
  const [passed, setPassed] = useState(false);
  useEffect(() => {
    const el = until ? document.getElementById(until) : null;
    if (!el) return setPassed(false);
    const io = new IntersectionObserver(([e]) => setPassed(!e.isIntersecting && e.boundingClientRect.top < 200), { rootMargin: "-120px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [until, path]);
  if (path === "/" || path === "/ar" || path === "/ar/") return mobileOnly ? <div className="hidden md:block">{children}</div> : passed ? <div className="hidden md:contents">{children}</div> : null;
  return <>{children}</>;
}
