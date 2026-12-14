import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const base = process.argv[2] || "http://localhost:3100";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [390, 360, 1366]) {
    const ar = width === 360,
      u = base + (ar ? "/ar" : ""),
      p = await b.newPage({ viewport: { width, height: 840 } });
    p.setDefaultTimeout(90000);
    p.on("requestfailed", (r) => {
      if (r.url().includes("ocr-v1")) console.log("failed", r.url());
    });
    p.on("pageerror", (e) => console.log("error", e.message.slice(0, 100)));
    await p.route("**/*", (r) =>
      r.request().resourceType() === "image" ||
      /\/api\/(view|journey)|\/go\/|\/script.js/.test(r.request().url())
        ? r.abort()
        : r.continue(),
    );
    const go = async (path) => {
      assert(
        (await p.goto(u + path, { waitUntil: "domcontentloaded" })).ok(),
        path,
      );
      await p.waitForTimeout(800);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " overflow",
      );
    };

    await go("/scanner");
    const upload = p.locator("input[type=file]:enabled").first();
    await upload.setInputFiles({
      name: "bad.png",
      mimeType: "image/png",
      buffer: Buffer.from("bad"),
    });
    await p.locator("main [role=alert]").first().waitFor();
    const external = [];
    p.on("request", (r) => {
      if (
        r.url().includes("ocr-v1") ||
        r.url().includes("traineddata") ||
        r.url().includes("tesseract")
      )
        external.push(r.url());
    });
    const pic = await p.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 900;
      c.height = 400;
      const x = c.getContext("2d");
      x.fillStyle = "white";
      x.fillRect(0, 0, 900, 400);
      x.fillStyle = "#0b463f";
      x.font = "bold 72px Arial";
      x.fillText("SVR SEBIACLEAR", 75, 200);
      return c.toDataURL().split(",")[1];
    });
    await upload.setInputFiles({
      name: "label.png",
      mimeType: "image/png",
      buffer: Buffer.from(pic, "base64"),
    });
    const label = p.locator("#scan-label");
    await label.waitFor({ timeout: 45000 });
    console.log("OCR", width, await label.inputValue(), external.length);
    assert.match(await label.inputValue(), /SEBIACLEAR/i);
    assert(
      external.length >= 2 &&
        external.every((url) => url.startsWith(base + "/")),
    );
    await label.fill("SVR Sebiaclear");
    await p.locator("form").filter({has:label}).locator("button").click();
    await p.waitForURL(/recherche.*SVR/,{waitUntil:"commit",timeout:30000});
    await go("/scanner");
    const img = await p.evaluate((rot) => {
      const c = document.createElement("canvas");
      c.width = rot ? 250 : 500;
      c.height = rot ? 500 : 250;
      const x = c.getContext("2d");
      x.fillStyle = "white";
      x.fillRect(0, 0, c.width, c.height);
      if (rot) {
        x.translate(250, 0);
        x.rotate(Math.PI / 2);
      }
      const L =
        "0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011".split(
          " ",
        );
      const bits =
        "101" +
        [..."662361001590"]
          .map((d, i) => {
            let s = L[d],
              f = "LLGGGLRRRRRR"[i];
            if (f !== "L")
              s = s.replace(/[01]/g, (b) => (b === "1" ? "0" : "1"));
            return (
              (i === 6 ? "01010" : "") +
              (f === "G" ? [...s].reverse().join("") : s)
            );
          })
          .join("") +
        "101";
      x.fillStyle = "black";
      [...bits].forEach((b, i) => {
        if (b === "1") x.fillRect(60 + i * 4, 25, 4, 200);
      });
      return c.toDataURL().split(",")[1];
    }, ar);
    await upload.setInputFiles({
      name: "ean.png",
      mimeType: "image/png",
      buffer: Buffer.from(img, "base64"),
    });
    await p.waitForURL(/e0986ff7.*source=scan/, { timeout: 30000 });

    console.log(width, "OK");
    await p.close();
  }
} finally {
  await b.close();
}
