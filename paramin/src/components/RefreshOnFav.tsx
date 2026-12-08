"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RefreshOnFav() {
  const router = useRouter();
  useEffect(() => {
    const go = () => router.refresh();
    window.addEventListener("pm-fav", go);
    return () => window.removeEventListener("pm-fav", go);
  }, [router]);
  return null;
}
