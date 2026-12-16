import {createClient} from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import {pathToFileURL} from "node:url";

export function weeklyMessage(r){
  const ar=r.lang==="ar";
  const url="https://paramini.tn"+(ar?"/ar":"")+"/espace-para/abonnement?shop="+encodeURIComponent(r.shop);
  const end=new Date(r.week+"T00:00:00Z");
  end.setUTCDate(end.getUTCDate()+6);
  const subject=(ar?"باراميني · التقرير الأسبوعي":"Paramini · Bilan hebdomadaire")+" · "+r.shop;
  const text=[subject,r.week+" — "+end.toISOString().slice(0,10),"",
    (ar?"نقرات نحو المتجر":"Clics vers la boutique")+" · "+r.clicks,
    (ar?"نقرات الأسبوع السابق":"Clics de la semaine précédente")+" · "+r.previous,
    (ar?"مرات ظهور العروض":"Affichages des offres")+" · "+r.impressions,"",
    ar?"هذه النقرات لا تؤكد حصول مبيعات.":"Les clics ne permettent pas de confirmer les ventes.",
    ar?"إدارة التقارير أو إيقافها":"Gérer ou arrêter mes rapports",url].join("\n");
  return {subject,text};
}

export async function processReports(rows,claim,send,finish){
  let sent=0,failed=0;
  for(const row of rows){
    if(!await claim(row))continue;
    try{await send(row,weeklyMessage(row))}
    catch{await finish(row,"failed");failed++;continue}
    await finish(row,"sent");
    sent++;
  }
  return {sent,failed};
}

async function main(){
  const env=process.env;
  const client=createClient(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data,error}=await client.rpc("paramin_weekly");
  if(error)throw Error("Rapports indisponibles "+error.code);
  console.log("Bilans à traiter",data.length);
  const smtp=nodemailer.createTransport({host:env.SMTP_HOST,port:Number(env.SMTP_PORT||465),secure:Number(env.SMTP_PORT||465)===465,requireTLS:true,auth:{user:env.SMTP_USER,pass:env.SMTP_PASS}});
  if(process.argv.includes("--verify")){await smtp.verify();console.log("SMTP OK");return}
  if(!process.argv.includes("--send")||!data.length)return;
  if(!env.SMTP_HOST||!env.SMTP_PASS||!env.SMTP_USER)throw Error("SMTP absent");
  await smtp.verify();
  const key=({user_id,shop,week})=>({user_id,shop,week});
  const table=()=>client.from("paramin_report_log");
  const claim=async r=>{
    const {error}=await table().insert({...key(r),status:"sending"});
    if(!error)return true;
    if(error.code!=="23505")throw Error("Réservation indisponible");
    const retry=await table().update({status:"sending",updated_at:new Date().toISOString()}).match({...key(r),status:"failed"}).select("week");
    if(retry.error)throw Error("Reprise indisponible");
    return retry.data.length===1;
  };
  const finish=async(r,status)=>{
    const {error}=await table().update({status,updated_at:new Date().toISOString()}).match({...key(r),status:"sending"}).select("week").single();
    if(error)throw Error("État du bilan à vérifier");
  };
  const result=await processReports(data,claim,async(r,m)=>{
    if(!/^[^\s,;<>@]+@[^\s,;<>@]+$/.test(r.email))throw Error("Adresse incorrecte");
    await smtp.sendMail({from:env.PARAMIN_ALERT_FROM||env.SMTP_USER,to:r.email,...m});
  },finish);
  console.log(result);
  if(result.failed)process.exitCode=1;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error("Échec des bilans",e.code||"configuration ou état à vérifier");process.exitCode=1});
