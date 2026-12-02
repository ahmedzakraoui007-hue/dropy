"use client";

import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";

export default function ShareButtons({ url, text, labels }: { url: string; text: string; labels: { share: string; whatsapp: string; facebook: string; copy: string; copied: string } }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };
  const native = async () => {
    try {
      if (navigator.share) await navigator.share({ url, text });
      else await copy();
    } catch {}
  };
  const link = "items-center gap-1.5 text-sm text-ink-soft hover:text-brand";
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <button type="button" onClick={native} className={`${link} inline-flex sm:hidden`}>
        <Share2 className="h-4 w-4" />
        {labels.share}
      </button>
      <span className="hidden text-sm text-ink-soft sm:inline">{labels.share} :</span>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noopener" className={`${link} hidden sm:inline-flex`}>
        {labels.whatsapp}
      </a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener" className={`${link} hidden sm:inline-flex`}>
        {labels.facebook}
      </a>
      <button type="button" onClick={copy} className={`${link} hidden sm:inline-flex`}>
        {copied ? <Check className="h-4 w-4 text-brand" /> : <Link2 className="h-4 w-4" />}
        {copied ? labels.copied : labels.copy}
      </button>
    </div>
  );
}
