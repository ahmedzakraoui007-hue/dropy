export function searchIntent(input: string) {
  const raw = (typeof input === "string"?input:"")
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
  const cheap =
    /(?:^|\s)(?:pas cher(?:e|es|s)?|moins cher(?:e|es|s)?|بأقل سعر|رخيص(?:ة)?)$/iu;
  const ascending = cheap.test(raw);
  const term = raw.replace(cheap, "").trim();
  const m = term.match(
    /(?:^|\s)(moins de|sous|<|jusqu['’]à|max(?:imum)?|budget|[أا]قل من|تحت|حتى)\s*(\d{1,5}(?:[.,]\d{1,3})?)\s*(?:dt|tnd|dinars?|د\.?ت|دينار)?$/iu,
  );
  if (!m) return { q: term, ascending, max: undefined };
  const amount = Math.round(Number(m[2].replace(",", ".")) * 1000);
  const strict = /^(?:moins de|sous|<|[أا]قل من|تحت)$/iu.test(m[1]);
  return {
    q: term.slice(0, m.index).trim(),
    ascending,
    max: Math.max(0, amount - Number(strict)) / 1000,
  };
}
