import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {publishedContext} from "./retrieval.mjs";
import {compareTrade,createTradeCalculator} from "../lib/data/trade-derived.ts";

const data=await publishedContext();
const calculate=createTradeCalculator(data);
const rows=[];
for (const {code:a} of data.countries) {
  assert.equal(compareTrade(calculate,a,a,"2024","balance").status,"sameEconomy");
  for (const {code:b} of data.countries) {
    if (a===b) continue;
    for (const year of data.indicators[0].allowedYears) {
      for (const kind of ["balance","exportYoY","importYoY"]) {
        const r=compareTrade(calculate,a,b,year,kind);
        assert.equal(r.left.country,a);
        assert.equal(r.right.country,b);
        if (r.status==="calculated") {
          assert.equal(r.unit,kind==="balance"?"USD":"pp");
          for (const side of [r.left,r.right]) {
            assert.equal(side.inputs.length,2);
            assert.equal(side.year,year);
            assert.equal(side.kind,kind);
            for (const input of side.inputs) {
              assert.equal(input.recordId,side.country);
              assert.equal(input.url,"https://data.worldbank.org/indicator/"+input.providerIndicatorId);
            }
          }
        } else {
          assert.equal(r.left.status,"noPreviousYear");
          assert.equal(r.right.status,"noPreviousYear");
          assert.ok(!("display" in r) && !("exact" in r));
        }
        rows.push({key:[a,b,year,kind],status:r.status,direction:r.direction,display:r.display,exact:r.exact});
      }
    }
  }
}
const oracle=fileURLToPath(new URL("./check-comparison.py",import.meta.url));
console.log(execFileSync("python3",["-E",oracle],{input:JSON.stringify(rows),encoding:"utf8"}).trim());

const query=(a,b,year,kind)=>compareTrade(calculate,a,b,year,kind);
for (const args of [["XX","CN","2024","balance"],["US","CN","2025","balance"],
                    ["CN","US","20","balance"],["US","CN","2024","gdp"]]) {
  const r=query(...args);
  assert.equal(r.status,"unavailable");
  assert.ok(!("display" in r));
}
function fixture(edit,kind="balance") {
  const sample=structuredClone(data);
  const group=c=>sample.observations.filter(o=>o.recordId===c);
  const find=(c,y,flow)=>group(c).find(o=>o.period===y && o.indicatorId.startsWith(flow));
  const pair=c=>[find(c,"2024","exports"),kind==="balance"?find(c,"2024","imports"):find(c,"2023","exports")];
  edit(pair("CN"),pair("US"),sample.observations);
  return compareTrade(createTradeCalculator(sample),"CN","US","2024",kind);
}
for (const [change,status] of [
  [([a])=>{a.unit="EUR"},"incompatible"],
  [([a])=>{a.value=null;a.status="missing"},"missing"],
  [([a],_,rows)=>rows.push({...a}),"duplicate"],
  [([a])=>{a.batchId="unknown"},"unverified"],
]) {
  const r=fixture(change);
  assert.equal(r.status,"unavailable");
  assert.equal(r.left.status,status);
  assert.equal(r.right.status,"calculated");
  assert.ok(!("exact" in r));
}
for (const change of [
  ([a])=>{a.batchId="wdi-"+"0".repeat(64)},
  pair=>pair.forEach(row=>{row.upstreamDatasetUpdatedAt="2026-12-15"}),
]) {
  const r=fixture(change);
  assert.equal(r.status,"incompatible");
  assert.ok(!("display" in r));
}
const zero=fixture((_,[,b])=>{b.value="0"},"exportYoY");
assert.equal(zero.right.status,"zeroBase");
assert.equal(zero.status,"unavailable");
for(const [x,y,display,direction] of [
  ["9007199254740993.005","9007199254740993","0.01","higher"],
  ["0","0.005","-0.01","lower"],["1","1","0.00","equal"],
  ["1.004","1.005","0.00","lower"],
]) {
  const r=fixture(([a,b],[c,d])=>{a.value=x;c.value=y;b.value=d.value="0"});
  assert.equal(r.display,display);
  assert.equal(r.direction,direction);
}
for(const kind of ["balance","exportYoY","importYoY"]) {
  const r=query("CN","US","2024",kind);
  console.log(kind,r.left.display,r.right.display,r.display,r.unit);
}
