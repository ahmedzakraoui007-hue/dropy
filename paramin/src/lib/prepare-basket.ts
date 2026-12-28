"use server";

import { cookies } from "next/headers";
import { getProductById, getShop } from "@/lib/catalog";
import { FAV_COOKIE, parseFavs } from "@/lib/fav";
import { getShopSettings } from "@/lib/shop-settings";
import { allowsWooQuantity, partnerCartPath, wooBasketShops, shopifyBasketShops } from "@/lib/basket-shops";

type BasketTransfer = { url: string } | { limitedProduct: string } | null;

class QuantityUnavailable extends Error {}

export async function prepareBasket(shop: string, ids: string[]): Promise<BasketTransfer> {
  if (!wooBasketShops.has(shop) && !shopifyBasketShops.has(shop)) return null;
  if (!Array.isArray(ids) || !ids.length || ids.length > 60 || new Set(ids).size !== ids.length) return null;
  const merchant = getShop(shop);
  if (!merchant) return null;
  const root = new URL(merchant.url).origin;
  const favs = parseFavs((await cookies()).get(FAV_COOKIE)?.value);
  const settings = await getShopSettings();
  const lines: string[] = [];
  const deadline = AbortSignal.timeout(12000);
  const shopify = shopifyBasketShops.has(shop);
  async function resolve(id: string) {
    const item = favs.find(f => f.id === id);
    const product = getProductById(id);
    const offer = product?.offers.find(o => o.shop === shop && o.inStock && !o.unverified);
    if (!item || !product || !offer || settings[shop]?.excluded_products?.includes(id)) throw Error();
    const url = new URL(offer.url);
    if (url.hostname.replace(/^www\./, "") !== new URL(root).hostname.replace(/^www\./, "")) throw Error();
    const slug = decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() || "");
    if (!slug) throw Error();
    const endpoint = shopify ? root + "/products/" + encodeURIComponent(slug) + ".js" : root + "/wp-json/wc/store/v1/products?slug=" + encodeURIComponent(slug);
    const res = await fetch(endpoint, { next: { revalidate: 300 }, redirect: "error", signal: deadline });
    if (!res.ok) throw Error();
    const data = await res.json();
    const quantity = item.quantity ?? 1;
    let productId;
    if (shopify) {
      if (data.handle !== slug || data.variants?.length !== 1 || !data.variants[0].available) throw Error();
      productId = data.variants[0].id;
    } else {
      const p = Array.isArray(data) && data.find(x => x.slug === slug && x.type === "simple");
      if (!p || !p.is_in_stock || !p.is_purchasable) throw Error();
      if (!allowsWooQuantity(quantity, p)) throw new QuantityUnavailable(product.title);
      productId = p.id;
    }
    if (!Number.isSafeInteger(productId) || productId <= 0) throw Error();
    return productId + ":" + quantity;
  }
  try {
    for (let i = 0; i < ids.length; i += 5) lines.push(...await Promise.all(ids.slice(i, i + 5).map(resolve)));
    const path = partnerCartPath(shop,lines);
    return path ? { url: root + path } : null;
  } catch (error) {
    return error instanceof QuantityUnavailable ? { limitedProduct: error.message } : null;
  }
}
