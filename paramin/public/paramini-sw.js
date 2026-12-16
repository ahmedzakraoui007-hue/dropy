self.addEventListener("fetch",event=>{
 const req=event.request,url=new URL(req.url);
 if(req.mode!=="navigate"||req.method!=="GET"||url.origin!==self.location.origin||/^\/(?:ar\/)?(?:api|go|espace-para)(?:\/|$)/.test(url.pathname))return;
 event.respondWith(fetch(req).catch(()=>{
  const ar=url.pathname==="/ar"||url.pathname.startsWith("/ar/");
  return new Response(`<!doctype html><html lang="${ar?"ar":"fr"}" dir="${ar?"rtl":"ltr"}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Paramini</title><body style="font:18px system-ui;color:#103f35;background:#e8f5ec;padding:8vh 6vw"><strong>Paramini</strong><h1>${ar?"لا يوجد اتصال بالإنترنت":"Connexion interrompue"}</h1><p>${ar?"أعد الاتصال للتحقق من الأسعار والمخزون.":"Reconnectez-vous pour vérifier les prix et les stocks."}</p><a href="" style="color:#04602a">${ar?"إعادة المحاولة":"Réessayer"}</a></body></html>`,{headers:{"Content-Type":"text/html;charset=utf-8","Cache-Control":"no-store"}});
 }));
});
