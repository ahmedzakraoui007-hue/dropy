"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

const KEEP = /^(utm_[a-z]+|source|ref)$/;

function clean(event: BeforeSendEvent) {
  const url = new URL(event.url);
  if (/^\/(ar\/)?espace-para(\/|$)/.test(url.pathname)) return null;
  for (const key of [...url.searchParams.keys()]) if (!KEEP.test(key)) url.searchParams.delete(key);
  return { ...event, url: url.toString() };
}

export default function SiteAnalytics() {
  return <Analytics beforeSend={clean} />;
}
