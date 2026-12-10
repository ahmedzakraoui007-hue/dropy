import type { Dict } from "@/lib/i18n";
import type { SearchLabels } from "./SearchBox";

export function searchLabels(t: Dict, long = false): SearchLabels {
  return {
    unavailable: t.outOfStock,
    clear: t.clearSearch,
    placeholder: long ? t.searchPlaceholderLong : t.searchPlaceholder,
    button: t.search,
    products: t.suggestProducts,
    all: t.suggestAll("{q}"),
    recent: t.recent,
    shopsOne: t.inShops(1),
    shopsMany: t.inShops(7).replace("7", "{n}"),
  };
}
