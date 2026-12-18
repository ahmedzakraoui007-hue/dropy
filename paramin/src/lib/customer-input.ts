export function normalizeTarget(value: string) {
  return value.trim().replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15)).replace(/[٫,]/g, ".");
}

export function validTarget(value: string, price: number) {
  const raw = normalizeTarget(value);
  return !raw || (/^\d{1,5}(?:\.\d{1,3})?$/.test(raw) && Number(raw) > 0 && Number(raw) < price);
}

export function recentTerms(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const terms = new Map<string, string>();
  for (const item of value) {
    if (typeof item !== "string") continue;
    const term = item.trim();
    if (!term || term.length > 120 || /[\uD800-\uDFFF]/u.test(term)) continue;
    if (!terms.has(term.toLowerCase())) terms.set(term.toLowerCase(), term);
    if (terms.size === 5) break;
  }
  return [...terms.values()];
}
