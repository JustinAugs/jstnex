import assert from "node:assert/strict";
const {chromium,webkit,firefox}=await import(process.env.JSTNEX_PLAYWRIGHT_MODULE||"playwright");
const base=process.env.JSTNEX_TEST_URL;
const folder=process.env.JSTNEX_BROWSER_OUTPUT;
for(const engine of [chromium,webkit,firefox]){
  const browser=await engine.launch(engine===chromium?{channel:"chrome",chromiumSandbox:true}:
    engine===firefox?{firefoxUserPrefs:{"network.proxy.type":0}}:{});
  try{
    for (const width of engine===chromium?[1440,768,390,320]:[1024]) for(const lang of ["zh","en"]){
      const zh=lang==="zh",errors=[];
      const p=await browser.newPage({viewport:{width,height:960},reducedMotion:"reduce"});
      p.on("pageerror",e=>errors.push(e.message));
      p.setDefaultTimeout(10000);
      await p.addInitScript(l=>localStorage.setItem("jstnex-language",l),lang);
      await p.addInitScript(()=>{
        Object.defineProperty(navigator,"clipboard",{value:{writeText:async url=>{
          if(innerWidth<400) throw new Error("clipboard denied");
          window.copiedComparison=url;
        }}});
      });
      await p.goto(base+"/analytics",{waitUntil:"networkidle"});
      const toggle=p.locator(".pair-toggle"),panel=p.locator(".pair-panel");
      const modal=p.locator("dialog[open]"),date=panel.locator(".insight-head select");
      const overflow=async el=>assert.equal(await el.evaluate(e=>e.scrollWidth>e.clientWidth+1),false);
      const read=async (el,s)=>{await el.locator(".pair-values strong").first().filter({hasText:s}).waitFor()};
      await toggle.click();
      await read(panel,"1,447,163,728,927.48");
      await overflow(panel);
      await panel.locator(".pair-tabs button").nth(1).click();
      await read(panel,"+3.39");
      await panel.locator(".pair-swap").click();
      await read(panel,"−3.39");
      await panel.locator(".pair-swap").click();
      await date.selectOption("1986");
      await read(panel,zh?"无上年":"unavailable");
      await panel.locator('input[type=range]').press("ArrowRight");
      assert.equal(await date.inputValue(),"1987");
      await date.selectOption("2018");
      await read(panel,"+3.27");
      await panel.locator(".pair-scale select").selectOption("20");
      assert.equal(await p.locator("#exact-values tbody tr").count(),20);
      await p.locator(".history-controls button").first().click();
      assert.equal(await panel.locator(".pair-scale select").inputValue(),"5");
      assert.equal(await date.inputValue(),"2024");
      await panel.locator("summary").first().click();
      assert.equal(await panel.locator("details a").count(),6);
      await overflow(panel);
      await panel.locator("summary").first().click();
      const slider=panel.locator("input[type=range]");
      await slider.hover({position:{x:2,y:8}});
      await panel.locator(".bar-years strong").filter({hasText:"2020"}).waitFor();
      assert.equal(await date.inputValue(),"2024");
      await panel.locator(".pair-copy").hover();
      await read(panel,"+3.39");
      await panel.locator(".pair-copy").click();
      const fallback=panel.locator(".insight-end > a");
      await p.waitForFunction(()=>document.querySelector(".insight-end > a")||
        /Copied|已复制/.test(document.querySelector(".pair-copy").textContent));
      if(!await fallback.count()) {
        const url=await p.evaluate(()=>window.copiedComparison);
        assert.equal(url,base+"/analytics?country=CN&compare=US&flow=exports&year=2024&metric=exportYoY&span=5#trade-insights");
        await p.goto(url);
        await read(panel,"+3.39");
        assert.equal(await p.locator("#exact-values tbody tr").count(),5);
      } else {
        const href=await fallback.getAttribute("href");
        assert.ok(href.includes("compare=US")&&href.includes("span=5"));
        await p.goto(base+href);
        await read(panel,"+3.39");
      }
      await overflow(p.locator("html"));
      await toggle.click();
      await p.locator(".signed-bars").waitFor();
      assert.equal(await p.locator(".insight-tabs button").nth(1).getAttribute("aria-pressed"),"true");
      await p.locator(".lookup-open").click();
      async function ask(q){
        const field=modal.locator("input[type=search]");
        await field.fill(q);
        await field.press("Enter");
        await p.waitForFunction(()=>document.querySelector("dialog[open] input").value==="");
      }
      await ask(zh?"中国和美国":"China vs US");
      await ask("2024");
      await ask(zh?"出口同比":"Export growth");
      await read(modal,"+3.39");
      await ask(zh?"换成进口同比":"Switch to import growth");
      await read(modal,"−3.02");
      await ask(zh?"那2020年呢":"How about 2020?");
      await ask(zh?"把美国换成日本":"Replace the US with Japan");
      assert.match(await modal.innerText(),/日本|Japan/);
      assert.match(await modal.locator(".lookup-answer").innerText(),/2020/);
      await overflow(modal);
      const expected=await modal.locator(".pair-values").innerText();
      await modal.locator(".lookup-foot > a").click();
      await p.waitForURL("**/analytics?country=CN&compare=JP&flow=imports&year=2020&metric=importYoY#trade-insights");
      await panel.waitFor();
      assert.equal(await panel.locator(".pair-values").innerText(),expected);
      assert.equal(await p.locator(".trade-choices select").last().inputValue(),"JP");
      await overflow(p.locator("html"));
      if(folder&&engine===chromium)await panel.screenshot({path:folder+"/pair-"+width+lang+".png"});
      if(width===1440){
        for (const query of ["compare=CN","compare=US&flow=bogus","compare=US&span=999",
          "compare=US&metric=gdp","compare=US&year=2040","compare=JP&compare=US"]) {
          await p.goto(base+"/analytics?country=CN&"+query);
          await p.locator(".analytics-page > [role=status]").first().waitFor();
          assert.equal(await panel.count(),0);
        }
      }
      assert.deepEqual(errors,[]);
      console.log(engine.name(),width,lang,"passed");
      await p.close();
    }
  }finally{await browser.close()}
}
