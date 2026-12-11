export async function metricPages<T>(page: (start: number, end: number) => PromiseLike<{ data: T[] | null; error: unknown }>, maxPages = 100) {
  const rows: T[] = [];
  for (let p = 0; p < maxPages; p++) {
    const { data, error } = await page(rows.length, rows.length + 499);
    if (error) throw error;
    if (!data) throw new Error("Missing partner metrics");
    rows.push(...data);
    if (data.length < 500) return rows;
  }
  return rows;
}

export function monthlySales<T extends { cancelled: boolean; currency: string; created_at: string; total: number }>(rows: T[], pct: number) {
  const monthKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Africa/Tunis" }).slice(0, 7);
  const months = new Map<string, { month: string; orders: number; revenue: number; commission: number }>();
  for (const r of rows) {
    if (r.cancelled) continue;
    const k = monthKey(new Date(r.created_at));
    const e = months.get(k) || { month: k, orders: 0, revenue: 0, commission: 0 };
    e.orders++;
    if (r.currency === "TND") e.revenue = (Math.round(e.revenue * 1000) + Math.round(r.total * 1000)) / 1000;
    e.commission = Math.round(e.revenue * pct) / 100;
    months.set(k, e);
  }
  const current = monthKey(new Date());
  return { rows, months: [...months.values()].sort((a, b) => b.month.localeCompare(a.month)), thisMonth: months.get(current) || { month: current, orders: 0, revenue: 0, commission: 0 } };
}
