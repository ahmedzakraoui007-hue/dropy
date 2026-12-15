"use server";

import {cookies} from "next/headers";
import {randomUUID} from "node:crypto";
import {revalidateTag, revalidatePath} from "next/cache";
import {getProductById} from "./catalog";
import {supabaseServer} from "./supabase";

export async function submitFeedback(_: string, data: FormData) {
  const p = String(data.get("product"));
  const s = Number(data.get("stars"));
  const r = String(data.get("reason"));
  if (data.get("website") || !Number.isInteger(s) || s<1 || s>5 || !["value","packaging","use","other"].includes(r) || getProductById(p)?.id !== p) return "error";
  const jar=await cookies();
  const token=jar.get("pm_feedback")?.value;
  const v=token && /^[a-f0-9-]{36}$/.test(token) ? token : randomUUID();
  const client=await supabaseServer();
  const result=await client.rpc("paramin_feedback_submit",{p,v,s,r});
  if(result.error) return "error";
  jar.set("pm_feedback",v,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:31536000});
  return result.data ? "saved" : "duplicate";
}

export async function moderateFeedback(form:FormData) {
  const client=await supabaseServer();
  const id=String(form.get("id"));
  const action=form.get("action");
  if(action!=="approve" && action!=="remove") return;
  const table=client.from("paramin_feedback");
  const {data,error}=await (action==="approve" ? table.update({approved:true}) : table.delete()).eq("id",id).select("product").single();
  if(error || !data) throw new Error("Moderation failed");
  revalidateTag("feedback-"+data.product);
  revalidatePath("/[lang]/espace-para/statistiques","page");
}
