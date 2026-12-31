export const wooBasketShops = new Set("parahealth paraexpert mapara belybox purepara parapro paraplume paradubonheur pcommepara soinbeaute parapharmacie-tn multibio parafarabi paraessentiel paylesspara lesorchidees pharmaconseil k-pharma instant-sante para-cleopatre silinapara verttige medcare".split(" "));
export const shopifyBasketShops = new Set(["laparadulac", "lagrandepara"]);

export function supportsGroupedBasket(shop: string) {
  return wooBasketShops.has(shop) || shopifyBasketShops.has(shop)
    || (shop === "mypharmacy" && process.env.PARAMINI_MYPHARMACY_GROUPED_CART === "1");
}

export function allowsWooQuantity(quantity: number, product: {
  sold_individually?: boolean;
  low_stock_remaining?: number | null;
  is_on_backorder?: boolean;
  add_to_cart?: { minimum?: number; maximum?: number; multiple_of?: number };
}) {
  const { minimum, maximum, multiple_of } = product.add_to_cart ?? {};
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return false;
  if (product.sold_individually && quantity > 1) return false;
  if (minimum && quantity < minimum) return false;
  if (maximum && maximum > 0 && quantity > maximum) return false;
  if (multiple_of && quantity % multiple_of !== 0) return false;
  return product.is_on_backorder || product.low_stock_remaining == null || quantity <= product.low_stock_remaining;
}

export function partnerCartPath(shop:string, lines:string[]) {
  if (!lines.length || lines.length > 60 || lines.some(line=>!/^[1-9]\d*:[1-9]\d?$/.test(line))) return null;
  if (new Set(lines.map(line=>line.split(":")[0])).size !== lines.length) return null;
  if (shopifyBasketShops.has(shop)) return "/cart/" + lines.join(",");
  if (supportsGroupedBasket(shop)) return "/checkout-link/?products=" + lines.join(",");
  return null;
}
