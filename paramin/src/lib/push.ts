"use server";
import {supabaseServer} from "./supabase";
import {parseFavs,serializeFavs} from "./fav";

export async function savePush(token:string,info?:{sub:PushSubscriptionJSON;list:string;lang:string;area?:string;base:number|null;due:number}){
 if(!/^[0-9a-f-]{36}$/.test(token))return false;
 const db=await supabaseServer();
 const items=info?serializeFavs(parseFavs(info.list).map(f=>({...f,price:null}))):null;
 if(info&&!items)return false;
 const {data,error}=await db.rpc("paramin_push_set",{p_token:token,p_sub:info?.sub??null,p_items:items,p_area:info?.area??null,p_lang:info?.lang??null,p_base:info?.base??null,p_due:info?.due?new Date(info.due).toLocaleDateString("en-CA",{timeZone:"Africa/Tunis"}):null});
 return !error&&data===true;
}

export async function moveReminder(token:string,due:number){
 if(!/^[0-9a-f-]{36}$/.test(token)||!Number.isSafeInteger(due))return false;
 const db=await supabaseServer();
 const {data,error}=await db.rpc("paramin_reschedule",{p_token:token,p_due:due?new Date(due).toLocaleDateString("en-CA",{timeZone:"Africa/Tunis"}):null});
 return !error&&data===true;
}
