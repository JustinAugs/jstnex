import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { publishedContext } from "./retrieval.mjs";
import { createTradeCalculator } from "../lib/data/trade-derived.ts";

const data = await publishedContext();
const calculate = createTradeCalculator(data);
const results = [];
for (const {code} of data.countries) {
  for (let y=1986; y<=2024; y++) {
    for (const kind of ["balance","exportYoY","importYoY"]) {
      const r = calculate(code,String(y),kind);
      if (r.status === "calculated") {
        assert.equal(r.unit,kind==="balance"?"USD":"%");
        const [a,b] = r.inputs;
        assert.equal(a.recordId,code);
        assert.equal(b.recordId,code);
        assert.equal(a.period,String(y));
        assert.equal(b.period,String(kind==="balance"?y:y-1));
        assert.equal(a.providerIndicatorId,kind==="importYoY"?"NE.IMP.GNFS.CD":"NE.EXP.GNFS.CD");
        assert.equal(b.providerIndicatorId,kind==="exportYoY"?"NE.EXP.GNFS.CD":"NE.IMP.GNFS.CD");
        for (const row of r.inputs) {
          assert.equal(row.url,"https://data.worldbank.org/indicator/"+row.providerIndicatorId);
          assert.equal(row.license,"https://creativecommons.org/licenses/by/4.0/");
        }
      }
      results.push(r);
    }
  }
}
const oracle = fileURLToPath(new URL("./check-derived.py",import.meta.url));
const report = execFileSync("python3",["-E",oracle],{input:JSON.stringify(results),encoding:"utf8"});
assert.match(report,/Decimal verified/);
console.log(report.trim());

const china = calculate("CN","2024","balance");
assert.equal(china.display,"548703728927.48");
assert.equal(calculate("JP","1986","balance").display,"76375001631.86");
assert.equal(calculate("IN","1987","importYoY").display,"11.38");
assert.equal(calculate("US","2024","exportYoY").display,"4.62");
assert.equal(calculate("VN","1986","exportYoY").status,"noPreviousYear");
assert.equal(calculate("CN","2025","balance").status,"missing");
assert.equal(calculate("CN","2024","balanceYoY").status,"invalid");

const fixture = data.observations.filter(r=>r.recordId==="CN" && ["2024","2023","2022"].includes(r.period));
function sample(edit, kind="balance") {
  const d = structuredClone({observations:fixture,indicators:data.indicators,sources:data.sources});
  const find = (year,flow) => d.observations.find(r=>r.period===year && r.indicatorId.startsWith(flow));
  const current = find("2024","exports");
  const other = kind==="balance" ? find("2024","imports") : find("2023","exports");
  edit(current,other,d);
  return createTradeCalculator(d)("CN","2024",kind);
}
for (const [a,b,display,direction] of [
  ["7.000","7","0.00","balanced"],
  ["0","1.005","-1.01","deficit"],
  ["0.0001","0.0002","0.00","deficit"],
  ["9007199254740993.005","9007199254740993","0.01","surplus"],
]) {
  const r=sample((x,y)=>{x.value=a;y.value=b});
  assert.equal(r.display,display);
  assert.equal(r.direction,direction);
}
const growth = (a,b)=>sample((x,y)=>{x.value=a;y.value=b},"exportYoY");
assert.equal(growth("0","0").status,"zeroBase");
assert.equal(growth("1","0.000").status,"zeroBase");
assert.equal(growth("0","4").display,"-100.00");
assert.equal(growth("2","3").display,"-33.33");
assert.equal(growth("999999","1000000").display,"0.00");
assert.equal(growth("20001","20000").display,"0.01");
assert.equal(growth("19999","20000").display,"-0.01");
const cases = [
  ["missing",a=>{a.status="missing";a.value=null}],
  ["missing",(_,b,d)=>{d.observations=d.observations.filter(o=>o!==b)}],
  ["noPreviousYear",(_,b,d)=>{d.observations=d.observations.filter(o=>o!==b)},"exportYoY"],
  ["duplicate",(_,b,d)=>d.observations.push(b)],
  ["incompatible",a=>a.currency="EUR"],
  ["incompatible",(_,b)=>b.scale=1000],
  ["incompatible",a=>a.priceBasis="constant"],
  ["incompatible",(_,b)=>b.unit="CNY"],
  ["incompatible",(_,b,d)=>d.indicators[0].frequency="monthly"],
  ["unverified",(_,b,d)=>d.sources[1].admission="pending"],
  ["unverified",(_,b,d)=>d.sources[1].datasetUrl=d.sources[0].datasetUrl],
  ["unverified",(_,b,d)=>d.sources[0].licenseUrl=""],
  ["unverified",(_,b,d)=>d.sources.push(d.sources[0])],
  ["unverified",(_,b,d)=>d.indicators[0].providerIndicatorId="NE.IMP.GNFS.CD"],
  ["unverified",a=>a.countryIso3="USA"],
  ["unverified",a=>a.upstreamDatasetUpdatedAt="2020-01-01"],
  ["unverified",a=>a.batchId="wdi-"+"0".repeat(64),"exportYoY"],
  ["invalid",a=>a.value="1e9"],
  ["invalid",a=>a.value="-1"],
  ["invalid",a=>a.value=null],
];
for (const [status,edit,kind] of cases) {
  const r=sample(edit,kind);
  assert.equal(r.status,status);
  assert.ok(!("display" in r || "exact" in r));
}
assert.deepEqual(calculate("CN","2024","balance"),china);
console.log("Pinned samples, rounding, zero base, gaps, units and provenance passed.");
