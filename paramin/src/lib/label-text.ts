export function labelText(raw: string) {
  const words = raw
    .split(/\s+/)
    .filter((word) => !/@|https?:|www\.|\d{6}/i.test(word))
    .map((word) => word.replace(/[^a-zA-ZÀ-ÿ0-9+-]/g, ""))
    .filter(
      (word) =>
        word.length >= 2 && word.length <= 30 && /[a-zA-ZÀ-ÿ]/.test(word),
    );
  return Array.from(new Set(words)).slice(0, 6).join(" ").slice(0, 80).trim();
}
