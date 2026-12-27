"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link, { useLinkStatus } from "next/link";
import { useRouter } from "next/navigation";

function NavigationStatus({ label }: { label: string }) {
  const { pending } = useLinkStatus();
  return <span role="status" className={pending
    ? "pointer-events-none absolute inset-x-2 bottom-2 z-10 rounded-xl bg-brand-deep px-2 py-3 text-center text-sm font-semibold text-white"
    : "sr-only"}>{pending ? label : ""}</span>;
}

export default function ProductCardLink({ href, className, children, loading }: { href: string; className: string; children: ReactNode; loading: string }) {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const warmedAt = useRef(0);
  const cancel = () => clearTimeout(timer.current);
  useEffect(() => () => clearTimeout(timer.current), []);
  const warm = () => {
    if (Date.now() - warmedAt.current < 25_000) return;
    cancel();
    timer.current = setTimeout(() => {
      warmedAt.current = Date.now();
      router.prefetch(href);
    }, 140);
  };

  return <Link href={href} className={className} prefetch={false}
    onPointerEnter={(event) => { if (event.pointerType === "mouse") warm(); }}
    onPointerLeave={cancel} onFocus={warm} onBlur={cancel}>
    {children}
    <NavigationStatus label={loading} />
  </Link>;
}
