"use server";
import {supabaseServer} from "./supabase";
import {lp} from "./site";
import {redirect} from "next/navigation";

export async function commercialAction(data:FormData){
 const value=(key:string)=>String(data.get(key)??"").trim();
 const lang=value("lang")==="ar"?"ar":"fr";
 const db=await supabaseServer();
 const {data:{user}}=await db.auth.getUser();
 if(!user)redirect(lp(lang,"/espace-para/connexion"));
 const action=value("action"),shop=value("shop"),id=value("id");
 const admin=["crm","paid","cancelled"].includes(action);
 const url=lp(lang,admin?"/espace-para/statistiques/crm?view=all":"/espace-para/abonnement?shop="+encodeURIComponent(shop));
 let ok=false;
 if(action==="crm"){
   const row={company:value("company"),contact:value("contact"),source:value("source"),notes:value("notes"),stage:value("stage"),monthly:Number(value("monthly")),follow_up:value("follow_up")||null,updated_at:new Date().toISOString()};
   const query=id?db.from("paramin_crm").update(row).eq("id",id).eq("updated_at",value("version")):db.from("paramin_crm").insert(row);
   ok=!(await query.select("id").single()).error;
 }else if(action==="paid"||action==="cancelled"){
   if(value("confirm")==="yes")ok=!(await db.rpc("paramin_settle",{p_id:id,p_paid:action==="paid",p_receipt:value("receipt"),p_amount:Number(value("amount"))})).error;
 }else if(action==="weekly"){
   ok=!(await db.from("paramin_report_prefs").upsert({user_id:user.id,shop,lang,enabled:value("enabled")==="yes"},{onConflict:"user_id,shop"})).error;
 }else if(action==="request"||action==="trial"){
   ok=!(await db.rpc("paramin_plan",{p_shop:shop,p_action:action})).error;
 }
 redirect(url+"&saved="+(ok?"1":"0"));
}
