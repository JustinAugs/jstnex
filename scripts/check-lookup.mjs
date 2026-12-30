import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
const { chromium, webkit, firefox } = await import(process.env.JSTNEX_PLAYWRIGHT_MODULE || "playwright");
const root = process.env.JSTNEX_TEST_URL || "http://127.0.0.1:3322";
const out = process.env.JSTNEX_BROWSER_OUTPUT;
for (const engine of process.env.QUICK ? [chromium] : [chromium, webkit, firefox]) {
  const browser = await engine.launch(engine === chromium ? {channel:"chrome", chromiumSandbox:true} : engine === firefox && root.includes("127.0.0.1") ? {firefoxUserPrefs:{"network.proxy.type":0}} : {});
  try {
    for (const lang of ["en","zh"]) {
      const page = await browser.newPage({ reducedMotion:"reduce" });
      page.setDefaultTimeout(6500);
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.addInitScript(l => localStorage.setItem("jstnex-language",l), lang);
      await page.goto(root);
      await page.waitForSelector("html[lang^=" + lang + "]");
      const modal = page.locator(".trade-lookup");
      const field = modal.locator("input");
      const open = page.locator(".lookup-open");
      const value = modal.locator(".lookup-value");
      const ask = async q => {await field.fill(q); await field.press("Enter");};
      const issues = [];
      for (const width of [1440,1120,1024,960,912,768,390,360,320]) {
        await page.setViewportSize({width,height:860});
        const h = await page.locator("header nav").first().evaluate(n => n.offsetHeight);
        if (h>86) issues.push([width,h]);
        await open.click();
        await modal.waitFor();
        assert.equal(await field.evaluate(el => el === document.activeElement), true);
        assert.match(await value.innerText(),/3,828,873,971,971.59/);
        assert.ok(await modal.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
        if (out && engine === chromium && [1440,768,390,320].includes(width)) {
          await modal.screenshot({path:out+"/lookup-"+lang+width+".png"});
          if(width===1440 && lang==="en") {
            await writeFile(out+"/dialog.html",await page.evaluate(() =>
              '<!doctype html><meta charset="utf-8"><base href="'+location.origin+'/">'+
              [...document.querySelectorAll('link[rel=stylesheet]')].map(e=>e.outerHTML).join("")+
              '<body><header>'+document.querySelector("dialog").outerHTML+'</header></body>'));
          }
        }
        await field.press("Escape");
        await modal.waitFor({state:"hidden"});
        assert.ok(await open.evaluate(el => el === document.activeElement));
      }
      console.log(engine.name(),lang,"nav wrap",issues);
      await page.keyboard.press("Control+k");
      await modal.waitFor();
      await modal.locator("select").first().selectOption("US");
      await modal.locator("select").last().selectOption("2023");
      assert.match(await value.innerText(),/3,073,360,000,000/);
      await modal.locator("summary").click();
      assert.equal(await modal.locator("details a").first().getAttribute("href"),"https://data.worldbank.org/indicator/NE.EXP.GNFS.CD");
      assert.match(await modal.innerText(),/2026-12-30/);
      if(out && engine===chromium) await modal.screenshot({path:out+"/source-"+lang+".png"});
      for(const q of ["","Brazil's exports of goods and services in 2023","伪造美国2023年数据","2024 年中国出口额与美国相比","美国2025年货物与服务出口额","x".repeat(220)]){
        await ask(q);
        assert.equal(await value.count(),0,q);
        assert.equal(await modal.locator("details").count(),0);
        assert.doesNotMatch(await modal.innerText(),/\{range\}/);
        if(q.includes("2025")) assert.match(await modal.innerText(),/1986–2024/);
        assert.ok((await modal.locator('[role=status]').innerText()).trim());
      }
      await ask("How much did the United States export in goods and services in 2022?");
      assert.match(await value.innerText(),/3,036,430,000,000/);
      await ask("2023年中国的货物和服务出口额为多少？");
      assert.match(await value.innerText(),/3,544,871,083,629.99/);
      await ask("Find Inventory Turnover");
      assert.match(await modal.innerText(),lang === "en" ? /Inventory Turnover/ : /库存周转率/);
      await ask("那美国呢？");
      assert.equal(await value.count(),0);
      await ask("2023年");
      await modal.locator("[role=group]").first().locator("button").first().click();
      assert.match(await value.innerText(),/3,073,360,000,000/);
      await ask("换成2024年");
      assert.match(await value.innerText(),/3,215,368,000,000/);
      await ask("How about China?");
      assert.match(await value.innerText(),/3,828,873,971,971.59/);
      await ask("美国出口额");
      assert.equal(await value.count(),0);
      if(out && engine===chromium) await modal.screenshot({path:out+"/clarify-"+lang+".png"});
      await modal.locator("select").last().selectOption("2022");
      assert.match(await value.innerText(),/3,036,430,000,000/);
      await modal.locator(".lookup-top button").click();
      await open.click();
      await ask("2023");
      assert.equal(await value.count(),0);
      await ask("Find EOQ");
      if(out && engine===chromium) await modal.screenshot({path:out+"/concept-"+lang+".png"});
      await modal.locator('.lookup-answer a').click();
      await page.waitForURL("**/supply-chain#concept-eoq");
      await page.waitForFunction(() => document.querySelector("#concept-eoq")?.parentElement.querySelector("details")?.open);
      await page.locator("#concept-library .segmented-control button").nth(1).click();
      await open.click();
      await ask("JIT");
      await modal.locator(".lookup-answer a").click();
      await page.waitForFunction(() => document.querySelector("#concept-just-in-time")?.parentElement.querySelector("details")?.open);
      await open.click();
      await modal.locator('.lookup-foot > a').click();
      await page.waitForURL("**/analytics?country=CN&flow=exports&year=2024#exact-values");
      await open.click();
      await field.press("Escape");
      await modal.waitFor({state:"hidden"});
      assert.deepEqual(errors,[]);
      assert.deepEqual(issues,[]);
      await page.close();
    }
  } finally {await browser.close();}
}
