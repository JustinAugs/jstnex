// Exercise the analytics projection and exact formatting without changing the data files.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analyticsCoverage, buildAnalytics } from "../lib/data/analytics.ts";
import { formatMetricExact } from "../lib/format-metric.ts";

function read(path) {
  return JSON.parse(readFileSync(new URL(`../data/${path}`, import.meta.url), "utf8"));
}

const published = read("acquisition/published.json");
const snapshot = {
  observations: read(`${published.snapshotPath.replace(/^data\//, "")}/observations.json`),
  indicators: read("indicators.json"),
  sources: read("sources.json"),
};
const directory = read("countries.json");
const live = buildAnalytics(snapshot, directory);

assert.deepEqual(live.years, ["2022", "2023", "2024"]);
assert.deepEqual(live.economies.map(({ code }) => code), ["CN", "US"]);
assert.equal(live.economies[0].values[2], "3828873971971.62");
assert.equal(live.metric.batchId, published.batches[0].id);
assert.equal(live.metric.source.licenseId, "CC-BY-4.0");
assert.equal(live.coverage.filter(({ status }) => status === "directoryOnly").length, 6);
assert.equal(analyticsCoverage("XX", directory, new Set(["XX"])), "outsideDirectory");

const adjustedRows = snapshot.observations
  .filter(({ recordId, period }) => recordId !== "US" || period !== "2023")
  .map((row) => row.recordId === "CN" && row.period === "2023"
    ? { ...row, status: "missing", value: null }
    : row.recordId === "CN" && row.period === "2022"
      ? { ...row, value: "0" }
      : row);
const adjusted = buildAnalytics({ ...snapshot, observations: adjustedRows }, directory);
assert.deepEqual(adjusted.economies[0].values, ["0", null, "3828873971971.62"]);
assert.equal(adjusted.economies[1].values[1], null);
assert.equal(adjusted.coverage.find(({ code }) => code === "CN").status, "covered");
const empty = buildAnalytics({ observations: [], indicators: [], sources: [] }, directory);
assert.equal(empty.metric, null);
assert.equal(empty.economies.length, 0);
assert.ok(empty.coverage.every(({ status }) => status === "directoryOnly"));

assert.equal(formatMetricExact("9007199254740993.123456789", "en-US"), "9,007,199,254,740,993.123456789");
assert.equal(formatMetricExact("3828873971971.62", "zh-CN"), "3,828,873,971,971.62");
assert.equal(formatMetricExact("0", "zh-CN"), "0");
console.log("Analytics contracts passed: approved snapshot, complete series, missing vs zero, directory coverage, exact decimals.");
