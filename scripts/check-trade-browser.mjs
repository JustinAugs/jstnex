import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const {chromium}=await import(process.env.JSTNEX_PLAYWRIGHT_MODULE);
const d=JSON.parse(readFileSync("data/trade-20261230/snapshot.json","utf8"));
const browser=await chromium.launch({channel:"chrome",chromiumSandbox:true});
try {
 for(const width of [320,390,768,1440]) for(const lang of ["zh","en"]){
  const page=await browser.newPage({viewport:{width,height:960},reducedMotion:"reduce"});
  page.setDefaultTimeout(7000);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(l=>localStorage.setItem("jstnex-language",l),lang);
  await page.goto(process.env.JSTNEX_TEST_URL+"/analytics");
  await page.waitForSelector('html[lang^="'+lang+'"]');
  const panels=page.locator(".trade-choices"), modes=panels.locator("button"), select=panels.locator("select");
  await select.first().selectOption("SG");
  await select.last().selectOption("JP");
  const span=page.locator(".history-controls button");
  const calendar=page.locator(".history-controls select");
  const rows=page.locator("#exact-values tbody tr");
  assert.equal(await rows.count(),10);
  for(const [i,count] of [5,10,20,39].entries()){
   await span.nth(i).click();
   assert.equal(await rows.count(),count);
   assert.equal(await page.locator(".export-series-line").count(),2);
   const labels=await page.locator(".export-chart text[text-anchor=middle]").evaluateAll(nodes =>
     nodes.map(node => node.getBoundingClientRect().toJSON()));
   assert.ok(labels.every((label,i) => !i || label.left > labels[i-1].right));
  }
  await page.locator(".year-targets").hover({position:{x:1,y:4}});
  assert.equal(await calendar.inputValue(),"1986");
  await page.mouse.move(1,1);
  for(const m of [0,1,2]){
   await modes.nth(m).click();
   for(const y of ["1986","2001","2022","2023","2024"]){
    await calendar.selectOption(y);
    assert.equal(await calendar.inputValue(),y);
    assert.equal(await page.locator(".export-chart-current").textContent(),y);
    const tr=page.locator('tr[data-selected=true]');
    assert.equal(await tr.getAttribute("id"),"trade-"+y);
    assert.equal(await page.locator(".analytics-year a").getAttribute("href"),"#trade-"+y);
    const values=await tr.locator("td").allTextContents();
    for(const col of [0,1]){
     const code=col && m!==2?"JP":"SG";
     const flow=(m===2?col:m)?"imports":"exports";
     const expected=d.observations.find(r=>r.recordId===code&&r.indicatorId.startsWith(flow)&&r.period===y);
     assert.equal(values[col].replaceAll(",",""),expected.value);
    }
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,width+" "+lang+" "+m);
   assert.equal(await page.locator(".analytics-source a[href*='data.worldbank.org/indicator']").count(),m===2?2:1);
  }
  await page.mouse.move(1,1);
  await page.screenshot({path:process.env.JSTNEX_BROWSER_OUTPUT+"/compare-"+lang+width+".png"});
  await page.locator(".lookup-open").click();
  const modal=page.locator("dialog[open]");
  await modal.locator("select").first().selectOption("SG");
  await modal.locator('[role=group]').first().locator("button").last().click();
  assert.match(await modal.locator("details a").first().getAttribute("href"),/NE.IMP/);
  assert.equal(await modal.evaluate(n=>n.scrollWidth>n.clientWidth+1),false);
  await modal.locator("select").last().selectOption("2022");
  await modal.locator(".lookup-foot > a").click();
  await page.waitForURL("**/analytics?country=SG&flow=imports&year=2022#exact-values");
  await page.waitForFunction(()=>document.querySelector(".trade-choices select")?.value==="SG");
  assert.equal(await calendar.inputValue(),"2022");
  assert.match(await page.locator(".analytics-source a").first().getAttribute("href"),/NE.IMP/);
  await page.goto(process.env.JSTNEX_TEST_URL+"/analytics?country=IN&flow=imports&year=1986#exact-values");
  await page.waitForFunction(()=>document.querySelector(".history-controls select")?.value==="1986");
  assert.equal(await rows.count(),39);
  assert.equal(await select.first().inputValue(),"IN");
  await calendar.focus();
  await calendar.press("ArrowUp");
  await page.waitForFunction(()=>document.querySelector(".history-controls select")?.value==="1987",null,{timeout:3000});
  assert.equal(await calendar.inputValue(),"1987");
  await page.goto(process.env.JSTNEX_TEST_URL+"/analytics?year=2025");
  await page.locator(".analytics-page [role=status]").first().waitFor();
  assert.equal(await calendar.inputValue(),"2024");
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width,lang,"OK");
 }
} finally { await browser.close(); }
