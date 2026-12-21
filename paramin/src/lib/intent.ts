export function searchIntent(input: string) {
  const raw = (typeof input === "string"?input:"")
    .trim()
    .replace(/^(?:n7eb|nheb|n7ib|نحب نشري|نحب ناخذ|نحب|je cherche|je voudrais|je veux|je souhaite acheter|نلوج على)\s+/iu, "")
    .replace(/[٠-٩۰-۹]/g, d => String(d.charCodeAt(0) & 15)).replace(/٫/g, ".")
    .replace(/^(?:سوم|prix de|prix du|prix des)\s+/iu,"")
    .replace(/\s+(?:في تونس|en tunisie)$/iu,"")
    .replace(/\s+(?:beh[iy]a?\s+)?b\s*(\d+(?:[.,]\d{1,3})?)\s*(?:dt|tnd|dinars?)$/iu," budget $1")
    .replace(/^(?:[أا]رخص|le moins cher)\s+(.+)$/iu,"$1 pas cher")
    .replace(/^(?:budget|ميزانية)\s*(\d{1,5}(?:[.,]\d{1,3})?)\s*(?:dt|tnd|dinars?|د\.?ت|دينار)?\s+(?!(?:dt|tnd|dinars?|د\.?ت|دينار)$)(?:pour |لشراء )?(.+)$/iu,"$2 budget $1")
    .replace(/\s+(?:pour |à |بـ?\s*)?(\d{1,5}(?:[.,]\d{1,3})?)\s*(?:dt|tnd|dinars?|د\.?ت|دينار)\s*(?:max(?:imum)?|au plus|بالكثير)$/iu," budget $1")
    .replace(/\s+(?:avec un budget de|avec un budget|بميزانية|في حدود)\s+/iu," budget ")
    .replace(/^(?:un|une|des|du)\s+/iu,"");
  const cheap =
    /(?:^|\s)(?:rkhis|r5is|pas cher(?:e|es|s)?|moins cher(?:e|es|s)?|بأقل سعر|رخيص(?:ة)?)$/iu;
  const ascending = cheap.test(raw);
  const term = raw.replace(cheap, "").trim();
  const m = term.match(
    /(?:^|\s)(ta7t|taht|moins de|sous|<|jusqu['’]à|max(?:imum)?|budget|ميزانية|[أا]قل من|تحت|حتى)\s*(\d{1,5}(?:[.,]\d{1,3})?)\s*(?:dt|tnd|dinars?|د\.?ت|دينار)?$/iu,
  );
  if (!m) return { q: term, ascending, max: undefined };
  const amount = Math.round(Number(m[2].replace(",", ".")) * 1000);
  const strict = /^(?:ta7t|taht|moins de|sous|<|[أا]قل من|تحت)$/iu.test(m[1]);
  return {
    q: term.slice(0, m.index).trim(),
    ascending,
    max: Math.max(0, amount - Number(strict)) / 1000,
  };
}
