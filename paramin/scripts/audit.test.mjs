import test from "node:test";
import assert from "node:assert/strict";
import { createJiti } from "jiti";
import path from "node:path";

const load = createJiti(import.meta.url, { alias: { "@": path.resolve("src") } });
const { basketQuotes, delivered } = load("../src/lib/shipping.ts");
const { parseFavs, serializeFavs } = load("../src/lib/fav.ts");
const { searchText } = load("../src/lib/catalog.ts");
test("A warm catalogue expires even if the data file stays unchanged", () => {
  const { reusableIndex } = load("../src/lib/catalog.ts");
  const index = {mtime: 7, loadedAt: 1000};
  assert(reusableIndex(index,7,1001));
  assert(!reusableIndex(index,8,1001));
  assert(!reusableIndex(index,7,999));
  assert(!reusableIndex(index,7,1000 + 30*60000));
});
test("Price targets accept Tunisian decimals and Arabic numerals", () => {
  const { normalizeTarget, validTarget } = load("../src/lib/customer-input.ts");
  for(const value of ["١٢٫٥٠٠","۱۲,۵۰۰"," 12.500 "])assert.equal(normalizeTarget(value),"12.500");
  for(const value of ["", "٠٫٠٠١","9,99"])assert(validTarget(value,10));
  for(const value of ["١٠","-2","0","1.2345","1e1","1,2,3"])assert(!validTarget(value,10));
});
test("Malformed recent searches cannot break the search panel", () => {
  const { recentTerms } = load("../src/lib/customer-input.ts");
  assert.deepEqual(recentTerms("bad"),[]);
  assert.deepEqual(recentTerms([null,{}," Gel ","gel","", "شامبو","x".repeat(121)]),["Gel","شامبو"]);
});
test("Sponsored offers require current comparable stock, correct brand and a competitive shop",()=>{
  const {selectCampaign}=load("../src/lib/sponsors.ts");
  const product={id:"p",brandSlug:"a",category:"visage",title:"Gel 100 ml",images:["img"],inStockCount:2,minPrice:10,
    offers:["a","b"].map((shop,i)=>({shop,price:i?10.3:10,inStock:true,checkedAt:new Date().toISOString()}))};
  const shop={shop:"b",brand_slug:null,product_ids:["p"]};
  const brand={brand_slug:"a",shop:null,product_ids:["p"]};
  const eligible=(s,settings={})=>selectCampaign([product],settings,s).length;
  assert.equal(eligible(shop),1);
  assert.equal(eligible(brand),1);
  assert.equal(eligible({...brand,brand_slug:"other"}),0);
  assert.equal(eligible(shop,{b:{excluded_products:["p"]}}),0);
  assert.equal(selectCampaign([product],{},shop,4,"visage",undefined,()=>false).length,0);
  product.offers[1].price=10.301;
  assert.equal(eligible(shop),0);
  product.offers[1].name="Gel 200 ml";
  assert.equal(eligible(brand),0);
  product.offers[1].name="Gel 100 ml";
  product.offers[1].checkedAt=new Date(0).toISOString();
  assert.equal(eligible(brand),0);
});
test("New bilingual guides include the target formats and exclude refills or bundles as specified",()=>{
  const {guidesForProduct}=load("../src/content/guides.ts");
  for(const [category,title,slug] of [["bucco-dentaire","Brosse à dents souple","brosse-a-dents-manuelle"],["bucco-dentaire","Bain de bouche","bain-de-bouche"],["cheveux","Après-shampooing","apres-shampoing"],["visage","Mousse nettoyante","mousse-nettoyante-visage"]]){
    const match=name=>guidesForProduct({category,title:name}).find(g=>g.slug===slug);
    assert(match(title)?.ar.intro && match(title)?.fr.intro);
    assert(!match("Coffret "+title));
    if(slug==="brosse-a-dents-manuelle") assert(!match(title+" électrique"));
  }
});
test("Tunisian search, mixed scripts and brand typos",()=>{
  assert.equal(searchText("شعري يطيح"),"chute cheveux");
  assert.equal(searchText("ceravee wejh ٥٠"),"cerave visage 50");
  assert.equal(searchText("ch3ar cheye7"),"cheveux sec");
  assert.equal(searchText("bioderam ekran"),"bioderma solaire");
});

test("recherche arabe, accents, chiffres et termes inconnus", () => {
  assert.equal(searchText("وَاقِي الشَّمْس ٥٠"), "solaire 50");
  assert.equal(searchText("سيرافي Crème"), "cerave creme");
  assert.equal(searchText("مجهول"), "مجهول");
});

test("favoris historiques et longs, cookie invalide", () => {
  const items = ["1234abcd", "1234abcd1234abcd"].map(id => ({ id, price: 12.3 }));
  assert.deepEqual(parseFavs(serializeFavs(items)), items);
  assert.deepEqual(parseFavs("%zz"), []);
});

test("seuil inclusif et livraison inconnue", () => {
  assert.equal(delivered(99, { fee: null, freeFrom: 99 }).total, 99);
  assert.equal(delivered(98, { fee: null, freeFrom: 99 }).total, null);
});

test("panier complet, exclusions, stock, frais uniques et classement", () => {
  const products = ["a", "b"].map(id => ({
    id, title: id, offers: ["unknown", "fee", "free", "excluded", "missing"].map(shop => ({
      shop, price: 25, inStock: shop !== "missing" || id === "a"
    }))
  }));
  const quotes = basketQuotes(products, {
    fee: { shipping_fee: 7 }, free: { free_shipping_from: 50 }, excluded: { excluded_products: ["b"] }
  });
  assert.deepEqual(quotes.map(q => [q.shop, q.total]), [["free", 50], ["fee", 57], ["unknown", null]]);
  assert.deepEqual(basketQuotes([], {}), []);
});

test("classement des soins, compléments et variantes solaires", async () => {
  const { categorize } = await import("./build-catalog.mjs");
  for (const [title, category] of [
    ["A-Derma Exomega Control Crème Émolliente 200ml", "corps"],
    ["Oméga 3 60 capsules", "complements"],
    ["Sérum vitamine C", "visage"], ["Vitamine C 30 comprimés", "complements"],
    ["Soin visage SPF50", "solaire"], ["Shampooing zinc", "cheveux"],
    ["Chaussure orthopédique", "materiel"], ["Dentifrice au zinc", "bucco-dentaire"]
    , ["Sérum collagène visage 30ml", "visage"], ["Omega 3 Bt/30 Gel", "complements"], ["Topface Matte Lipstick 012", "maquillage"]
  ]) assert.equal(categorize(title, []), category);
});

test("le rayon suit la majorité des paras, pas une étiquette isolée", async () => {
  const { categorize, settleByBrand } = await import("./build-catalog.mjs");
  const acne = [["Visage", "Peaux Mixtes, Grasses, Acné"], ["Soins Visage Tunisie"], ["Soin enfant"], ["Hygiène", "Black Friday"]];
  assert.equal(categorize("Svr Sebiaclear Micro-Peel 150Ml", acne), "visage");
  assert.equal(categorize("Vital Phytodigest, 150 Ml", [["Compléments Alimentaires", "Digestion et Transit"]]), "complements");
  assert.equal(categorize("Vitis Implant Angular", [["HYGIENE", "Hygiène bucco-Dentaire"]]), "bucco-dentaire");
  assert.equal(categorize("Produit inconnu", [["Black Friday"], []]), "autres");
  const made = Array.from({ length: 10 }, () => ({ brandSlug: "tynor", category: "materiel" }));
  const lost = { brandSlug: "tynor", category: "autres" };
  const rare = { brandSlug: "rare", category: "autres" };
  assert.equal(settleByBrand([...made, lost, rare]), 1);
  assert.equal(lost.category, "materiel");
  assert.equal(rare.category, "autres");
});

test("deux boutiques, comparaison exhaustive sur 80 paniers", () => {
  const { splitBasket } = load("../src/lib/shipping.ts");
  const shops = ["alpha", "beta", "gamma"];
  const settings = {
    alpha: { shipping_fee: 7, free_shipping_from: 50 },
    beta: { shipping_fee: 4 },
    gamma: { free_shipping_from: 35 }
  };
  for (let seed = 0; seed < 80; seed++) {
    const products = Array.from({ length: 2 + seed % 5 }, (_, i) => ({
      id: String(i), title: String(i),
      offers: shops.map((shop, j) => ({
        shop, price: 3 + (seed * (j + 2) + i * (j + 5)) % 31,
        inStock: (seed + i + j) % 5 !== 0
      }))
    }));
    let best = Infinity;
    function enumerate(i, sums) {
      if (i === products.length) {
        if (sums.size !== 2) return;
        let total = 0;
        for (const [shop, subtotal] of sums) {
          const rule = settings[shop];
          total += subtotal + (subtotal >= rule.free_shipping_from ? 0 : rule.shipping_fee ?? Infinity);
        }
        best = Math.min(best, total);
        return;
      }
      for (const offer of products[i].offers.filter(o => o.inStock)) {
        const next = new Map(sums);
        next.set(offer.shop, (next.get(offer.shop) ?? 0) + offer.price);
        if (next.size <= 2) enumerate(i + 1, next);
      }
    }
    enumerate(0, new Map());
    const single = basketQuotes(products, settings)[0]?.total ?? Infinity;
    assert.equal(splitBasket(products, settings, single)?.total ?? Infinity, best < single ? best : Infinity);
  }
});

test("conversion invalide et annulation GET refusées sans écriture", async () => {
  const { POST, GET } = load("../src/app/api/conversion/route.ts");
  const url = "https://example.invalid/api/conversion";
  assert.equal((await GET(new Request(url + "?cancel=true"))).status, 405);
  assert.equal((await POST(new Request(url, { method: "POST", body: "null" }))).status, 422);
  assert.equal((await POST(new Request(url, { method: "POST", body: "{" }))).status, 400);
});

const { validGtin, marketLeaders, convertedClicks } = load("../src/lib/market.ts");

test("quantités conservées et seuil de livraison en millimes", () => {
  const items = [{ id: "1234abcd", price: 33.333, quantity: 3 }];
  assert.deepEqual(parseFavs(serializeFavs(items)), items);
  const products = [{ ...items[0], offers: [{ shop: "a", price: 33.333, inStock: true }] }];
  assert.equal(basketQuotes(products, { a: { free_shipping_from: 99.999 } })[0].total, 99.999);
});

test("clé GTIN et longueur", () => {
  assert.ok(validGtin("4006381333931"));
  for (const code of ["4006381333932", "00000000", "123", null]) assert.equal(validGtin(code), false);
});

test("égalité entre boutiques distinctes et offres récentes", () => {
  const now = Date.now();
  const offer = (shop, age = 0) => ({ shop, price: 15, inStock: true, checkedAt: new Date(now - age * 3600000).toISOString() });
  assert.deepEqual(marketLeaders([{ offers: [offer("a"), offer("a"), offer("b", 72), offer("c", 73), offer("d", -1)] }], now),
    ["a", "b"].map(shop => ({ shop, wins: 1, compared: 1 })));
});

test("clics attribués distincts hors annulations", () => {
  assert.equal(convertedClicks(["a", "b"], ["a", "a", "b", "c"].map(click_id => ({ click_id, cancelled: click_id === "b" }))), 1);
});

const { monthlySales, metricPages } = load("../src/lib/partner-metrics.ts");

test("ventes au mois tunisien, annulations et devises", () => {
  const order = { created_at: "2026-01-31T23:30:00Z", total: 125.125, currency: "TND", cancelled: false };
  const result = monthlySales([order, order, { ...order, cancelled: true }, { ...order, currency: "EUR" }], 2);
  assert.deepEqual(result.months, [{ month: "2026-02", orders: 3, revenue: 250.25, commission: 5.01 }]);
});

test("statistiques au-delà de mille lignes et erreur de lecture", async () => {
  const rows = Array.from({ length: 1201 }, (_, i) => i);
  assert.deepEqual(await metricPages(async (a, b) => ({ data: rows.slice(a, b + 1), error: null })), rows);
  await assert.rejects(metricPages(async () => ({ data: null, error: new Error("offline") })), /offline/);
});

test("une page refusée ne doit pas remplacer le catalogue par une liste partielle", async t => {
  const { crawlWoo, crawlShopify } = await import("./crawl.mjs");
  const shop = { id: "test", url: "https://example.invalid", pageSize: 1 };
  const product = { id: 1, name: "Test", prices: { price: "12000", currency_code: "TND" } };
  const request = t.mock.method(globalThis, "fetch", async url => url.endsWith("page=1")
    ? Response.json([product])
    : new Response("", { status: 403 }));
  await assert.rejects(crawlWoo(shop), /403/);
  request.mock.mockImplementation(async () => Response.json({ code: "woocommerce_rest_invalid_page_number" }, { status: 400 }));
  assert.deepEqual(await crawlWoo(shop), []);
  request.mock.mockImplementation(async () => Response.json({}));
  await assert.rejects(crawlShopify(shop), /Shopify/);
});

test("recherche bilingue et import de panier avec quantités", async () => {
  const { previewList } = load("../src/lib/preview-list.ts");
  assert.equal(searchText("دوكراي"), "ducray");
  assert.equal(searchText("ايكران"), "solaire");
  const list = await previewList(serializeFavs([{id:"1234abcd",price:null,quantity:3}]),true);
  assert.equal(list[0].quantity,3);
  assert.equal(list[0].term,"1234abcd");
  assert.deepEqual(await previewList("test\n".repeat(11),false),[]);
  assert.deepEqual(await previewList("invalide",true),[]);
});

test("offres récentes disponibles, triées et autorisées", () => {
  const { currentOffers } = load("../src/lib/current-offers.ts");
  const now = Date.now();
  const offer = { inStock:true, checkedAt:new Date(now).toISOString(), price:20, shop:"a" };
  const p = {id:"1234abcd",offers:[offer,{...offer,price:18,shop:"b"},{...offer,price:1,shop:"c"},{...offer,inStock:false},{...offer,checkedAt:""},{...offer,checkedAt:new Date(now-73*3600000).toISOString()}]};
  assert.deepEqual(currentOffers(p,{c:{excluded_products:[p.id]}},now).map(o=>o.price),[18,20]);
});

test("paniers partenaires complets, quantités et refus des doublons", () => {
  const { partnerCartPath } = load("../src/lib/basket-shops.ts");
  assert.equal(partnerCartPath("parahealth",["12:1","18:3"]),"/checkout-link/?products=12:1,18:3");
  assert.equal(partnerCartPath("laparadulac",["12:2","18:1"]),"/cart/12:2,18:1");
  for(const lines of [[],["12:0"],["12:1","12:2"],["12:100"],["1:2&x"]]) assert.equal(partnerCartPath("parahealth",lines),null);
  assert.equal(partnerCartPath("unknown",["12:1"]),null);
});

test("WooCommerce transfers respect checkout quantity and stock limits", () => {
  const { allowsWooQuantity } = load("../src/lib/basket-shops.ts");
  assert.equal(allowsWooQuantity(2, { add_to_cart: { maximum: 1 } }), false);
  assert.equal(allowsWooQuantity(2, { sold_individually: true }), false);
  assert.equal(allowsWooQuantity(2, { low_stock_remaining: 1 }), false);
  assert.equal(allowsWooQuantity(2, { low_stock_remaining: 1, is_on_backorder: true }), true);
  assert.equal(allowsWooQuantity(1, { add_to_cart: { minimum: 2, multiple_of: 2 } }), false);
  assert.equal(allowsWooQuantity(3, { add_to_cart: { minimum: 2, multiple_of: 2 } }), false);
  assert.equal(allowsWooQuantity(4, { add_to_cart: { minimum: 2, maximum: 4, multiple_of: 2 } }), true);
  assert.equal(allowsWooQuantity(2, { add_to_cart: { maximum: -1 } }), true);
});

test("MyPharmacy keeps its guided cart until the grouped link is enabled", () => {
  const key = "PARAMINI_MYPHARMACY_GROUPED_CART";
  const previous = process.env[key];
  const { partnerCartPath, supportsGroupedBasket } = load("../src/lib/basket-shops.ts");
  try {
    delete process.env[key];
    assert.equal(supportsGroupedBasket("mypharmacy"), false);
    assert.equal(partnerCartPath("mypharmacy", ["6892:1", "13284:2"]), null);
    process.env[key] = "1";
    assert.equal(supportsGroupedBasket("mypharmacy"), true);
    assert.equal(partnerCartPath("mypharmacy", ["6892:1", "13284:2"]), "/checkout-link/?products=6892:1,13284:2");
    assert.equal(partnerCartPath("mypharmacy", ["6892:1", "6892:2"]), null);
  } finally {
    if (previous === undefined) delete process.env[key];
    else process.env[key] = previous;
  }
});

test("nom photographié court et modifiable sans URL, e-mail ou code long",()=>{
  const {labelText}=load("../src/lib/label-text.ts");
  assert.equal(labelText("SVR\nSEBIACLEAR SVR 3662361001590 contact@example.com www.exemple.fr 150ml"),"SVR SEBIACLEAR 150ml");
  assert.equal(labelText("12 # *"),"");
});

test("les alertes utilisent le bon produit et la bonne langue sans HTML injecté", async ()=>{
 const {mail}=await import("./alert-template.mjs");
 for(const lang of ["ar","fr"]){
   const m=mail({lang,token:"test",start_price:30},{title:"<test>",slug:"demo",minPrice:25},"A&B","https://paramini.tn");
   assert.ok(m.html.includes((lang==="ar"?"/ar":"")+"/produit/demo?utm_source=paramin"));
   assert.ok(m.html.includes("25,000"));
   assert.ok(!m.html.includes("<test>"));
   assert.ok(m.unsub.endsWith("/alerte/supprimer?t=test"));
 }
});

test("budget bilingue sans confusion avec une contenance",()=>{
 const {searchIntent}=load("../src/lib/intent.ts");
 assert.deepEqual(searchIntent("écran solaire moins de 50 DT"),{q:"écran solaire",max:49.999,ascending:false});
 assert.equal(searchIntent("واقي شمس أقل من ٤٠ دينار").max,39.999);
 assert.equal(searchIntent("gel budget 15,500 TND").max,15.5);
 assert.equal(searchIntent("SPF 50 150 ml").max,undefined);
 assert.equal(searchIntent("shampoing Vichy pas cher").ascending,true);
});
test("campagnes reconnues et génériques",()=>{
 const {campaignCategory}=load("../src/lib/campaign.ts");
 assert.equal(campaignCategory("Promo_SOLAIRE-hiver"),"solaire");
 assert.equal(campaignCategory("bébé_maman"),"bebe-maman");
 assert.equal(campaignCategory("notrevisage"),undefined);
 assert.equal(campaignCategory(null),undefined);
});
test("signalement des offres suspectes et des tailles incompatibles",()=>{
 const {assess,volume}=load("../src/lib/quality.ts");
 const now=Date.now();
 const p={id:"abcd1234",title:"Lait 250 ml",offers:[4,20,21,25].map((price,i)=>({price,shop:String(i),name:"Lait 25 cl",inStock:true,checkedAt:new Date(now).toISOString()}))};
 assert.equal(volume("Lait 0,25 L"),250);
 assert.equal(assess(p,{},now).unusual,true);
 assert.equal(assess(p,{},now).conflict,false);
 p.offers[0].name="Lait 50 ml";
 assert.equal(assess(p,{},now).conflict,true);
 assert.equal(assess(p,{},now).offers.length,3);
 assert.equal(assess(p,{"0":{excluded_products:[p.id]}},now).conflict,false);
});

test("Meta payé uniquement avec source et support compatibles", () => {
  const {metaSource} = load("../src/lib/campaign.ts");
  for (const [query, meta, paid] of [
    ["fbclid=a",true,false],
    ["utm_source=ig&utm_medium=paid_social",true,true],
    ["utm_source=Facebook&utm_medium=CPC",true,true],
    ["utm_source=google&fbclid=a&utm_medium=paid",false,false],
    ["utm_source=meta&utm_medium=organic_social",true,false]
  ]) {
    const result = metaSource(new URLSearchParams(query));
    assert.equal(result.meta,meta);
    assert.equal(result.paid,paid);
  }
});

test("notes partenaires autorisées, sans données individuelles", async () => {
  const {validateRatings} = await import("./import-ratings.mjs");
  const row = {id:"abc",shop:"test",ean:"1234567890123",average:4.2,count:12,date:"2025-01-01",authorized:true,author:"test"};
  const catalog = {products:[{id:"abc",ean:row.ean,offers:[{shop:"test",url:"https://shop.tn/p"}]}],shops:[{id:"test",url:"https://shop.tn"}]};
  assert.equal(validateRatings([row],catalog).abc[0].author,undefined);
  for (const invalid of [{source:"https://other.tn/p"},{authorized:false},{count:0},{average:6},{ean:"00000000"},{date:"2025-02-30"},{shop:"other"}])
    assert.throws(()=>validateRatings([{...row,...invalid}],catalog));
  assert.throws(()=>validateRatings([row,row],catalog));
});

test("livraison sans confusion entre seuil, tarif, région et prix produit",async()=>{
 const {analyze}=await import("./shipping-report.mjs");
 const check=text=>analyze([{text,status:200,url:"https://example.org"}]);
 assert.equal(check("Grand Tunis (Tunis et Ariana) livraison est au tarif de 2,90 DT. Le reste du territoire tunisien livraison est au tarif de 4,40 DT.").state,"regional");
 assert.equal(check("Livraison gratuite dès 99 DT, gel 5 DT").state,"threshold");
 assert.deepEqual(check("Frais de livraison : 6,900 DT").fees,[6.9]);
 assert.equal(check("Livraison 5 DT. Livraison 7 DT").state,"conflict");
 assert.equal(check("Livraison 24/48h. 1 DT = 1 point").fees.length,0);
 assert.equal(check("Grand Tunis 2.9 DT Autres régions 6.9 DT").state,"regional");
 assert.deepEqual(check("مصاريف التوصيل ٧ دينار").fees,[7]);
});
test("zones de livraison et priorité des informations partenaires",()=>{
 const {shippingOf,splitBasket}=load("../src/lib/shipping.ts");
 assert.equal(delivered(25,shippingOf("parashop")).total,null);
 assert.equal(delivered(25,shippingOf("parashop",undefined,"tunis")).total,27.9);
 assert.equal(delivered(25,shippingOf("parashop",undefined,"other")).total,31.9);
 assert.equal(delivered(99,shippingOf("parashop")).total,99);
 assert.equal(shippingOf("parashop",{shipping_fee:4},"tunis").fee,4);
 assert.equal(delivered(25,shippingOf("tunisiepara")).total,null);
 assert.equal(delivered(25,shippingOf("tunisiepara",undefined,"tunis")).total,27.9);
 assert.equal(delivered(25,shippingOf("tunisiepara",undefined,"other")).total,29.4);
 assert.equal(delivered(100,shippingOf("tunisiepara",undefined,"other")).total,null);
 assert.equal(delivered(101,shippingOf("tunisiepara")).total,101);
 const pair=["parashop","mapara"].map(shop=>({id:shop,title:shop,offers:[{inStock:true,shop,price:20}]}));
 assert.equal(splitBasket(pair,{mapara:{shipping_fee:5}},null,"tunis").total,47.9);
});
test("comparaison des formats sans mélanger unités et indices de protection",async()=>{
 const {pricePerUnit}=load("../src/lib/catalog.ts");
 const unit=(size,title="Gel")=>pricePerUnit({size,title,minPrice:25});
 assert.equal(unit("0,5l").value,5);
 assert.equal(unit("25cl").value,10);
 assert.equal(unit("250g").value,10);
 assert.equal(unit("250ml","Pack 2 x 250ml"),null);
 assert.equal(unit("50u","Écran SPF50"),null);
 assert.equal(unit("10ampoules","10 ampoules de 10ml").value,2.5);
 assert.equal(unit("50ml","SPF50+ 50 ml").value,50);
 const {matchPresentation}=await import("../src/lib/offer-check.mjs");
 assert.equal(matchPresentation("10 ampoules de 10ml",[{name:"10 ampoules x 10ml"},{name:"10 ampoules de 25ml"}]).length,1);
});
test("recherche tunisienne et budget strict",()=>{
 const {searchIntent}=load("../src/lib/intent.ts");
 const i=searchIntent("nheb ecran solaire ta7t 50dt");
 assert.equal(i.max,49.999);
 assert.equal(searchText(i.q),"solaire");
 assert.equal(searchText(searchIntent("نحب شامبو للشعر الجاف").q),"shamp cheveux sec");
});

test("rentabilité après rémunération et coût de service",()=>{
 const {forecast}=load("../src/lib/business.ts");
 assert.deepEqual(forecast([12,490,5,850,150,1000,3000,30000]),{turnover:56880,costs:57000,balance:-120,extra:4});
 assert.equal(forecast([12,490,9,850,150,1000,3000,30000]).extra,0);
 assert.equal(forecast([0,0,0,100,100,1000,0,0]).extra,null);
});
test("diagnostic public hors exclusions, ruptures et prix périmés",()=>{
 const {diagnostic}=load("../src/lib/business.ts");
 const now=Date.now();
 const products=[0,2,3,4,5].map((gap,i)=>({title:"Soin 50 ml",brandSlug:"a",id:String(i),offers:["a","b"].map((shop,k)=>({shop,price:k?10:10+gap,inStock:i!==4,checkedAt:new Date(now-(i===3?9e8:0)).toISOString()}))}));
 const r=diagnostic(products,{b:{excluded_products:["2"]}},"a",undefined,now);
 assert.deepEqual([r.available,r.compared,r.wins,r.close],[3,2,1,1]);
 assert.equal(diagnostic(products,{},undefined,"a",now).stores,2);
 assert.equal(diagnostic(products,{},undefined,"absent",now).spread,null);
 products[0].offers[0].name="Soin 100 ml";
 assert.equal(diagnostic([products[0]],{},undefined,"a",now).available,0);
});

test("bilans partenaires bilingues, dédoublonnage et erreurs SMTP",async()=>{
 const {weeklyMessage,processReports}=await import("./weekly-partners.mjs");
 const row={shop:"a-b",week:"2026-12-07",lang:"fr",clicks:13,previous:7,impressions:55};
 assert.match(weeklyMessage(row).text,/2026-12-13/);
 assert.match(weeklyMessage({...row,lang:"ar"}).text,/tn\/ar\/espace-para/);
 const done=[],claimed=new Set();
 const result=await processReports([row,row,{...row,shop:"error"}],async r=>{if(claimed.has(r.shop))return false;claimed.add(r.shop);return true},async r=>{if(r.shop==="error")throw Error()},async(r,status)=>done.push(status));
 assert.deepEqual(done,["sent","failed"]);
 assert.deepEqual(result,{sent:1,failed:1});
});

test("alertes fermées, seuils et domaines",async()=>{
 const {change,endpoint}=await import("./routine-push.mjs");
 const row={lang:"fr",baseline:100,due:"2026-12-16",reminded:false};
 assert.equal(change(row,100,"2026-12-15"),null);
 assert.equal(change(row,null,"2026-12-16").due,true);
 assert.equal(change({...row,reminded:true,last_price:90},90,"2026-12-16"),null);
 assert.equal(change({...row,last_price:90},89,"2026-12-15").drop,true);
 assert.equal(endpoint("https://fcm.googleapis.com/fcm/send/token"),true);
 assert.equal(endpoint("https://example.org/fcm/send/token"),false);
});
test("choix des visuels et solution de repli",()=>{
 const {chooseImages}=load("../src/lib/image-choice.ts");
 const ad="https://parapharmacieplus.tn/media/produits/_1795449051_1795449066.jpg";
 const clean="https://store.tn/svr-sebiaclear-400ml.jpg";
 assert.deepEqual(chooseImages([ad,clean,clean,"https://store.tn/vente-flash.jpg"],"SVR Sebiaclear"),[clean]);
 assert.deepEqual(chooseImages([ad],"SVR"),[ad]);
});

test("format comparison preserves strength, SPF and shade",()=>{
  const {formatFamily}=load("../src/lib/catalog.ts");
  const key=title=>formatFamily({title,category:"visage",brandSlug:"test"});
  assert.equal(key("Gel 200 ml"),key("Gel 400ml"));
  assert.notEqual(key("Gel 20mg 200ml"),key("Gel 10mg 400ml"));
  assert.notEqual(key("Écran SPF 50+ 50ml"),key("Écran SPF 30 100ml"));
  assert.notEqual(key("Teinte 01 30ml"),key("Teinte 02 50ml"));
});

test("joined search preserves known words and numbers",()=>{
 const {splitJoined}=load("../src/lib/catalog.ts");
 const words=new Map([["gel",200],["nettoyant",43],["creme",120],["visage",51]]);
 assert.equal(splitJoined("gelnettoyant",words),"gel nettoyant");
 assert.equal(splitJoined("cremevisage",words),"creme visage");
 assert.equal(splitJoined("creme50",words),"creme50");
 words.set("cremevisage",1);
 assert.equal(splitJoined("cremevisage",words),"cremevisage");
});
test("comparisons require matching product type, volume and recent stock",()=>{
 const {alternatives}=load("../src/lib/alternatives.ts");
 const now=new Date().toISOString();
 const make=(brandSlug,title,price)=>({id:brandSlug,category:"visage",brandSlug,title,inStockCount:2,offers:["a","b"].map(shop=>({shop,price,checkedAt:now,inStock:true}))});
 const p=make("x","Gel nettoyant 200ml",30);
 const items=[p,make("y","Gel nettoyant 200 ml",20),make("z","Gel nettoyant 100ml",10),make("w","Gel nettoyant bébé 200ml",12),make("v","Gel nettoyant 200ml",35)];
 assert.deepEqual(alternatives(p,items,{},30).map(r=>r.item.id),["y"]);
 assert.equal(alternatives(p,items,{a:{excluded_products:["y"]}},30).length,0);
 items[1].offers[0].checkedAt="2020-01-01";
 assert.equal(alternatives(p,items,{},30).length,0);
});

test("offer conflicts, expiry and suspicious reference prices",async()=>{
 const {matchPresentation,incompatibleGroups,cleanOffers}=await import("../src/lib/offer-check.mjs");
 for(const [name,other] of [["SPF 50","SPF 30"],["20 comprimés","30 comprimés"],["Soin 10mg","Soin 20 mg"],["Gel 200ml","Gel 400 ml"]]){
   assert(incompatibleGroups([{name}],[{name:other}]));
   assert.equal(matchPresentation(name,[{name:other},{name}]).length,1);
 }
 assert.equal(matchPresentation("Gel 0,5 l",[{name:"Gel 500 ml"}]).length,1);
 const now=Date.now();
 const retired={shop:"hygiepara",price:1,inStock:true,checkedAt:new Date(now).toISOString()};
 assert.deepEqual(cleanOffers("Gel",[retired],now),[]);
 assert.deepEqual(cleanOffers("Gel",[retired,{...retired,shop:"mapara"}],now).map(o=>o.shop),["mapara"]);
 const result=cleanOffers("Gel",[{price:10,regular:11,inStock:true,checkedAt:new Date(now-73*3600000).toISOString()},{price:12,regular:120,inStock:true,checkedAt:new Date(now).toISOString()}],now);
 assert.equal(result[0].price,12);
 assert.equal(result[0].regular,null);
 assert.equal(result[1].inStock,false);
 assert(result[1].unverified);
});
test("separate gift thresholds from delivery",async()=>{
 const {analyze}=await import("./shipping-report.mjs");
 const report=analyze([{text:"99 DT livraison offerte dès 300 DT cadeau offert dès",status:200}]);
 assert.deepEqual(report.thresholds,[99]);
 const {chooseImages}=load("../src/lib/image-choice.ts");
 assert.deepEqual(chooseImages(["https://shop.tn/default-img.png","https://shop.tn/image_non_dispo.webp"],"Gel"),[]);
});

test("closed shops leave the public list, unless every source is stale",()=>{
 const {liveShops}=load("../src/lib/catalog.ts");
 const shops=[{id:"open",offers:2},{id:"closed",offers:1},{id:"empty",offers:0}];
 const offer=(shop,unverified)=>({shop,price:10,unverified});
 assert.deepEqual([...liveShops(shops,[{offers:[offer("open"),offer("closed",true)]},{offers:[offer("open",true)]}])],["open"]);
 assert.deepEqual([...liveShops(shops,[{offers:[offer("open",true),offer("closed",true)]}])],["open","closed"]);
});

test("search titles keep price and country, without doubling the country",()=>{
 const {productTitle,brandTitle,shopDescription}=load("../src/lib/seo-title.ts");
 const long="La Roche-Posay Effaclar Gel Moussant Purifiant 400ml";
 assert.equal(productTitle("Strex 60 gélules","45,000",false),"Strex 60 gélules : prix en Tunisie dès 45,000 DT");
 assert.equal(productTitle(long,"63,725",false),"Prix "+long+" en Tunisie dès 63,725 DT");
 assert.match(productTitle(long,"63,725",true),/^سعر .* في تونس من/);
 assert.equal(brandTitle("SVR",{count:245,shops:36},"9,000",false),"SVR Tunisie | Prix de 245 produits dès 9,000 DT");
 assert.equal(brandTitle("Tunisie Para Shop",{count:2,shops:1},"3,000",false),"Tunisie Para Shop | Prix dès 3,000 DT");
 assert.equal(brandTitle("Minoxidil",{count:0,shops:0},null,false),"Minoxidil Tunisie | Prix");
 const base={products:10,others:37,date:"16 décembre 2026"};
 assert.match(shopDescription("X",{...base,fee:"7,000",freeFrom:"99,000"},false),/Livraison 7,000 DT, offerte à partir de 99,000 DT\./);
 assert.match(shopDescription("X",{...base,fee:null,freeFrom:"99,000"},false),/Livraison offerte à partir de 99,000 DT\./);
 assert.doesNotMatch(shopDescription("X",{...base,fee:null,freeFrom:null},false),/Livraison|null/);
});

test("budget phrases in French, Arabic and Tunisian",()=>{
  const {searchIntent}=load("../src/lib/intent.ts");
  assert.deepEqual(searchIntent("budget 50 DT"),{q:"",max:50,ascending:false});
  assert.deepEqual(searchIntent("ميزانية ٣٥ دينار"),{q:"",max:35,ascending:false});
  for(const [text,q,max] of [["budget 50 DT pour un gel","gel",50],["نحب شامبو في حدود ٤٠ دينار","شامبو",40],["je veux une crème à 29,900 DT max","crème",29.9],["n7eb serum ta7t 40dt","serum",39.999]]){
    const intent=searchIntent(text);
    assert.equal(intent.q,q);assert.equal(intent.max,max);
  }
});
test("budget checks delivered price, stale offers, exclusions and unknown shipping",()=>{
  const {budgetPicks}=load("../src/lib/budget-picks.ts");
  const items=[{id:"x",title:"Gel",offers:["a","b","c"].map((shop,i)=>({shop,price:10+i,inStock:true,checkedAt:new Date().toISOString()}))}];
  const settings={b:{shipping_fee:5},c:{shipping_fee:3}};
  assert.equal(budgetPicks(items,15,settings)[0].shop,"c");
  assert.equal(budgetPicks(items,14.999,settings).length,0);
  assert.equal(budgetPicks(items,15,settings,undefined,"b").length,0);
  settings.c.excluded_products=["x"];
  assert.equal(budgetPicks(items,15,settings).length,0);
  items[0].offers[1].checkedAt="2020-01-01";
  assert.equal(budgetPicks(items,60,settings).length,0);
});
test("potential savings deduplicate aliases, ignore missing prices and separate rises",()=>{
 const {watchSummary,nextDue,reminderDue}=load("../src/lib/savings.ts");
 assert.equal(reminderDue(Date.parse("2026-12-17T21:00Z"),Date.parse("2026-12-16T23:30Z")),true);
 assert.equal(reminderDue(Date.parse("2026-12-17T21:00Z"),Date.parse("2026-12-16T22:30Z")),false);
 const a={slug:"a",was:32,now:29.9};
 assert.deepEqual(watchSummary([a,a,{slug:"b",was:2,now:3},{slug:"c",now:null,was:20}]),{lower:2.1,higher:1,count:1});
 assert.equal(nextDue(7,0),604800000);
 assert.throws(()=>nextDue(120));
});
test("Tunis cash flow excludes cancellations, distinguishes pending amounts and confirmed payments",()=>{
 const {cashSummary,estimateBalance,priorityCategories}=load("../src/lib/commercial-metrics.ts");
 const row={amount:"490.100",state:"paid",processed_at:"2026-11-30T23:30:00Z"};
 assert.deepEqual(cashSummary([row,{...row,state:"pending"},{...row,state:"cancelled"},{...row,processed_at:"2026-11-30T22:00:00Z"}],"2026-12-17"),{current:490.1,prior:490.1,paid:1,pending:490.1});
 assert.equal(estimateBalance(490.1,"500,100"),-10);
 assert.equal(estimateBalance(0,""),null);
 assert.equal(estimateBalance(0,"-1"),null);
 const rows=[9,2,3,1,18].map(diff=>({p:{category:"visage"},diff,mine:{price:20}}));
 assert.deepEqual(priorityCategories(rows),[{category:"visage",n:4,median:2.5}]);
});

test("Pagination canonique bilingue et filtres",()=>{
 const {listingSeo}=load("../src/lib/site.ts");
 const page=listingSeo("ar","/marque/svr",{page:"2",utm_campaign:"mobile"},25);
 assert.equal(page.noindex,false);
 assert(page.alternates.canonical.endsWith("/ar/marque/svr?page=2"));
 assert(page.alternates.languages.fr.endsWith("/marque/svr?page=2"));
 for(const sp of [{page:"02"},{page:"1"},{page:"3"},{page:"2",stock:"1"},{page:["2","3"]}]){
   const row=listingSeo("fr","/marque/svr",sp,25);
   assert(row.noindex);
   assert.equal(row.url,"/marque/svr");
 }
});
test("Recherche tunisienne avec budget et intention de prix",()=>{
 const {searchIntent}=load("../src/lib/intent.ts");
 assert.equal(searchIntent("creme solaire behya b 50dt").max,50);
 assert.equal(searchIntent("ارخص واقي شمس في تونس").ascending,true);
 assert.equal(searchText(searchIntent("سوم سيرافي في تونس").q),"cerave");
 assert.equal(searchIntent("شامبو تحت ۴۰٫۵ دينار").max,40.499);
});
test("Implausible prices leave the comparison, agreed prices stay",async()=>{
 const {plausibleOffers}=await import("../src/lib/offer-check.mjs");
 const o=(price,regular=null)=>({price,regular});
 const prices=list=>plausibleOffers(list).map(x=>x.price);
 assert.deepEqual(prices([o(6),o(46),o(51),o(58),o(61)]),[46,51,58,61]);
 assert.deepEqual(prices([o(2),o(2),o(2.5),o(2500)]),[2,2,2.5]);
 assert.deepEqual(prices([o(31),o(303),o(305)]),[303,305]);
 assert.deepEqual(prices([o(3.5),o(9.4),o(15)]),[3.5,9.4,15]);
 assert.deepEqual(prices([o(6),o(60)]),[6,60]);
 assert.deepEqual(prices([o(20,55),o(54),o(56),o(58)]),[20,54,56,58]);
 assert.deepEqual(prices([o(30),o(42),o(50)]),[30,42,50]);
});
test("Identical names match despite punctuation, never across sizes, shades or packs",async()=>{
 const {strictName}=await import("../src/lib/offer-check.mjs");
 assert.equal(strictName("Phyteal Phytovera Gel Apaisant, 50ml"),strictName("PHYTEAL Phytovera Gel Apaisant 50 ML"));
 assert.equal(strictName("Bio Orient Huile D’ail, 10ml"),strictName("BIO ORIENT Huile d'ail 10 ml"));
 assert.equal(strictName("ISDIN Fusion Water SPF 50+ 50ml"),strictName("Isdin Fusion Water 50 ml SPF50"));
 for(const [a,b] of [["SVR Clairial Creme 50ml","SVR Clairial Creme 40ml"],["Bell Fond de Teint 01","Bell Fond de Teint 02"],["Avene Solaire SPF30 50ml","Avene Solaire SPF50 50ml"],["Isdin Fusion 0.5 ml","Isdin Fusion 5 ml"],["Chicco Body 3 6 mois","Chicco Body 6 3 mois"]])assert.notEqual(strictName(a),strictName(b));
 assert.equal(strictName("Creme main"),null);
});
test("Restock alerts announce the return without an old price",async()=>{
 const {mail}=await import("./alert-template.mjs");
 for(const lang of ["fr","ar"]){
   const m=mail({lang,token:"test",start_price:null},{title:"Demo",slug:"demo",minPrice:25},"Para","https://paramini.tn");
   assert.match(m.subject,lang==="ar"?/رجع متوفر/:/De retour en stock/);
   assert(!/NaN|0,000/.test(m.html));
   assert.match(m.html,/25,000/);
 }
});

test("une photo lente laisse la place à la première photo prête", async () => {
 const {raceImages,isSlow,IMAGE_PATIENCE}=load("../src/lib/image-race.ts");
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const list=["https://lent.tn/a.jpg","https://casse.tn/b.jpg","https://rapide.tn/c.jpg"];
 const asked=[];
 const fake=(url,done)=>{asked.push(url);const t=setTimeout(()=>done(!url.includes("casse")),20);return ()=>clearTimeout(t)};
 let shown=null;
 raceImages(list,0,i=>{shown=i},fake);
 await wait(200);
 assert.deepEqual(asked,[]);
 await wait(IMAGE_PATIENCE);
 assert.equal(shown,2);
 assert.deepEqual(asked,list.slice(1));
 assert.equal(isSlow("https://lent.tn/z.jpg"),true);
 assert.equal(isSlow("https://rapide.tn/z.jpg"),false);
 shown=null;
 raceImages(["https://lent.tn/z.jpg","https://rapide.tn/y.jpg"],0,i=>{shown=i},fake);
 await wait(150);
 assert.equal(shown,1);
 shown=null;
 raceImages(["https://autre.tn/z.jpg","https://rapide.tn/y.jpg"],0,i=>{shown=i},fake)();
 await wait(IMAGE_PATIENCE+100);
 assert.equal(shown,null);
});
test("Product addresses survive a new title and follow a product whose identifier changed", async () => {
  const { keepSlugs, followMoved } = await import("./stable-urls.mjs");
  const offers = (...urls) => urls.map((url) => ({ shop: "a", url }));
  const previous = {
    products: [
      { id: "aaaaaaaa", slug: "ancien-titre-aaaaaaaa", offers: offers("1") },
      { id: "bbbbbbbb", slug: "gelules-bbbbbbbb", offers: offers("2", "3", "4") },
      { id: "cccccccc", slug: "creme-cccccccc", offers: offers("5", "8", "9") },
      { id: "dddddddd", slug: "disparu-dddddddd", offers: offers("99") },
      { id: "eeeeeeee", slug: "ambigu-eeeeeeee", offers: offers("6") },
      { id: "99999999", slug: "partage-99999999", offers: offers("1", "2") },
    ],
    aliases: { "11111111": "bbbbbbbb", "22222222": "aaaaaaaa", "33333333": "dddddddd", aaaaaaaa: "ffffffff" },
  };
  const products = [
    { id: "aaaaaaaa", slug: "nouveau-titre-aaaaaaaa", offers: offers("1") },
    { id: "ffffffff", slug: "gelules-ffffffff", offers: offers("2", "3", "5") },
    { id: "eeeeeeee00000000", slug: "ambigu-eeeeeeee00000000", offers: offers("6") },
  ];
  assert.equal(keepSlugs(products, previous), 1);
  assert.equal(products[0].slug, "ancien-titre-aaaaaaaa");
  assert.equal(products[1].slug, "gelules-ffffffff");
  const aliases = {};
  assert.equal(followMoved(products, aliases, previous), 1);
  assert.deepEqual(aliases, { bbbbbbbb: "ffffffff", "11111111": "ffffffff", "22222222": "aaaaaaaa" });
});

test("Photo frames zoom on the product without cutting it and ignore bad values", () => {
  const { framed, splitFrame, frameStyle } = load("../src/lib/photo-frame.ts");
  const images = ["https://a.tn/1.jpg", "https://a.tn/2.jpg"];
  const [first, second] = framed({ images, frame: [1, "25,25,50,50,100"] });
  assert.equal(first, images[0]);
  assert.deepEqual(splitFrame(second), { url: images[1], box: "25,25,50,50,100" });
  assert.deepEqual(framed({ images, frame: [1, 0] }), images);
  assert.deepEqual(framed({ images }), images);
  assert.deepEqual(frameStyle("25,25,50,50,100"), { clipPath: "inset(25% 25% 25% 25%)", transform: "scale(1.94) translate(0%, 0%)" });
  assert.match(frameStyle("0,25,50,50,100").transform, /translate\(25%, 0%\)/);
  assert.match(frameStyle("40,40,20,20,100", 1.6).transform, /scale\(1\.6\)/);
  for (const box of [undefined, "", "0,0,100,100,100", "x,1,2,3,4", "90,0,50,50,100", "0,0,0,0,100"]) assert.equal(frameStyle(box), undefined);
});

test("Photo measuring keeps framed products and leaves full or coloured photos alone", async () => {
  const { default: sharp } = await import("sharp");
  const { measure, knownFrames } = await import("./photo-frames.mjs");
  const canvas = (background) => sharp({ create: { width: 400, height: 400, channels: 3, background } });
  const square = (size) => ({ input: { create: { width: size, height: size, channels: 3, background: "#205030" } } });
  const [x, y, w, h, ratio] = (await measure(await canvas("#fff").composite([square(160)]).png().toBuffer())).split(",").map(Number);
  assert(x >= 26 && x <= 30 && y >= 26 && y <= 30 && w >= 40 && w <= 46 && h >= 40 && h <= 46 && ratio === 100);
  assert.equal(await measure(await canvas("#fff").composite([square(390)]).png().toBuffer()), 0);
  assert.equal(await measure(await canvas("#c8b9a0").composite([square(160)]).png().toBuffer()), 0);
  assert.equal(await measure(await canvas("#fff").png().toBuffer()), 0);
  assert.deepEqual([...knownFrames([{ images: ["a", "b"], frame: [1, "x"] }, { images: ["c"] }])], [["b", "x"]]);
});

test("Every price guide works as a full aisle with its own products", () => {
  const { GUIDES, guideLabel } = load("../src/content/guides.ts");
  assert.equal(new Set(GUIDES.map((g) => g.match)).size, GUIDES.length);
  for (const g of GUIDES) for (const lang of ["fr", "ar"]) assert(guideLabel(g, lang).length > 2);
});
