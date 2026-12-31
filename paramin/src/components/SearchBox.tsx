"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { recentTerms } from "@/lib/customer-input";
import { Mic, ScanBarcode, Clock, Search, Tag, LayoutGrid, X } from "lucide-react";

type Suggest = {
  products: { slug: string; title: string; brand: string | null; image: string | null; price: number | null; shops: number; inStock: boolean }[];
  brands: { slug: string; name: string; count: number }[];
  categories: { id: string; name: string }[];
};

export type SearchLabels = { unavailable: string; clear: string; placeholder: string; button: string; products: string; all: string; recent: string; shopsOne: string; shopsMany: string };

const RECENT_KEY = "paramin:recent";

function readRecent(): string[] {
  try {
    return recentTerms(JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"));
  } catch {
    return [];
  }
}

function pushRecent(q: string) {
  try {
    const list = [q, ...readRecent().filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {}
}

const price = (n: number | null) => (n == null ? "" : `${n.toFixed(3).replace(".", ",")} DT`);

export default function SearchBox({ lang, labels, defaultValue = "", size = "md", autoFocus = false }: { lang: "fr" | "ar"; labels: SearchLabels; defaultValue?: string; size?: "md" | "lg"; autoFocus?: boolean }) {
  const router = useRouter();
  const prefix = lang === "ar" ? "/ar" : "";
  const [q, setQ] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<Suggest | null>(null);
  const [active, setActive] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const input = inputRef.current;
    if (!input || document.activeElement !== input) return;
    setQ(input.value);
    setRecent(readRecent());
    setOpen(true);
  }, []);
  const listId = useId();
  const big = size === "lg";
  const [voice,available]=useState(false);
  const [listening,listen]=useState(false);
  const [problem,fail]=useState(false);
  type Speech={lang:string;start:()=>void;abort:()=>void;onresult:(e:{results:{transcript:string}[][]})=>void;onerror:()=>void;onend:()=>void};
  const speech=useRef<Speech|null>(null);
  useEffect(()=>{
    if(!big)return;
    const policy = (document as Document & {featurePolicy?: {allowsFeature: (feature: string) => boolean}}).featurePolicy;
    if (policy && !policy.allowsFeature("microphone")) return;
    const w=window as Window & {SpeechRecognition?:new()=>Speech;webkitSpeechRecognition?:new()=>Speech};
    const Recognition=w.SpeechRecognition||w.webkitSpeechRecognition;
    if(!Recognition)return;
    try{speech.current=new Recognition();available(true)}catch{return}
    return ()=>speech.current?.abort();
  },[big]);
  function dictate(){
    const r=speech.current;
    if(!r)return;
    if(listening){r.abort();return}
    r.lang=lang==="ar"?"ar-TN":"fr-FR";
    r.onresult=e=>{setQ(e.results[0][0].transcript.trim().slice(0,120));setOpen(true);inputRef.current?.focus()};
    r.onend=()=>listen(false);
    r.onerror=()=>{fail(true);listen(false)};
    try{fail(false);r.start();listen(true)}catch{fail(true);listen(false)}
  }

  useEffect(() => {
    const term = q.trim();
    if (!open || term.length < 2) {
      setData(null);
      return;
    }
    setData(null);
    setActive(-1);
    const ctrl = new AbortController();
    const id = setTimeout(() => {
      fetch(`/api/suggest?lang=${lang}&q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((r) => r.ok ? r.json() : null)
        .then((d: Suggest) => {
          if (ctrl.signal.aborted || !d) return;
          setData(d);
          setActive(-1);
        })
        .catch(() => {});
    }, 140);
    return () => {
      clearTimeout(id);
      ctrl.abort();
    };
  }, [q, lang, open]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const items = useMemo(() => {
    const list: { href: string; key: string }[] = [];
    if (q.trim().length < 2) {
      for (const r of recent) list.push({ key: `r:${r}`, href: `${prefix}/recherche?q=${encodeURIComponent(r)}` });
      return list;
    }
    if (!data) return list;
    for (const c of data.categories) list.push({ key: `c:${c.id}`, href: `${prefix}/categorie/${c.id}` });
    for (const b of data.brands) list.push({ key: `b:${b.slug}`, href: `${prefix}/marque/${b.slug}` });
    for (const p of data.products) list.push({ key: `p:${p.slug}`, href: `${prefix}/produit/${p.slug}` });
    list.push({ key: "all", href: `${prefix}/recherche?q=${encodeURIComponent(q.trim())}` });
    return list;
  }, [data, q, recent, prefix]);

  const go = (href: string) => {
    const selected = items.find(item => item.href === href && item.key.startsWith("r:"));
    if (selected) pushRecent(selected.key.slice(2));
    else if (q.trim()) pushRecent(q.trim());
    setActive(-1);
    setOpen(false);
    router.push(href);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (open && active >= 0 && items[active]) return go(items[active].href);
    const term = q.trim();
    go(term ? `${prefix}/recherche?q=${encodeURIComponent(term)}` : `${prefix}/recherche`);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) setOpen(true);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const idxOf = (key: string) => items.findIndex((i) => i.key === key);
  const option = (key: string) => ({
    id: listId + "-" + idxOf(key),
    role: "option",
    "aria-selected": idxOf(key) === active,
    tabIndex: -1,
  });
  useEffect(() => {
    if (open && active >= 0) document.getElementById(listId + "-" + active)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);
  const rowCls = (key: string) => `flex w-full items-center gap-3 px-4 py-2 text-start transition ${idxOf(key) === active ? "bg-mist" : "hover:bg-mist"}`;
  const showPanel = open && items.length > 0;

  return (
    <div ref={boxRef} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }} className="relative w-full">
      <form action={prefix+"/recherche"} method="get" onSubmit={submit} role="search" className={`flex w-full items-stretch overflow-hidden rounded-lg border-2 border-ink bg-paper focus-within:ring-4 focus-within:ring-sun ${big ? "h-16" : "h-11"}`}>
        <Search className={`ms-3 hidden shrink-0 self-center sm:block text-ink-soft ${big ? "h-5 w-5" : "h-4 w-4"}`} aria-hidden />
        <input
          ref={inputRef}
          name="q"
          value={q}
          autoFocus={autoFocus}
          autoComplete="off"
          maxLength={120}
          enterKeyHint="search"
          onChange={(e) => {
            setActive(-1);
            setData(null);
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setActive(-1);
            setRecent(readRecent());
            setOpen(true);
          }}
          onKeyDown={onKey}
          placeholder={big?(lang==="ar"?"مثلاً شامبو تحت 40 دت":"Ex. gel sous 40 DT"):labels.placeholder}
          aria-label={labels.placeholder}
          aria-expanded={showPanel}
          aria-controls={showPanel ? listId : undefined}
          aria-activedescendant={showPanel && items[active] ? listId + "-" + active : undefined}
          aria-autocomplete="list"
          role="combobox"
          className={`min-w-0 flex-1 bg-transparent px-2 outline-none placeholder:text-ink-soft/70 ${big ? "text-base sm:text-lg" : "text-[15px]"}`}
        />
        {q ? (
          <button type="button" onClick={() => { setActive(-1); setQ(""); inputRef.current?.focus(); }} aria-label={labels.clear} className="grid size-11 shrink-0 place-items-center self-center rounded-full text-ink-soft hover:bg-mist">
            <X className="h-4 w-4" />
          </button>
        ) : null}
        {big&&!q&&<a href={prefix+"/scanner"} aria-label={lang==="ar"?"مسح المنتج":"Scanner un produit"} className="grid w-11 shrink-0 place-items-center text-brand-deep sm:hidden"><ScanBarcode size={20}/></a>}
        <button aria-label={labels.button} className={`grid min-w-12 shrink-0 place-items-center px-3 font-bold transition sm:px-6 ${big ? "bg-sun text-ink hover:bg-[#ffe45c]" : "bg-brand text-paper hover:bg-brand-deep"}`}>
          <Search className="size-5 sm:hidden" aria-hidden />
          <span className="hidden sm:inline">{labels.button}</span>
        </button>
      </form>
      {big&&voice&&<button type="button" aria-pressed={listening} className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white" onClick={dictate}><Mic size={16}/>{listening?(lang==="ar"?"إيقاف":"Arrêter"):(lang==="ar"?"بحث صوتي":"Dicter ma recherche")}</button>}
      {problem&&<p role="status" className={"text-sm " + (big ? "text-white" : "")}>{lang==="ar"?"تعذر الإملاء. اكتب بحثك.":"Dictée indisponible. Saisissez votre recherche."}</p>}

      {showPanel ? (
        <div id={listId} role="listbox" aria-label={labels.placeholder} className="absolute inset-x-0 top-full z-50 mt-1 max-h-[min(55dvh,26rem)] overflow-auto overscroll-contain rounded-lg border-2 border-ink bg-paper py-2 text-ink shadow-lg">
          {q.trim().length < 2 ? (
            <>
              <div className="flex items-center justify-between gap-2 px-4 text-xs text-ink-soft">
                <span>{labels.recent}</span>
                <button type="button" className="min-h-11 font-semibold text-brand-deep underline" onClick={() => {
                  try { localStorage.removeItem(RECENT_KEY); } catch {}
                  inputRef.current?.focus();
                  setRecent([]);
                  setActive(-1);
                }}>{lang === "ar" ? "مسح السجل" : "Effacer l’historique"}</button>
              </div>
              {recent.map((r) => (
                <button {...option("r:" + r)} key={r} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setQ(r); go(`${prefix}/recherche?q=${encodeURIComponent(r)}`); }} className={rowCls(`r:${r}`)}>
                  <Clock className="h-4 w-4 text-ink-soft" />
                  <span className="text-sm">{r}</span>
                </button>
              ))}
            </>
          ) : data ? (
            <>
              {data.categories.length || data.brands.length ? (
                <div className="flex flex-wrap gap-2 px-4 pb-2 pt-1">
                  {data.categories.map((c) => (
                    <button {...option("c:" + c.id)} key={c.id} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => go(`${prefix}/categorie/${c.id}`)} className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-sm ${idxOf(`c:${c.id}`) === active ? "border-brand bg-brand-tint" : "border-line hover:border-brand"}`}>
                      <LayoutGrid className="h-3.5 w-3.5 text-brand" />
                      {c.name}
                    </button>
                  ))}
                  {data.brands.map((b) => (
                    <button {...option("b:" + b.slug)} key={b.slug} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => go(`${prefix}/marque/${b.slug}`)} className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-sm ${idxOf(`b:${b.slug}`) === active ? "border-brand bg-brand-tint" : "border-line hover:border-brand"}`} dir="ltr">
                      <Tag className="h-3.5 w-3.5 text-brand" />
                      {b.name} <span className="text-ink-soft">{b.count}</span>
                    </button>
                  ))}
                </div>
              ) : null}
              {data.products.length ? <p className="px-4 pb-1 pt-1 text-xs text-ink-soft">{labels.products}</p> : null}
              {data.products.map((p) => (
                <button {...option("p:" + p.slug)} key={p.slug} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => go(`${prefix}/produit/${p.slug}`)} className={rowCls(`p:${p.slug}`)}>
                  <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded border border-line bg-paper">{p.image ? <img src={p.image} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = "none"; }} className="h-full w-full object-contain p-1 mix-blend-multiply" /> : null}</span>
                  <span className="min-w-0 flex-1">
                    {p.brand ? <span className="block text-[11px] uppercase text-ink-soft">{p.brand}</span> : null}
                    <span className="block truncate text-sm" dir="auto">{p.title}</span>
                  </span>
                  <span className="shrink-0 text-end">
                    <span className="block text-sm font-semibold num">{p.inStock ? price(p.price) : labels.unavailable}</span>
                    <span className="block text-[11px] text-ink-soft">{(p.shops > 1 ? labels.shopsMany : labels.shopsOne).replace("{n}", String(p.shops))}</span>
                  </span>
                </button>
              ))}
              <button {...option("all")} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => go(`${prefix}/recherche?q=${encodeURIComponent(q.trim())}`)} className={`${rowCls("all")} mt-1 border-t border-line pt-3 font-medium text-brand`}>
                <Search className="h-4 w-4" />
                <span className="text-sm">{labels.all.replace("{q}", q.trim())}</span>
              </button>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
