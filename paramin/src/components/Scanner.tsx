"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Search, X } from "lucide-react";

type Labels = { start: string; stop: string; hint: string; looking: string; notFound: string; searchInstead: string; noCamera: string; manual: string; placeholder: string; go: string };
type Detector = { detect: (src: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type Status = "idle" | "scanning" | "looking" | "network" | "missing" | "error";

const FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e"];
const digits = (s:string) => s.replace(/[٠-٩۰-۹]/g, d => String(d.charCodeAt(0) & 15));
const valid = (code: string) => /^\d{8,14}$/.test(code);

export default function Scanner({ productBase, searchBase, labels, query = "" }: { productBase: string; searchBase: string; labels: Labels; query?: string }) {
  const router = useRouter();
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  const video = useRef<HTMLVideoElement>(null);
  const stopRef = useRef<() => void>(() => {});
  const busy = useRef(false);
  const [status, setStatus] = useState<Status>("idle");
  const [code, setCode] = useState("");
  const [manual, setManual] = useState("");

  const stop = useCallback(() => {
    stopRef.current();
    stopRef.current = () => {};
  }, []);

  useEffect(() => stop, [stop]);

  const lookup = useCallback(
    async (raw: string) => {
      const c = digits(raw).replace(/\D/g, "");
      if (!valid(c) || busy.current) return;
      busy.current = true;
      stop();
      setCode(c);
      setStatus("looking");
      if (navigator.vibrate) navigator.vibrate(60);
      try {
        const r = await fetch(`/api/ean?code=${c}`, {signal:AbortSignal.timeout(10000)});
        if(!r.ok) throw Error();
        const j = (await r.json()) as { slug: string | null };
        if (j.slug) {
          router.push(`${productBase}${j.slug}?${query}source=scan`);
          return;
        }
        setStatus("missing");
      } catch {
        setStatus("network");
      } finally {
        busy.current = false;
      }
    },
    [productBase, query, router, stop],
  );

  const start = useCallback(async () => {
    stop();
    let alive = true;
    stopRef.current = () => { alive = false; };
    setStatus("scanning");
    setCode("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      const el = video.current;
      const tracks = () => stream.getTracks().forEach((tr) => tr.stop());
      if (!alive || !el) return tracks();
      stopRef.current = () => {
        alive = false;
        tracks();
        el.srcObject = null;
      };
      el.srcObject = stream;
      await el.play();
      const Native = (window as unknown as { BarcodeDetector?: { new (o: { formats: string[] }): Detector; getSupportedFormats?: () => Promise<string[]> } }).BarcodeDetector;
      const supported = Native?.getSupportedFormats ? await Native.getSupportedFormats().catch(() => []) : [];
      if (!alive) return;
      if (Native && FORMATS.some((f) => supported.includes(f))) {
        const det = new Native({ formats: FORMATS.filter((f) => supported.includes(f)) });
        const tick = async () => {
          if (!alive) return;
          try {
            const hit = (await det.detect(el)).find((b) => valid(b.rawValue));
            if (alive && hit) return void lookup(hit.rawValue);
          } catch {}
          setTimeout(tick, 180);
        };
        tick();
        return;
      }
      const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([import("@zxing/browser"), import("@zxing/library")]);
      if (!alive) return;
      const hints = new Map();
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E]);
      const reader = new BrowserMultiFormatReader(hints, { delayBetweenScanAttempts: 150 });
      const controls = await reader.decodeFromVideoElement(el, (res) => {
        if (res && alive) lookup(res.getText());
      });
      if (!alive) return controls.stop();
      const release = stopRef.current;
      stopRef.current = () => {
        release();
        controls.stop();
      };
    } catch {
      if (!alive) return;
      stop();
      setStatus("error");
    }
  }, [lookup, stop]);

  const ar = productBase.startsWith("/ar/");
  const [photoError, setPhotoError] = useState(false);
  const [reading,setReading]=useState(false);
  const [label,setLabel]=useState<string|null>(null);
  const allowLabel=searchBase.endsWith("/recherche");
  async function photo(file: File) {
    setPhotoError(false);
    setLabel(null);
    setStatus("looking");
    try {
      if (file.size > 12 * 1024 * 1024 || !/^image\/(jpeg|webp|png|heic|heif)$/i.test(file.type)) throw Error();
      const bitmap = await createImageBitmap(file);
      try {
        const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([import("@zxing/browser"), import("@zxing/library")]);
        const hints = new Map();
        hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E]);
        hints.set(DecodeHintType.TRY_HARDER, true);
        const reader = new BrowserMultiFormatReader(hints);
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 2048 / Math.max(bitmap.width, bitmap.height));
        for (const rotate of [false, true]) {
          canvas.width = (rotate ? bitmap.height : bitmap.width) * scale;
          canvas.height = (rotate ? bitmap.width : bitmap.height) * scale;
          const ctx = canvas.getContext("2d")!;
          if (rotate) { ctx.translate(canvas.width,0); ctx.rotate(Math.PI / 2); }
          ctx.drawImage(bitmap,0,0,bitmap.width*scale,bitmap.height*scale);
          try {
            const value = reader.decodeFromCanvas(canvas).getText();
            if (valid(value)) return await lookup(value);
          } catch {}
        }
        if(!allowLabel) throw Error();
        setReading(true);
        const {readLabel}=await import("@/lib/read-label");
        const text=await readLabel(bitmap);
        setLabel(text);
        setStatus("idle");
      } finally { bitmap.close();setReading(false); }
    } catch { setStatus("idle"); setPhotoError(true); }
  }

  const scanning = status === "scanning";

  return (
    <div aria-busy={!ready} className="mt-5 aria-busy:opacity-60">
      <div className={`relative overflow-hidden rounded-3xl bg-ink ${scanning ? "aspect-[3/4] sm:aspect-video" : "hidden"}`}>
        <video ref={video} muted playsInline className="h-full w-full object-cover" />
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="relative h-32 w-4/5 rounded-2xl border-[3px] border-white/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]">
            <span className="scan-line absolute inset-x-3 top-1/2 h-0.5 bg-[#9ff0bd]" />
          </div>
        </div>
        <p className="absolute inset-x-0 bottom-4 text-center text-sm font-medium text-white">{labels.hint}</p>
        <button type="button" onClick={() => { stop(); setStatus("idle"); }} aria-label={labels.stop} className="absolute end-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-black/50 text-white">
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      {!scanning ? (
        <button type="button" onClick={() => { setPhotoError(false); setLabel(null); void start(); }} disabled={!ready || status === "looking"} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand px-5 py-4 text-lg font-semibold text-white shadow-[0_8px_20px_-8px_rgba(6,122,52,0.6)] hover:bg-brand-deep disabled:opacity-60">
          <Camera className="h-6 w-6" aria-hidden />
          {reading ? (ar?"نقرا اسم المنتج…":"Lecture du nom sur l’emballage…") : status === "looking" ? labels.looking : labels.start}
        </button>
      ) : null}

      {status !== "looking" && !scanning && <>
        <label className="mt-3 flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-brand py-3 font-semibold text-brand focus-within:ring-2">
          <ImagePlus aria-hidden className="size-5" />
          {allowLabel ? (ar?"صورة المنتج أو الباركود":"Photo du produit ou du code-barres") : ar ? "صورة الباركود" : "Importer une photo du code-barres"}
          <input type="file" disabled={!ready} className="sr-only" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" onChange={event => {
            const file=event.target.files?.[0];
            event.target.value="";
            if(file) void photo(file);
          }}/>
        </label>
        <p className="mt-2 text-center text-xs text-ink-soft">{ar ? "الصورة تبقى في جهازك · 12 ميغا كحد أقصى" : "La photo reste sur votre appareil · 12 Mo maximum"}</p>
      </>}
      {label!==null && <form className="mt-4 rounded-2xl bg-brand-tint p-4" onSubmit={event=>{
        event.preventDefault();
        if(label.trim().length>=2) router.push(searchBase+"?q="+encodeURIComponent(label.trim()));
      }}>
        <label htmlFor="scan-label" className="text-sm font-semibold">{ar?"ثبّت في اسم المنتج قبل البحث":"Vérifiez le nom avant la recherche"}</label>
        <input id="scan-label" dir="auto" className="mt-2 w-full rounded-xl border border-line bg-paper p-3" maxLength={80} value={label} onChange={e=>setLabel(e.target.value)} placeholder={ar?"اكتب الماركة واسم المنتج":"Saisissez la marque et le produit"}/>
        <button disabled={label.trim().length<2} className="mt-2 min-h-11 w-full rounded-xl bg-brand p-2 font-semibold text-white disabled:opacity-50">{ar?"قارن الأسعار":"Comparer les prix"}</button>
      </form>}
      <div aria-live="polite">
        {photoError && <p role="alert" className="mt-3 text-sm text-deal">{ar ? "صوّر الباركود بوضوح أو اكتب الرقم." : "Photo illisible. Cadrez le code-barres en entier ou saisissez son numéro."}</p>}
        {status === "network" && <div role="alert" className="mt-3 rounded-xl bg-mist p-3">
          {ar?"تعذّر التحقق من الباركود.":"Vérification du code indisponible."}
          <button type="button" className="ms-2 min-h-11 font-semibold text-brand underline" onClick={()=>lookup(code)}>{ar?"عاود المحاولة":"Réessayer"}</button>
        </div>}
        {status === "error" ? <p className="mt-3 rounded-xl bg-deal-tint px-4 py-3 text-sm text-deal">{labels.noCamera}</p> : null}
        {status === "missing" ? (
          <div className="mt-3 rounded-xl border border-line px-4 py-3 text-sm">
            <p className="num">{labels.notFound.replace("{code}", code)}</p>
            <Link href={searchBase} className="mt-2 inline-flex items-center gap-1.5 font-semibold text-brand hover:underline">
              <Search className="h-4 w-4" aria-hidden />
              {labels.searchInstead}
            </Link>
          </div>
        ) : null}
      </div>

      <form
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          lookup(manual);
        }}
      >
        <label htmlFor="ean" className="text-sm font-medium">{labels.manual}</label>
        <div className="mt-1.5 flex gap-2">
          <input id="ean" disabled={!ready || status==="looking"} aria-busy={!ready} inputMode="numeric" autoComplete="off" dir="ltr" value={manual} onChange={(e) => setManual(digits(e.target.value).replace(/[^\d\s]/g, ""))} placeholder={labels.placeholder} className="min-w-0 flex-1 rounded-xl border border-line px-3 py-2.5 num focus:border-brand focus:outline-none" />
          <button type="submit" disabled={!ready || status==="looking" || !valid(manual.replace(/\D/g, ""))} className="rounded-xl bg-ink px-4 py-2.5 font-semibold text-white disabled:opacity-40">
            {labels.go}
          </button>
        </div>
      </form>
    </div>
  );
}
