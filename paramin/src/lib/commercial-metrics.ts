export type Renewal={state:string;amount:number|string;processed_at:string|null;shop:string};

export function cashSummary(bills:Renewal[],today:string){
  const month=today.slice(0,7);
  const previous=new Date(Date.parse(month+"-01T00:00:00Z")-86400000).toISOString().slice(0,7);
  let current=0,prior=0,pending=0,paid=0;
  const date=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Tunis"});
  for(const b of bills){
    const n=Math.round(Number(b.amount)*1000);
    if(!(n>0&&Number.isSafeInteger(n)))continue;
    if(b.state==="pending")pending+=n;
    if(b.state!=="paid"||!b.processed_at||!Number.isFinite(Date.parse(b.processed_at)))continue;
    const day=date.format(new Date(b.processed_at));
    if(day>today)continue;
    if(day.startsWith(month)){current+=n;paid++}
    if(day.startsWith(previous))prior+=n;
  }
  return {current:current/1000,prior:prior/1000,pending:pending/1000,paid};
}

export function estimateBalance(income:number,input:string){
  const value=input.trim().replace(",",".");
  if(!/^\d{1,9}(?:\.\d{1,3})?$/.test(value))return null;
  return (Math.round(income*1000)-Math.round(Number(value)*1000))/1000;
}

export function priorityCategories(rows:{p:{category:string};diff:number;mine:{price:number}}[]){
  const groups=new Map<string,number[]>();
  for(const {p,diff,mine} of rows){
    if(!(diff>0&&mine.price>diff&&diff<=mine.price/2))continue;
    const list=groups.get(p.category)??[];
    list.push(diff);
    groups.set(p.category,list);
  }
  return [...groups].filter(([,diffs])=>diffs.length>=3).map(([category,diffs])=>{
    diffs.sort((a,b)=>a-b);
    const n=diffs.length;
    const median=(diffs[Math.floor((n-1)/2)]+diffs[Math.floor(n/2)])/2;
    return {category,n,median};
  }).sort((a,b)=>b.n-a.n||b.median-a.median).slice(0,3);
}
