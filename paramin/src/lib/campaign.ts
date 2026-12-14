export const campaigns = [
  "solaire",
  "visage",
  "cheveux",
  "bebe-maman",
  "corps",
  "bucco-dentaire",
] as const;

export function campaignCategory(value: string | null) {
  const words = (value || "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean);
  return campaigns.find(
    (c) => words.includes(c) || words.includes(c.split("-")[0]),
  );
}

export function metaSource(query:URLSearchParams){
 const source=query.get("utm_source")?.trim();
 const meta=source ? /^(facebook|instagram|meta|fb|ig)([_-]ads)?$/i.test(source) : Boolean(query.get("fbclid"));
 const paid=meta && /^(paid([_-]social)?|cpc|ppc|cpm|social[_-]paid)$/i.test(query.get("utm_medium")?.trim()||"");
 return {meta,paid};
}
