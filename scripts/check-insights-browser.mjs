import assert from "node:assert/strict";
const {chromium}=await import(process.env.JSTNEX_PLAYWRIGHT_MODULE);
const browser=await chromium.launch({channel:"chrome",chromiumSandbox:true});
const base=process.env.JSTNEX_TEST_URL;
try{
 for(const width of [1440,768,390,320]) for (const lang of ["zh","en"]){
  const p=await browser.newPage({viewport:{width,height:950},reducedMotion:"reduce"});
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.setDefaultTimeout(6000);
  await p.addInitScript(l=>localStorage.setItem("jstnex-language",l),lang);
  await p.goto(base+"/analytics",{waitUntil:"networkidle"});
  const card=p.locator("#trade-insights");
  const overflow=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  assert.match(await card.innerText(),/548,703,728,927.48/);
  assert.equal(await card.locator(".signed-bars button").count(),10);
  await card.locator("summary").click();
  assert.equal(await card.locator("details a").count(),3);
  await overflow();
  await card.locator(".insight-tabs button").nth(1).click();
  await card.locator("select").selectOption("1986");
  assert.equal(await card.locator(".signed-bars button").count(),39);
  assert.match(await card.innerText(),/无上年数据|Previous year unavailable/);
  await card.locator(".signed-bars button").first().press("ArrowRight");
  assert.equal(await card.locator("select").inputValue(),"1987");
  await p.locator(".lookup-open").click();
  const modal=p.locator("dialog[open]");
  async function ask(q){
   const input=modal.locator("input[type=search]");
   await input.fill(q);await input.press("Enter");
   await p.waitForFunction(()=>document.querySelector("dialog[open] input").value==="");
  }
  await ask(lang==="zh"?"中国2024年同比":"China YoY in 2024");
  assert.match(await modal.innerText(),/出口同比还是进口同比|Export YoY or import YoY/);
  await modal.locator(".lookup-controls button").last().click();
  assert.match(await modal.innerText(),/3.56%/);
  await ask(lang==="zh"?"中国2024年的贸易差额是多少":"China trade balance in 2024");
  assert.match(await modal.innerText(),/548,703,728,927.48/);
  await modal.locator("summary").click();
  assert.equal(await modal.locator("details a").count(),3);
  assert.equal(await modal.evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
  await ask(lang==="zh"?"那美国呢":"How about the United States?");
  assert.match(await modal.innerText(),/逆差|Deficit/);
  await ask(lang==="zh"?"改查出口同比":"Switch to export growth");
  assert.match(await modal.innerText(),/4.62%/);
  await modal.locator(".lookup-foot > a").click();
  await p.waitForURL("**/analytics?country=US&flow=exports&year=2024&metric=exportYoY#trade-insights");
  await p.waitForFunction(()=>document.querySelectorAll(".insight-tabs button")[1].ariaPressed==="true");
  assert.match(await card.innerText(),/4.62%/);
  await overflow();
  await p.goto(base+"/global/in",{waitUntil:"networkidle"});
  await card.locator("select").selectOption("1987");
  await card.locator(".insight-tabs button").last().click();
  assert.match(await card.innerText(),/11.38%/);
  await overflow();
  await card.locator(".insight-end > a").click();
  await p.waitForURL("**/analytics?country=IN&flow=imports&year=1987&metric=importYoY#trade-insights");
  await p.waitForFunction(()=>document.querySelector(".insights select").value==="1987");
  assert.match(await card.innerText(),/11.38%/);
  await card.locator("summary").click();
  await card.screenshot({path:process.env.JSTNEX_BROWSER_OUTPUT+"/insights-"+width+lang+".png"});
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(width,lang,"passed");
 }
}finally{await browser.close()}
