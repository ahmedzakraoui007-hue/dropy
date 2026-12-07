"use client";

import { useState } from "react";
import { Loader2, Search, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type Match = { id: string; title: string; brand: string | null; ean: string | null; size: string | null; categoryLabel: string; images: string[]; minPrice: number | null; medianPrice: number | null; shops: number; url: string };
type Row = { line: string; options: Match[]; pick: number; price: string; on: boolean };

const suggested = (m?: Match) => (m ? String(Math.round((m.medianPrice ?? m.minPrice ?? 0) * 10) / 10 || "") : "");

export default function ParaminiImport({ storeId, listed, onDone }: { storeId: string; listed: boolean; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [withImages, setWithImages] = useState(false);
  const call = (body: unknown) => fetch(`/api/admin/client-stores/${storeId}/paramini`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(async (r) => ({ ok: r.ok, data: await r.json() }));

  const lookup = async () => {
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    setBusy(true);
    const { ok, data } = await call({ action: "lookup", lines });
    setBusy(false);
    if (!ok) return toast.error(data.error || "Recherche impossible");
    setRows((data.items || []).map((it: { line: string; match: Match | null; alternatives: Match[] }) => {
      const options = [it.match, ...(it.alternatives || [])].filter(Boolean) as Match[];
      return { line: it.line, options, pick: 0, price: suggested(options[0]), on: options.length > 0 };
    }));
  };

  const importRows = async () => {
    const items = rows.filter((r) => r.on && r.options[r.pick]).map((r) => {
      const m = r.options[r.pick];
      return { name: m.title, brand: m.brand, gtin: m.ean, category: m.categoryLabel, price: Number(r.price.replace(",", ".")), images: m.images };
    });
    if (!items.length) return;
    setBusy(true);
    const { ok, data } = await call({ action: "import", items, withImages });
    setBusy(false);
    if (!ok) return toast.error(data.error || "Import impossible");
    toast.success(`${data.imported} produit(s) importé(s)`);
    setRows([]);
    setText("");
    onDone();
  };

  const toggleListed = async () => {
    const { ok, data } = await call({ action: "listed", listed: !listed });
    if (!ok) return toast.error(data.error || "Modification impossible");
    toast.success(data.listed ? "Boutique affichée sur Paramini" : "Boutique retirée de Paramini");
    onDone();
  };

  const set = (i: number, patch: Partial<Row>) => setRows((prev) => prev.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <div className="rounded-lg border border-dashed p-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">Paramini</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={listed ? "default" : "outline"} onClick={toggleListed}>{listed ? "Affichée sur Paramini" : "Afficher sur Paramini"}</Button>
          <Button size="sm" variant="outline" onClick={() => setOpen((o) => !o)}>Importer depuis le catalogue Paramini</Button>
        </div>
      </div>
      {open && (
        <div className="mt-3 space-y-3">
          <p className="text-xs text-muted-foreground">Une ligne par produit : nom (« Avène Cicalfate crème 40 ml ») ou code-barres. 300 lignes maximum. Parapharmacies uniquement, aucun médicament.</p>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} className="w-full rounded-md border bg-background p-2 font-mono text-xs" placeholder={"3282770204667\nUriage Hyséac gel nettoyant 150 ml"} />
          <Button size="sm" onClick={lookup} disabled={busy}>{busy ? <Loader2 className="me-1 h-4 w-4 animate-spin" /> : <Search className="me-1 h-4 w-4" />}Rechercher</Button>
          {rows.length > 0 && (
            <>
              <div className="max-h-[420px] overflow-auto rounded-md border">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-muted text-left">
                    <tr><th className="p-2" /><th className="p-2">Ligne</th><th className="p-2">Produit trouvé</th><th className="p-2">Prix conseillé (DT)</th></tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => {
                      const m = r.options[r.pick];
                      return (
                        <tr key={i} className="border-t align-top">
                          <td className="p-2"><input type="checkbox" checked={r.on} disabled={!m} onChange={(e) => set(i, { on: e.target.checked })} /></td>
                          <td className="p-2 text-muted-foreground">{r.line}</td>
                          <td className="p-2">
                            {m ? (
                              <>
                                <select value={r.pick} onChange={(e) => { const pick = Number(e.target.value); set(i, { pick, price: suggested(r.options[pick]) }); }} className="w-full rounded border bg-background p-1">
                                  {r.options.map((o, k) => <option key={o.id} value={k}>{o.brand ? `${o.brand} · ` : ""}{o.title}</option>)}
                                </select>
                                <span className="mt-1 block text-muted-foreground">{m.ean ? `EAN ${m.ean} · ` : ""}{m.categoryLabel} · {m.shops} paras · min {m.minPrice ?? "—"} DT</span>
                              </>
                            ) : <span className="text-destructive">Introuvable : à créer à la main</span>}
                          </td>
                          <td className="p-2"><input value={r.price} onChange={(e) => set(i, { price: e.target.value })} className="w-24 rounded border bg-background p-1" inputMode="decimal" /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <label className="flex items-start gap-2 text-xs">
                <input type="checkbox" checked={withImages} onChange={(e) => setWithImages(e.target.checked)} className="mt-0.5" />
                <span>Reprendre les photos du catalogue. À cocher seulement avec des photos fournies ou autorisées par la marque : les photos du catalogue sont hébergées par d&apos;autres parapharmacies. Sinon, ajoutez les photos de la para après l&apos;import.</span>
              </label>
              <Button size="sm" onClick={importRows} disabled={busy}>{busy ? <Loader2 className="me-1 h-4 w-4 animate-spin" /> : <Upload className="me-1 h-4 w-4" />}Importer {rows.filter((r) => r.on && r.options[r.pick]).length} produit(s)</Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
