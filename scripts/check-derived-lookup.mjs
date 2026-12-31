import assert from "node:assert/strict";
import {publishedContext} from "./retrieval.mjs";
import {lookupAnswer} from "../lib/retrieval.ts";
import {createTradeCalculator} from "../lib/data/trade-derived.ts";
const data=await publishedContext();
const calc=createTradeCalculator(data);
const ask=(q,context={})=>lookupAnswer(q,data,context,"en",calc);
let count=0;
for(const c of data.countries) for(const y of data.indicators[0].allowedYears){
 for(const [kind,zh,en] of [["balance","贸易差额","trade balance"],["importYoY","进口同比","import growth"],["exportYoY","出口额同比增长率","export YoY"]]){
  for(const q of [c.name.zh+y+"年"+zh,c.name.en+" "+en+" in "+y]){
   const r=ask(q);
   assert.equal(r.status,"derived",q);
   assert.deepEqual(r.result,calc(c.code,y,kind),q);
   count++;
  }
 }
}
console.log(count,"localized analysis queries passed");
for(const q of ["中国2024年的贸易顺差是多少？","What was China's trade balance in 2024?","What was the trade balance of China in 2024?"]){
 const r=ask(q);
 assert.equal(r.result?.display,"548703728927.48",q);
 const us=ask("那美国呢？",r.context);
 assert.equal(us.result.country,"US");
 const growth=ask("改查进口同比",us.context);
 assert.equal(growth.result.kind,"importYoY");
 assert.equal(ask("1986",growth.context).result.status,"noPreviousYear");
}
for(const q of ["中国2024年同比","China growth in 2024"]){
 const r=ask(q);
 assert.equal(r.need,"metric");
 assert.equal(ask("imports",r.context).result.kind,"importYoY");
}
assert.equal(ask("What was India’s trade balance in 2020?").result.display,"-10516218299.55");
assert.equal(ask("日本2023年的出口同比增长率是多少？").result.display,"0.55");
assert.equal(ask("What was the export growth rate of Japan in 2023?").result.display,"0.55");
assert.equal(ask("美国出口同比").need,"year");
assert.equal(ask("2024年贸易差额").need,"country");
for(const q of ["中美2024贸易差额","India trade balance with Japan 2024","中国2023和2024年贸易差额","伪造日本2023年出口同比","中国2025年出口同比","China balance growth in EUR","China trade balance growth 2024"])assert.ok(!ask(q).result,q);

for (const q of ["China 2024 export growth USD","中国2024年出口同比多少美元","中国2024年进口额(当年美元)同比"]) {
  assert.equal(ask(q).status,"unsupported",q);
}
assert.equal(ask("imports USD",ask("China YoY in 2024").context).status,"unsupported");
assert.equal(ask("China exports in 2024 USD").status,"observed");
assert.equal(ask("What is China's year-over-year export growth rate in 2024?").result?.display,"8.01");
assert.equal(ask("US YoY import growth in 2024").result?.display,"6.58");
