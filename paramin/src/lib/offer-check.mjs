function unique(text,pattern,convert){
  const values=new Set([...text.matchAll(pattern)].map(convert));
  return values.size===1?[...values][0]:null;
}

export function presentation(text=""){
  const s=text.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/(\d),(\d)/g,"$1.$2");
  const multi=/\b(?:lot|pack|duo|coffret|offert|kit|trio)\b|\d\s*[x×]\s*\d/.test(s);
  const vial=s.match(/\b(\d+)\s*ampoules?\s*(?:de|x|×)\s*(\d+(?:\.\d+)?)\s*ml\b/);
  return {
    vial:vial?Number(vial[1])+"x"+Number(vial[2]):null,
    volume:multi?null:unique(s,/\b(\d+(?:\.\d+)?)\s*(ml|cl|l)\b/g,m=>Math.round(+m[1]*({ml:1,cl:10,l:1000}[m[2]])*1000)),
    dose:unique(s,/\b(\d+(?:\.\d+)?)\s*mg\b/g,m=>Number(m[1])),
    spf:unique(s,/\bspf\s*[-:]?\s*(\d+)\b/g,m=>Number(m[1])),
    count:multi?null:unique(s,/\b(\d+)\s*(?:gelules?|comprim[e]s?|capsules?|sachets?|ampoules?|couches?|lingettes?)\b/g,m=>Number(m[1])),
  };
}

function conflict(a,b){
  return Object.keys(a).some(k=>a[k]!=null&&b[k]!=null&&a[k]!==b[k]);
}

export function incompatibleGroups(left,right){
  const known={};
  for(const item of [...left,...right]){
    const spec=presentation(item.name);
    if(conflict(known,spec))return true;
    for(const [k,v] of Object.entries(spec))if(v!=null)known[k]=v;
  }
  return false;
}

export function matchPresentation(title,offers){
  if(!offers.length)return offers;
  const spec=presentation(title);
  const kept=offers.filter(o=>!conflict(spec,presentation(o.name)));
  return kept.length!==offers.length?kept:offers;
}

const middle=values=>{
  const sorted=[...values].sort((a,b)=>a-b);
  const half=sorted.length>>1;
  return sorted.length%2?sorted[half]:(sorted[half-1]+sorted[half])/2;
};

export const LOW_PRICE_RATIO=0.4;
export const HIGH_PRICE_RATIO=2.5;

export function plausibleOffers(offers){
  if(offers.length<3)return offers;
  const kept=offers.filter(offer=>{
    const others=offers.filter(o=>o!==offer).map(o=>o.price);
    if(others.length===2 && Math.max(...others)>Math.min(...others)*1.5)return true;
    const usual=middle(others);
    if(offer.price>=usual*LOW_PRICE_RATIO && offer.price<=usual*HIGH_PRICE_RATIO)return true;
    return offer.regular!=null && offer.price<usual && offer.price>offer.regular*0.3 && offer.regular>=usual*0.7 && offer.regular<=usual*1.5;
  });
  return kept.length*2>offers.length&&kept.length!==offers.length?kept:offers;
}

export function strictName(name=""){
  const words=name.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase()
    .replace(/(\d),(\d)/g,"$1.$2")
    .replace(/\bspf\s*[-:]?\s*(\d+)\s*\+?/g," spf$1 ")
    .replace(/(\d+(?:\.\d+)?)\s*(ml|cl|l|gr|g|mg|gelules?|comprimes?|capsules?|sachets?|ampoules?)\b/g,(m,n,u)=>" "+Number(n)+(u==="gr"?"g":u.length>2?u.replace(/s$/,""):u)+" ")
    .replace(/\+/g," plus ")
    .replace(/[^a-z0-9.]+/g," ").replace(/\.(?!\d)|(?<!\d)\./g," ")
    .trim().split(/\s+/).filter(Boolean);
  if(words.length<3)return null;
  const number=/^\d+(?:\.\d+)?$/;
  return words.filter(w=>!number.test(w)).sort().join(" ")+"|"+words.filter(w=>number.test(w)).join(" ");
}

export function cleanOffers(title,offers,now){
  const original=offers;
  if (offers.some(o=>o.shop==="hygiepara")) offers=offers.filter(o=>o.shop!=="hygiepara");
  const checked=offers.length>1?plausibleOffers(matchPresentation(title,offers)):offers;
  let changed=original!==checked;
  for(const offer of checked){
    const age=now-Date.parse(offer.checkedAt);
    if(!(age>=0 && age<=72*3600000)){
      offer.unverified=true;
      offer.inStock=false;
      changed=true;
    }
    if(offer.regular!=null && (offer.unverified || !Number.isFinite(offer.regular) || offer.regular<=offer.price || offer.price<=offer.regular*0.30)){
      offer.regular=null;
    }
  }
  return changed?[...checked].sort((a,b)=>Number(b.inStock)-Number(a.inStock)||a.price-b.price):checked;
}
