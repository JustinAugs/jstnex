// Verify rendered values against the independently audited engine, including both orders.
import assert from "node:assert/strict";
import {publishedContext} from "./retrieval.mjs";
import {compareTrade,createTradeCalculator} from "../lib/data/trade-derived.ts";

const {chromium}=await import(process.env.JSTNEX_PLAYWRIGHT_MODULE||"playwright");
const data=await publishedContext();
const calc=createTradeCalculator(data);
const browser=await chromium.launch({channel:"chrome",chromiumSandbox:true});
const url=process.env.JSTNEX_TEST_URL || "http://127.0.0.1:3381";
try {
  const p=await browser.newPage({reducedMotion:"reduce",viewport:{width:1280,height:960}});
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.setDefaultTimeout(8000);
  await p.goto(url+"/analytics",{waitUntil:"networkidle"});
  await p.locator(".pair-toggle").click();
  const left=p.locator(".trade-choices select").first();
  const right=p.locator(".trade-choices select").last();
  const card=p.locator(".pair-panel");
  const date=card.locator(".insight-head select");
  const countries=data.countries.map(c=>c.code);
  const kinds=["balance","exportYoY","importYoY"];
  let comparisons=0;
  for(const [i,a] of countries.entries()) for(const b of countries.slice(i+1)) {
    await left.selectOption(a);
    await right.selectOption(b);
    for (const [aCode,bCode] of [[a,b],[b,a]]) {
      if(aCode===b) await card.locator(".pair-swap").click();
      assert.deepEqual([await left.inputValue(),await right.inputValue()],[aCode,bCode]);
      for (const [index,kind] of kinds.entries()) {
        const year=["2024","2018","1987"][index];
        await date.selectOption(year);
        await card.locator(".pair-tabs button").nth(index).click();
        const expected=compareTrade(calc,aCode,bCode,year,kind);
        const values=await card.locator(".pair-values strong").allTextContents();
        const numbers=values.map(v=>v.replaceAll(",","").replace("−","-").replace("+","").match(/-?\d+\.\d{2}/)?.[0]);
        assert.deepEqual(numbers,[expected.display,expected.left.display,expected.right.display],[aCode,bCode,year,kind].join("/"));
        assert.match(values[0],kind==="balance"?/USD/:/percentage points|个百分点/);
        assert.equal(await p.locator(".history-controls select").inputValue(),year);
        comparisons++;
      }
    }
  }
  assert.equal(comparisons,168);
  assert.deepEqual(errors,[]);
  console.log("28 pairs in both orders × 3 metrics: 168 rendered comparisons, 504 displayed numbers and linked years passed");
} finally { await browser.close(); }
