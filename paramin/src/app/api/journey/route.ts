import { isBot, rpc } from "@/lib/track";

export async function POST(req: Request) {
  const headers = req.headers;
  if (headers.get("sec-fetch-site") !== "same-origin" || isBot(headers.get("user-agent")) || Number(headers.get("content-length")) > 512) return new Response(null, { status: 204 });
  const data = await req.json().catch(() => null);
  if (!data || typeof data.v !== "string" || !/^[a-f0-9-]{36}$/.test(data.v) || !["visit","view","basket","add","search","click","transfer","failed"].includes(data.k)) return new Response(null, { status: 400 });
  await rpc("paramin_event", { v: data.v, k: data.k, m: data.m === true, p: data.p ?? null, s: data.s ?? null });
  return new Response(null, { status: 204 });
}
