import assert from "node:assert/strict";
import {answer,publishedContext} from "./retrieval.mjs";
import {buildAnalytics} from "../lib/data/analytics.ts";
const d=await publishedContext();
const periods=d.indicators[0].allowedYears;
assert.equal(periods.length,39);
assert.equal(d.observations.length,d.countries.length*d.indicators.length*periods.length);
for(const period of ["1985","2025"]) assert.match(answer("India imports in "+period,d).text,/Outside the published range/);
assert.equal(answer("那1986年呢",d,{code:"CN",period:"2001",imports:true}).period,"1986");
let count=0;
for(const i of d.indicators){
  const incoming=i.providerIndicatorId==="NE.IMP.GNFS.CD";
  const flow=incoming?"imports":"exports";
  const chart=buildAnalytics(d,d.countries,flow);
  assert.equal(chart.economies.length,8);
  assert.ok(chart.coverage.every(c=>c.status==="covered"));
  for(const c of d.countries) for(const y of periods){
    const rows=d.observations.filter(o=>o.recordId===c.code && o.indicatorId===i.id && o.period===y);
    assert.equal(rows.length,1);
    const value=rows[0].value;
    assert.equal(chart.economies.find(e=>e.code===c.code).values[chart.years.indexOf(y)],value);
    for(const q of [c.name.zh+y+"年"+(incoming?"进口额":"出口额"),flow+" of goods and services from "+c.name.en+" in "+y]){
      const a=answer(q,d);
      assert.equal(a.value,value,q);
      assert.equal(a.citation.url,"https://data.worldbank.org/indicator/"+i.providerIndicatorId);
      assert.equal(a.citation.batchId,rows[0].batchId);
      count++;
    }
  }
}
assert.equal(answer("IN 2024 imports",d).country.code,"IN");
assert.equal(answer("imports in 2024",d).need,"country");
assert.equal(answer("China imports in 2024",d).country.code,"CN");
const context={code:"JP",period:"2024",imports:true};
assert.equal(answer("那印度呢",d,context).series,"NE.IMP.GNFS.CD");
assert.equal(answer("换成出口额",d,context).series,"NE.EXP.GNFS.CD");
for(const q of ["中国进出口额2023","China imports and exports 2023","India exports to Japan 2023","印度2025年进口额","中国2022年进口额同比增速","USA goods imports 2022","Japan imports in 2023 in EUR"]) assert.equal(answer(q,d).value,undefined,q);
for(const mutate of [s=>s.sources[1].admission="pending",s=>s.sources[1].datasetUrl=s.sources[0].datasetUrl,s=>s.observations.push({...s.observations.find(r=>r.recordId==="CN" && r.period==="2024" && r.indicatorId.startsWith("imports"))})]){
 const copy=structuredClone(d);mutate(copy);assert.equal(answer("中国2024年进口额",copy).status,"unverified");
}
console.log(count,"localized lookups, ",d.observations.length,"chart cells, follow-ups and rejection checks passed");
