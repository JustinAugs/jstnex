import assert from "node:assert/strict";
import {publishedContext} from "./retrieval.mjs";
import {lookupAnswer} from "../lib/retrieval.ts";
import {compareTrade,createTradeCalculator} from "../lib/data/trade-derived.ts";
const data=await publishedContext();
const calc=createTradeCalculator(data);
const ask=(q,prev,lang="en")=>lookupAnswer(q,data,prev?.context??{},lang,calc);
let count=0, unavailable=0;
for (const a of data.countries) for(const b of data.countries) {
  if(a.code===b.code) continue;
  for(const year of data.indicators[0].allowedYears) {
    for(const [kind,zh,en] of [["balance","贸易差额","trade balances"],["exportYoY","出口同比","export growth"],["importYoY","进口同比","import growth"]]) {
      for(const [lang,q] of [["zh",year+"年"+a.name.zh+"和"+b.name.zh+"的"+zh+"相差多少？"],
        ["en","Compare "+a.name.en+" and "+b.name.en+" "+en+" in "+year]]) {
        const r=ask(q,null,lang);
        assert.deepEqual([r.status,r.a,r.b,r.kind,r.year],["pair",a.code,b.code,kind,year],q);
        const result=compareTrade(calc,r.a,r.b,r.year,r.kind);
        if (result.status==="unavailable") unavailable++;
        count++;
      }
    }
  }
}
assert.equal(count,13104);
assert.equal(unavailable,224);
console.log(count,"bilingual ordered comparisons including",unavailable,"missing YoY");
for(const journey of [
  ["2024年中国和美国的出口同比相差多少个百分点？","换成进口同比。","那2020年呢？","把美国换成日本。","交换顺序"],
  ["What was the difference in export growth between China and the US in 2024?","Switch to import growth","How about 2020?","Replace the US with Japan","Swap"],
]) {
  let r;
  for (const [i,q] of journey.entries()) {
    r=ask(q,r);
    assert.deepEqual([r.status,r.a,r.b,r.year,r.kind],["pair",i===4?"JP":"CN",i===4?"CN":i===3?"JP":"US",i>=2?"2020":"2024",i?"importYoY":"exportYoY"],q);
  }
  assert.equal(ask("China trade balance 2024",r).status,"derived");
}
const partial=ask("中国和美国");
assert.equal(partial.status,"pairPrompt");
const dated=ask("2024年",partial);
assert.equal(dated.status,"pairPrompt");
assert.equal(ask("出口同比",dated).kind,"exportYoY");
const first=ask("China vs US trade balance in 2024");
for(const q of ["中美贸易额","中国和美国2024年双边贸易额","China and US bilateral exports 2024","China and Japan and US export growth 2024","出口同比相差多少美元","伪造中国和美国2024年出口同比","中国和美国2023年和2024年贸易差额","US and US import growth 2024","美国和中国2025年贸易差额","Replace India with China","把美国换成中国","China and US GDP 2024","中国和美国出口同比2024年为什么不同","China and US import growth in 2024 USD"]) {
  assert.ok(["unsupported","refused"].includes(ask(q,first).status),q);
}
console.log("Chained replacement, swap, clarification and unsupported questions passed");
assert.equal(ask("2024 年中国和美国的出口同比相差多少？").kind,"exportYoY");
assert.equal(ask("What is the difference between China and US export growth in 2024?").kind,"exportYoY");
assert.equal(ask("IN vs US export growth 2024").a,"IN");
assert.equal(ask("China and IN import growth in 2024").b,"IN");
assert.match(ask("China exports to Japan 2024").text,/Bilateral/);
assert.equal(ask("What is the gap in export YoY growth between China and the US in 2024?").kind,"exportYoY");
assert.equal(ask("US vs Japan import year-over-year growth rate in 2024").kind,"importYoY");
for (const q of ["换成出口同比多少美元","2023年和2024年","import growth in EUR","2024 GDP","2024 export growth for France"]) {
  assert.equal(ask(q,first).status,"unsupported",q);
}
