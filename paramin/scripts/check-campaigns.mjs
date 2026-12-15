import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const base = process.argv[2] || "http://localhost:3272";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [390, 360, 1366]) {
    const ar = width === 360;
    const p = await b.newPage({ viewport: { width, height: 844 } });
    const u = base + (ar ? "/ar" : "");
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
    p.setDefaultTimeout(90000);
    await p.addInitScript(() => {
      window.events = [];
      Object.defineProperty(window, "Notification", {value:class {
        static permission = "default";
        static async requestPermission(){ this.permission="granted";return this.permission; }
        constructor(){window.notified=true;}
      }});
      Object.defineProperty(navigator,"share",{value:({url})=>{window.shared=url}});
      Object.defineProperty(navigator, "sendBeacon", {
        value: (url, data) => {
          if (url === "/api/journey") window.events.push(JSON.parse(data));
          return true;
        },
      });
    });
    await p.route("**/*", (r) =>
      /\/api\/(view|journey)|\/go\/|\/script.js/.test(r.request().url())
        ? r.abort()
        : r.continue(),
    );
    const go = async (path) => {
      const r = await p.goto(u + path, { waitUntil: "domcontentloaded" });
      assert(r.ok(), path + " " + r.status());
      await p.waitForTimeout(600);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " overflow",
      );
    };
    await go(
      (ar ? "" : "/") + "?utm_source=facebook&utm_campaign=qa_solaire_test&utm_medium=paid_social&fbclid=test",
    );
    assert(p.url().includes("/comparer/solaire?"));
    await p.locator("main li button[aria-expanded]:enabled").first().click();
    assert.equal(await p.locator("main ul>li").count(), 12);
    const events = await p.evaluate(() => window.events);
    const arm = events.find((e) => e.k.startsWith("cta_"));
    assert(arm && arm.m);
    assert.equal(events.filter(e=>e.k==="meta_paid").length,1);
    assert.equal(arm.k, parseInt(arm.v[0], 16) < 8 ? "cta_a" : "cta_b");
    await p.locator('main li a[href^="/go/"]:visible').first().waitFor();
    console.log(width, "Meta", arm.k);
    if (!process.argv[2])
      await p.screenshot({ path: ".next/solar" + width + ".png" });
    const budget = p.locator("main select").first();
    await budget.selectOption("30");
    assert((await p.locator("main ul>li").count()) < 12);
    await p.getByRole("button",{name:ar?"مشاركة":"Partager"}).first().click();
    assert.equal(await p.evaluate(()=>window.shared),u+"/comparer/solaire?budget=30");
    await budget.selectOption("0");
    assert.equal(await p.locator("main ul>li").count(),12);
    await go("/categorie/solaire");
    const delivery = p.locator('main a[href$="/comparer/solaire?livraison=1"]').first();
    assert.equal(await p.locator('main a[href*="max=30"]').count() > 0, true);
    await delivery.click();
    await p.locator('main button[aria-pressed="true"]:enabled').filter({hasText:ar?"مع التوصيل":"Avec livraison"}).waitFor();
    await budget.selectOption("50");
    await p.locator('main a[href$="/categorie/solaire?stock=1&max=50"]').first().click();
    await p.waitForURL("**/categorie/solaire?stock=1&max=50");
    await p.locator("main h3").first().waitFor();
    await go("/categorie/solaire?stock=1&max=0.01");
    await p.getByRole("link",{name:ar?"عرض كل الأسعار":"Voir tous les prix",exact:true}).first().click();
    await p.waitForURL("**/categorie/solaire?stock=1");
    console.log(width, "category delivery + budget recovery OK");
    await go(ar ? "" : "/");
    if (!process.argv[2])
      await p.screenshot({ path: ".next/home" + width + ".png" });
    await go(
      "/recherche?q=" +
        encodeURIComponent(
          ar ? "واقي شمس أقل من ٤٠ دينار" : "écran solaire moins de 50 DT",
        ),
    );
    assert((await p.locator("main h3").count()) > 0);
    await go("/produit/svr-sebiaclear-micro-peel-150ml-e0986ff7");
    const watch = p.getByRole("button", {
      name: ar ? "تابع السعر" : "Suivre le prix",
      exact: true,
    });
    await watch.waitFor();
    await p.waitForLoadState("load");
    await watch.click();
    await p.locator('main a[href$="/suivi"]').first().waitFor();
    await go("/suivi");
    await p.locator('main a[href*="e0986ff7"]').waitFor();
    if(width===1366) {
      await p.evaluate(() => {
        const e = new Event("beforeinstallprompt",{cancelable:true});
        e.prompt=async()=>{window.installAsked=true};
        window.dispatchEvent(e);
      });
      await p.getByRole("button",{name:"Installer Paramini"}).click();
      assert(await p.evaluate(()=>window.installAsked));
      const notify=p.getByRole("button",{name:"Signaler les baisses à l’ouverture de ma liste"});
      await notify.click();
      await p.getByRole("button",{name:"Désactiver les notifications du navigateur"}).click();
    }
    await p.locator("main li summary").first().click();
    const form = p.locator("main li form").first();
    await form.locator("button[aria-pressed]").nth(1).click();
    const target = form.locator("input[name=target]");
    assert(Number(await target.inputValue()) > 0);
    await form.locator("input[name=email]").fill("test@example.invalid");
    await target.fill("999999");
    await form.locator("button:not([type=button])").click();
    await form.locator('[role="alert"]').waitFor();
    assert.equal(await form.locator("input[name=email]").inputValue(), "test@example.invalid");
    await p.locator("main li button").first().click();
    await p.locator('main a[href$="/comparer"]').waitFor();
    await p.context().addCookies([{name:"pm_fav",value:"e0986ff7:50",url:base}]);
    await go("/favoris");
    assert(await p.locator('main a[href$="#price-alert"]').count() > 0);
    const wa = await p.locator('main a[href^="https://wa.me/"]').first().getAttribute("href");
    assert.equal(new URL(wa).searchParams.get("text"),u + "/favoris#liste=e0986ff7");
    await p.context().addCookies([{name:"pm_fav",value:"e0986ff7::2",url:base}]);
    await go("/favoris");
    const pair = await p.locator('main a[href^="https://wa.me/"]').first().getAttribute("href");
    assert.equal(decodeURIComponent(new URL(pair).searchParams.get("text")),u+"/favoris#liste=e0986ff7::2");
    await p.context().addCookies([{name:"pm_fav",value:"e0986ff7%7Cd89e32e8",url:base}]);
    await go("/favoris");
    await p.getByText(ar?"مقارنة المنتجات جنباً إلى جنب":"Comparer les produits côte à côte",{exact:true}).click({timeout:12000});
    assert.equal(await p.locator("main details article").count(),2);
    const area = p.locator("main select").filter({has:p.locator('option[value="tunis"]')}).first();
    await area.selectOption("tunis");
    await p.waitForFunction(()=>document.cookie.includes("pm_area=tunis"));
    await p.reload({waitUntil:"domcontentloaded"});
    assert.equal(await area.inputValue(),"tunis");
    await area.selectOption("other");
    await p.waitForFunction(()=>document.cookie.includes("pm_area=other"));
    await p.reload({waitUntil:"domcontentloaded"});
    assert.equal(await area.inputValue(),"other");
    await area.selectOption("");
    await p.waitForFunction(()=>!document.cookie.includes("pm_area="));
    await go("/recherche?q="+encodeURIComponent(ar?"نحب شامبو للشعر الجاف":"nheb ecran solaire ta7t 50dt"));
    assert(await p.locator("main h3").count()>0);
    console.log(width,"side-by-side, zone and dialect OK");
    await go("/paras");
    assert(await p.locator('main a[href$="/paras/parahealth"]').count() >= 1);
    await go("/paras/parahealth");
    assert((await p.locator("main h3").count()) > 0);
    assert(!(await p.content()).includes('content="noindex'));
    await go("/paras/parahealth?max=50&sort=prix-asc");
    const shopPrices = (await p.locator("main span.text-xl.num").allTextContents()).map(s=>parseFloat(s.replace(",", ".")));
    assert(shopPrices.length && shopPrices.every((n,i)=>n<=50 && (!i || n>=shopPrices[i-1])));
    assert((await p.content()).includes('content="noindex'));
    await go("/marque/svr");
    assert((await p.content()).includes("CollectionPage"));
    console.log(width,"para + brand + WhatsApp OK");
    await go("/petits-prix");
    assert.equal(await p.locator('link[rel=canonical]').getAttribute("href"), "https://paramini.tn"+(ar?"/ar":"")+"/petits-prix");
    assert.equal(await p.locator("main section").count(),6);
    const prices = await p.locator("main section span.text-xl.num").allTextContents();
    assert(prices.length > 0 && prices.every(s=>parseFloat(s.replace(",", "."))<=50));
    assert.equal(await p.locator('main section a[href*="max=50"]').count(),6);
    assert((await p.content()).includes("CollectionPage"));
    console.log(width, prices.length, "budget products + alert validation OK");
    assert.deepEqual(errors, []);
    console.log(width, "budget + watch OK");
    await p.close();
  }
} finally {
  await b.close();
}
