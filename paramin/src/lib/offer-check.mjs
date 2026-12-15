export function matchPresentation(title, offers) {
  const size = title.match(/\b(\d+)\s*ampoules?\s*(?:de|x|×)\s*(\d+(?:[.,]\d+)?)\s*ml\b/i);
  if(!size) return offers;
  const kept=offers.filter(o=>{
    const v=o.name?.match(/\b(\d+)\s*ampoules?\s*(?:de|x|×)\s*(\d+(?:[.,]\d+)?)\s*ml\b/i);
    return !v || (+v[1]===+size[1] && Number(v[2].replace(",","."))===Number(size[2].replace(",",".")));
  });
  return kept.length && kept.length!==offers.length ? kept : offers;
}
