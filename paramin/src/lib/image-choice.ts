const words=(value:string)=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().match(/[a-z0-9]{3,}/g)??[];
const ads=/(?:black[-_ ]?(?:friday|week)|destock|soldes?|flash[-_ ]?(?:sale|deal)|promo(?:tion)?s?|banniere|banner|remise|vente[-_ ]?flash|cyber[-_ ]?monday|offre[-_ ]?speciale|watermark)/i;
export function chooseImages(images:string[],title:string){
 const tokens=new Set<string>(words(title));
 const rated=[...new Set(images)].filter(url=>/^https?:\/\/|^\/(?!\/)/i.test(url)).filter(url=>!/(?:default[-_]img|image[-_]non[-_]dispo|no[-_]?image|placeholder|1791411724822-pn9tvs)\.(?:webp|png|jpg|jpeg)(?:[?#]|$)/i.test(url)).map(url=>{
   let name=url.split(/[?#]/)[0].split("/").pop()||"";
   try{name=decodeURIComponent(name)}catch{}
   const matched=new Set(words(name).filter(w=>tokens.has(w)));
   const score=Math.min(5,matched.size)*2-Number(ads.test(name))*30-Number(/\/\/(?:www\.)?parapharmacieplus\.tn\/media\/produits\/_\d/i.test(url))*12-Number(/placeholder|no[-_]?image|logo[-_.]|default[-_]?product|livraison[-_]?gratuite|cadeau[-_]?offert/i.test(name))*35-Number(/[-_]\d{1,2}x\d{1,2}\./i.test(name))*8;
   return {url,score};
 });
 const clean=rated.filter(r=>r.score>=0);
 return (clean.length?clean:rated).sort((a,b)=>b.score-a.score).map(r=>r.url);
}
