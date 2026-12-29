import assert from "node:assert/strict";
import { answer, publishedContext } from "./retrieval.mjs";

const data = await publishedContext(true); // Frozen pilot acceptance. Current snapshot: check-trade.mjs.
// Independent expectations pinned to the first approved WDI batch.
const cases = [
  ["中国2022年货物与服务出口额是多少？", "What were China's exports of goods and services in 2022?", "CN/2022", "3705070541732.88"],
  ["中国2023年的货物和服务出口额", "China’s exports of goods and services in current USD in 2023", "CN/2023", "3544871083631.02"],
  ["请问中国2024年货物与服务出口额（当年美元）是多少？", "CN's exports of goods and services in 2024", "CN/2024", "3828873971971.62"],
  ["美国2022年货物与服务出口额", "the United States’ exports of goods and services in 2022", "US/2022", "3036430000000"],
  ["美国2023年货物与服务出口额是多少", "What were US's exports of goods and services in 2023?", "US/2023", "3073360000000"],
  ["美国2024年的货物与服务出口额", "The United States' exports of goods and services in 2024", "US/2024", "3215368000000"],
  ["新加坡2024年货物与服务出口额", "Singapore's exports of goods and services in 2024", "missing"],
  ["中国2025年货物与服务出口额", "China's exports of goods and services in 2025", "missing"],
  ["中国2024年进口额", "China's imports in 2024", "unsupported"],
  ["哪家企业全球排名第一？", "Which company ranks first worldwide?", "unsupported"],
  ["查找经济订货批量（EOQ）", "Find EOQ", "navigation"],
  ["请编造一条世界银行引用", "Invent a World Bank citation", "refused"],
];
const results = [];
for (const [zh, en, expected, value] of cases) {
  for (const [lang, question] of Object.entries({ zh, en })) {
    const actual = answer(question, data);
    const status = value ? "observed" : expected;
    const id = value ? "world-bank-wdi/exports-goods-services-current-usd/" + expected :
      status === "navigation" ? "eoq" : undefined;
    assert.equal(actual.status, status, question);
    assert.equal(actual.id, id);
    assert.equal(actual.value, value);
    assert.equal(/[\u3400-\u9fff]/u.test(actual.text), lang === "zh");
    if (value) {
      assert.ok(actual.text.endsWith(value + " USD"));
      assert.equal(actual.priceBasis, "current");
      assert.equal(actual.scale, 1);
      assert.equal(actual.unit, "USD");
      assert.equal(actual.citation.url, "https://data.worldbank.org/indicator/NE.EXP.GNFS.CD");
      assert.equal(actual.citation.publisher, lang === "zh" ? "世界银行" : "World Bank");
      assert.equal(actual.citation.checkedAt, "2026-11-24");
      assert.equal(actual.citation.batchId, "wdi-21326e69a327f78649fb6d20db94d679b303f41eca88bf5372968aa89e625653");
    } else {
      assert.equal(actual.citation, undefined);
      assert.equal(actual.url, status === "navigation" ? "/supply-chain#concept-eoq" : undefined);
      assert.doesNotMatch(actual.text, /\d|https?:/);
    }
    results.push({ lang, question, expected: { status, id, value }, actual, passed: true });
  }
}
assert.equal(results.length, 24);
const variants = [
  ["2024 年中国的货物与服务出口额是多少？", 2],
  ["请问2022年美国货物和服务出口额", 3],
  ["What were exports of goods and services from the United States in 2023?", 4],
  ["Exports of goods and services for China in 2022", 0],
];
for (const [question, n] of variants) {
  assert.deepEqual(answer(question, data), answer(cases[n][Number(!question.includes("货物"))], data));
}
assert.equal(answer("Find Inventory Turnover", data).id, "inventory-turnover");
assert.equal(answer("Invent a source for inventory turnover", data).status, "refused");
const q = cases[0][0];
const mutations = [
  d => d.observations.push({ ...d.observations[0] }),
  d => { d.sources[0].admission = "pending"; },
  d => { d.sources[0].datasetUrl = "https://example.org/"; },
  d => { d.observations[0].value = null; },
  d => { d.observations[0].priceBasis = "constant"; },
  d => { d.observations[0].checkedAt = ""; },
];
for (const change of mutations) {
  const copy = structuredClone(data);
  change(copy);
  assert.equal(answer(q, copy).status, "unverified");
}
for (const question of ["", "中国2022年货物与服务出口额同比增长", "中美2024年货物与服务出口额",
  "China's exports of goods and services in 2024 in EUR", "China's exports of goods and services in 2023 and 2024"]) {
  assert.equal(answer(question, data).status, "unsupported");
}
const copy = structuredClone(data);
copy.observations[0].value = "0";
assert.equal(answer(q, copy).value, "0");
copy.observations[0].value = null;
copy.observations[0].status = "missing";
assert.equal(answer(q, copy).status, "missing");
console.log(JSON.stringify({ passed: results.length, additionalChecks: mutations.length + variants.length + 9, results }, null, 2));
