"use client";

import { usePathname } from "next/navigation";

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = (usePathname() || "/").replace(/^\/fr(?=\/|$)/, "") || "/";
  if (/^\/(ar\/)?espace-para(\/|$)/.test(path) && !/\/(connexion|auth)(\/|$)/.test(path)) return null;
  return <>{children}</>;
}
