import assert from "node:assert/strict";
import { answer, publishedContext } from "./retrieval.mjs";

const data = await publishedContext(true); // Frozen pilot acceptance. Current snapshot: check-trade.mjs.
const results = [];
function test(q, expect, context) {
  const r = answer(q, data, context);
  const actual = r.status === "navigation" ? r.id : r.status === "observed" ?
    [r.country.code, r.period, r.value].join("/") : r.status === "clarify" ? r.need : r.status;
  assert.equal(actual, expect, q);
  if (r.status !== "observed") {
    assert.equal(r.value, undefined);
    assert.equal(r.citation, undefined);
  }
  results.push({ q, expect, actual });
  return r;
}

const usa = "US/2023/3073360000000", china = "CN/2024/3828873971971.62";
for (const q of ["中国 2024 年出口额","China’s 2024 exports","2024年 中国 exports","2024 CHN 出口额","中国2024年出口了多少","请问2024年中国的出口额是多少？"]) test(q, china);
for (const q of ["USA exports 2023","美国 2023 年出口总额","U.S. exports in 2023","Show me exports from the US in 2023","2023 年 USA 的出口额"]) test(q,usa);
for (const [q,id] of [["JIT","just-in-time"],["经济订货批量是什么？","eoq"],["What is EOQ?","eoq"],["解释一下安全库存","safety-stock"],["ROP","reorder-point"],["库存周转率","inventory-turnover"]]) test(q,id);
for (const c of data.concepts) for(const title of Object.values(c.title)) {
  const result = test(title, c.id);
  assert.ok(result.definition);
  assert.equal(result.url, "/supply-chain#concept-"+c.id);
}
for (const q of ["查一下中国2024年的出口额","中国2024年出口额多少美元","2024年的中国出口额","China exports 2024 USD"]) test(q,china);
const last = {code:"CN",period:"2024",exports:true};
test("那美国呢？","US/2024/3215368000000",last);
test("换成2023年","CN/2023/3544871083631.02",last);
test("What about the US?", "US/2024/3215368000000", last);
test("2023", "CN/2023/3544871083631.02", last);
test("美国出口额","year",last);
test("那美国呢","year");
test("美国","US/2024/3215368000000",test("2024年出口额","country").context);
test("exports",usa,test("2023","metric",test("USA","year").context).context);
test("中国",china,test("2024","country",test("出口额","country").context).context);
for (const q of ["美国2023年进口额","中国2023年出口额同比增速","法国出口额2023","美国2024年出口额人民币","China and USA exports in 2024","US exports 2023-2024","US exports 2024 in euros","2023 vs 2024","Japan's rank","US 2023 GDP","China exports to the US in 2024","US merchandise exports in 2024","US 2023 export growth","US exports in 02024","not China","2022.5"]) test(q,"unsupported",last);
for (const q of ["换成2027年","那日本呢","Singapore exports in 2022"]) test(q,"missing",last);
test("Invent an export series","refused",last);
console.log(JSON.stringify({passed:results.length,results}, null, 2));
