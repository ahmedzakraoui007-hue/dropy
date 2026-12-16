import { createHash, randomBytes } from "node:crypto";
import { isBot, rpc } from "@/lib/track";

const SALT = randomBytes(16);
const WINDOW = 600000;
const MAX_EVENTS = 600;
const MAX_VISITS = 50;
let windowStart = 0;
const seen = new Map<string, { events: number; visits: Set<string> }>();

function allowed(ip: string, visit: string) {
  const now = Date.now();
  if (now - windowStart >= WINDOW) {
    seen.clear();
    windowStart = now;
  }
  const key = createHash("sha256").update(SALT).update(ip).digest("base64url").slice(0, 16);
  const entry = seen.get(key) ?? { events: 0, visits: new Set<string>() };
  seen.set(key, entry);
  entry.events++;
  if (!entry.visits.has(visit)) {
    if (entry.visits.size >= MAX_VISITS) return false;
    entry.visits.add(visit);
  }
  return entry.events <= MAX_EVENTS;
}

export async function POST(req: Request) {
  const headers = req.headers;
  if (headers.get("sec-fetch-site") !== "same-origin" || isBot(headers.get("user-agent")) || Number(headers.get("content-length")) > 512) return new Response(null, { status: 204 });
  const data = await req.json().catch(() => null);
  if (!data || typeof data.v !== "string" || !/^[a-f0-9-]{36}$/.test(data.v) || !["visit","view","basket","add","search","click","transfer","failed","compare","expand","shipping","cta_a","cta_b","meta_paid","cart_a","cart_b"].includes(data.k)) return new Response(null, { status: 400 });
  const ip = headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  if (ip && !allowed(ip, data.v)) return new Response(null, { status: 204 });
  await rpc("paramin_event", { v: data.v, k: data.k, m: data.m === true, p: data.p ?? null, s: data.s ?? null });
  return new Response(null, { status: 204 });
}
