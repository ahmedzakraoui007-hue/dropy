"use client";

import { usePathname } from "next/navigation";

export default function HideOnHome({ children, mobileOnly = false }: { children: React.ReactNode; mobileOnly?: boolean }) {
  const path = (usePathname() || "/").replace(/^\/fr(?=\/|$)/, "") || "/";
  if (path === "/" || path === "/ar" || path === "/ar/") return mobileOnly ? <div className="hidden md:block">{children}</div> : null;
  return <>{children}</>;
}
