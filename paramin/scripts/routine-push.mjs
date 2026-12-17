import {createClient} from "@supabase/supabase-js";
import {createJiti} from "jiti";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import webpush from "web-push";
import {readFileSync} from "node:fs";

export function change(row,total,today){
 const drop=total!=null&&row.baseline!=null&&total<row.baseline&&(row.last_price==null||total<row.last_price);
 const due=!!row.due&&!row.reminded&&row.due<=today;
 if(!drop&&!due)return null;
 return {drop,due,lang:row.lang};
}
export function endpoint(value){
 return typeof value==="string"&&/^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)\/[a-zA-Z0-9_./:=~-]+$/.test(value);
}
async function main(){
 const e=process.env,send=process.argv.includes("--send");
 const db=createClient(e.SUPABASE_URL,e.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
 const load=createJiti(import.meta.url,{alias:{"@":resolve("src")}});
 const {quote}=load("../src/lib/routine-price.ts");
 const {data:settings,error}=await db.from("paramin_shop_settings").select("shop,free_shipping_from,shipping_fee,excluded_products");
 if(error||!settings.length)throw Error("settings");
 const shops=Object.fromEntries(settings.map(row=>[row.shop,row]));
 const pub=JSON.parse(readFileSync("src/content/push-public.json","utf8")).key;
 webpush.setVapidDetails("mailto:contact@paramini.tn",pub,e.PARAMINI_PUSH_PRIVATE);
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Tunis"});
 const table=()=>db.from("paramin_push");
 const cutoff=new Date(Date.now()-180*86400000).toISOString();
 if(send&&(await table().delete().lt("created_at",cutoff)).error)throw Error("cleanup");
 let count=0,matched=0,failed=0,last;
 for(;;){
  let query=table().select("*").gte("created_at",cutoff).order("token").limit(100);
  if(last)query=query.gt("token",last);
  const {data,error}=await query;
  if(error)throw Error("read");
  if(!data.length)break;
  for(const r of data){
   count++;last=r.token;
   const sub=r.subscription;
   if(!endpoint(sub.endpoint))continue;
   const total=quote(r.items,r.area,shops);
   const event=change(r,total,today);
   if(!event)continue;
   matched++;
   if(!send)continue;
   const valid=await table().select("token,due,reminded").eq("token",r.token).maybeSingle();
   if(valid.error)throw Error("check");
   if(!valid.data||valid.data.due!==r.due||valid.data.reminded!==r.reminded)continue;
   try{
    await webpush.sendNotification({endpoint:sub.endpoint,keys:{auth:sub.keys.auth,p256dh:sub.keys.p256dh}},JSON.stringify(event),{TTL:43200,timeout:12000});
   }catch(err){
    if([404,410].includes(err.statusCode)){if((await table().delete().eq("token",r.token)).error)throw Error("delete")}
    else failed++;
    continue;
   }
   const update=table().update({last_price:event.drop?total:r.last_price,reminded:r.reminded||event.due}).eq("token",r.token);
   if((await (r.due?update.eq("due",r.due):update.is("due",null))).error)throw Error("update");
  }
 }
 console.log({count,matched,failed,send});
 if(failed)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(()=>{console.error("Routine check failed");process.exitCode=1});
