"use client";

import { track } from "@vercel/analytics";
import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";

export default function ShareButtons({ url, text, labels }: { url: string; text: string; labels: { share: string; whatsapp: string; facebook: string; copy: string; copied: string } }) {
  const [copied, setCopied] = useState(false);
  const [manual,setManual]=useState("");
  function invite(channel:string) {
    const link=new URL(url);
    link.searchParams.set("utm_source","paramini");
    link.searchParams.set("utm_medium","referral");
    link.searchParams.set("utm_campaign","invitation");
    link.searchParams.set("utm_content",channel);
    return link.toString();
  }
  function started(channel:string) {
    if(navigator.doNotTrack!=="1")track("Share intent",{channel});
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(invite("copy"));
      started("copy");
      setManual("");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {setManual(invite("copy"))}
  };
  const native = async () => {
    try {
      if (navigator.share) { started("native"); await navigator.share({ url:invite("native"), text }); }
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
      <a onClick={()=>started("whatsapp")} href={`https://wa.me/?text=${encodeURIComponent(`${text} ${invite("whatsapp")}`)}`} target="_blank" rel="noopener" className={`${link} inline-flex min-h-11`}>
        {labels.whatsapp}
      </a>
      <a onClick={()=>started("facebook")} href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(invite("facebook"))}`} target="_blank" rel="noopener" className={`${link} inline-flex min-h-11`}>
        {labels.facebook}
      </a>
      <button type="button" onClick={copy} className={`${link} inline-flex min-h-11`}>
        {copied ? <Check className="h-4 w-4 text-brand" /> : <Link2 className="h-4 w-4" />}
        {copied ? labels.copied : labels.copy}
      </button>
      {manual && <input readOnly aria-label={labels.copy} dir="ltr" className="w-full rounded-xl border border-line p-3" value={manual} onFocus={e=>e.currentTarget.select()}/>}
    </div>
  );
}
