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

export function cleanOffers(title,offers,now){
  const original=offers;
  if (offers.some(o=>o.shop==="hygiepara")) offers=offers.filter(o=>o.shop!=="hygiepara");
  const checked=offers.length>1?matchPresentation(title,offers):offers;
  let changed=original!==offers;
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
