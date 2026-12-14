export const wooBasketShops = new Set("parahealth paraexpert mapara mypharmacy belybox purepara parapro paraplume paradubonheur pcommepara soinbeaute parapharmacie-tn multibio parafarabi paraessentiel paylesspara lesorchidees pharmaconseil k-pharma instant-sante para-cleopatre silinapara verttige medcare".split(" "));
export const shopifyBasketShops = new Set(["laparadulac", "lagrandepara"]);

export function partnerCartPath(shop:string, lines:string[]) {
  if (!lines.length || lines.length > 60 || lines.some(line=>!/^[1-9]\d*:[1-9]\d?$/.test(line))) return null;
  if (new Set(lines.map(line=>line.split(":")[0])).size !== lines.length) return null;
  if (shopifyBasketShops.has(shop)) return "/cart/" + lines.join(",");
  if (wooBasketShops.has(shop)) return "/checkout-link/?products=" + lines.join(",");
  return null;
}
