export function watchSummary(rows:{slug?:string;was:number|null;now:number|null}[]){
  let lower=0,higher=0,count=0;
  const seen=new Set<string>();
  for(const {slug,was,now} of rows){
    if(!slug||seen.has(slug)||was==null||now==null||!(was>0&&now>0)||!Number.isFinite(was-now))continue;
    seen.add(slug);
    const diff=Math.round((was-now)*1000);
    if(diff>0){lower+=diff;count++}
    else higher-=diff;
  }
  return {lower:lower/1000,higher:higher/1000,count};
}

export function nextDue(days:number,now=Date.now()){
  if(![7,15,30,45,60,90].includes(days))throw Error("interval");
  return now+days*86400000;
}

export function reminderDue(due:number,now=Date.now()){
  if(!Number.isFinite(due)||due<=0||due>8640000000000000)return false;
  const day=(value:number)=>new Date(value).toLocaleDateString("en-CA",{timeZone:"Africa/Tunis"});
  return day(due)<=day(now);
}
