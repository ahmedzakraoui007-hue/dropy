import FeedbackForm from "./FeedbackForm";

export default async function Feedback({product,ar}:{product:string;ar:boolean}) {
  const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_ANON_KEY;
  if(!key || !url) return null;
  const data=await fetch(url+"/rest/v1/rpc/paramin_feedback_summary?p="+encodeURIComponent(product),{
    headers:{apikey:key,Authorization:"Bearer "+key},next:{revalidate:600,tags:["feedback-"+product]},signal:AbortSignal.timeout(1800)
  }).then(r=>r.ok?r.json():null).catch(()=>null);
  if (!data) return null;
  return <section className="mt-6 max-w-4xl rounded-2xl border border-line p-4 text-sm">
    <h2 className="text-lg font-semibold">{ar?"آراء زوّار باراميني":"Avis des visiteurs de Paramini"}</h2>
    {data.n>0 ? <>
      <p className="mt-2 font-semibold">{data.avg} / 5 · {data.n} {ar?"تقييمات · شراء غير مؤكد":"avis · achats non vérifiés"}</p>
      <p className="mt-1 text-ink-soft">{ar?"أهم المعايير":"Critères cités"} · {ar?"الجودة والسعر":"Qualité-prix"} {data.value} · {ar?"سهولة الاستعمال":"Utilisation"} {data.use} · {ar?"التغليف":"Emballage"} {data.packaging}</p>
    </> : <p>{ar?"لا تقييمات منشورة بعد.":"Aucun avis publié pour le moment."}</p>}
    <FeedbackForm product={product} ar={ar}/>
  </section>;
}
