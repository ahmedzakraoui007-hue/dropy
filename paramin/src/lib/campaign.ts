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
