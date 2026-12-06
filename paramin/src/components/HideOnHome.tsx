"use client";

import { usePathname } from "next/navigation";

export default function HideOnHome({ children }: { children: React.ReactNode }) {
  const path = usePathname() || "";
  if (path === "/" || path === "/ar" || path === "/ar/") return null;
  return <>{children}</>;
}
