import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const ar = url.pathname.startsWith("/ar/");
  const base = ar ? "/ar/espace-para" : "/espace-para";
  const code = url.searchParams.get("code");
  if (code) {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(base, url.origin));
  }
  return NextResponse.redirect(new URL(`${base}/connexion?expired=1`, url.origin));
}
