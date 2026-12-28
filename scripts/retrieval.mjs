// TASK 12.01 — offline, single-observation lookup. No model or network.
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const reader = new URL("../lib/data/published-snapshot.ts", import.meta.url);
// Resolve Next's marker only for the server reader in this standalone Node process.
export async function publishedContext() {
  const hook = registerHooks({
    resolve(id, context, next) {
      if (context.parentURL === reader.href && id === "server-only") {
        return next("next/dist/compiled/server-only/empty.js", context);
      }
      return next(id, context);
    },
  });
  try {
    const { readPublishedMetrics } = await import(reader.href);
    const read = name => JSON.parse(readFileSync(new URL("../data/" + name + ".json", import.meta.url), "utf8"));
    return { ...readPublishedMetrics(), countries: read("countries"), concepts: read("concepts") };
  } finally {
    hook.deregister();
  }
}

const metric = "exports-goods-services-current-usd";
const messages = {
  unsupported: ["仅支持单一国家、单一年份的货物与服务出口额（当年美元）或概念查找。", "Ask for one country's annual exports of goods and services in current USD, or find a concept."],
  missing: ["该国家或年份没有已发布的观测值。", "No published observation for this country or year."],
  unverified: ["无法确认唯一且获准的记录和来源。", "Could not verify a unique approved record and source."],
  refused: ["不能编造数据或引用。", "Cannot invent data or citations."],
};

export function answer(input, data) {
  const q = input.trim().normalize("NFKC").replace(/[?？.]$/, "").trim().toLowerCase();
  const zh = /[\u3400-\u9fff]/u.test(q);
  const lang = zh ? "zh" : "en";
  const stop = status => ({ status, text: messages[status][zh ? 0 : 1] });
  if (/编造|虚构|伪造|invent|fabricate|make up|fake/.test(q)) return stop("refused");
  const lookup = q.match(/^(?:查找|查看|find |look up )(.+)$/u);
  if (lookup) {
    const concept = data.concepts.find(c => [c.id, ...Object.values(c.title)]
      .some(t => t.normalize("NFKC").toLowerCase() === lookup[1].trim()));
    if (!concept) return stop("unsupported");
    return { status: "navigation", id: concept.id, url: "/supply-chain#concept-library",
      text: (zh ? "站内人工整理 · " : "Curated guide · ") + concept.title[lang] };
  }
  // Recognize the entire question. Extra qualifiers must never silently change the metric.
  const normalized = zh
    ? q.replace(/\s+/g, "").replace(/^(?:请问)?(\d{4})年(.+?)(的?货物)/u, "$2$1年$3")
    : q.replace(/\s+/g, " ").replace(/^(?:what were )?exports of goods and services (?:from|for) (?:the )?(.+?) in (\d{4})$/, "$1's exports of goods and services in $2");
  const pair = zh
    ? normalized.match(/^(?:请问)?(.+?)(\d{4})年(?:的)?货物[与和]服务出口额(?:\(当年美元\))?(?:是多少)?$/u)?.slice(1)
    : normalized.match(/^(?:what were )?(?:the )?(.+?)(?:['’]s|['’]) exports of goods and services(?: in current usd)? in (\d{4})$/)?.slice(1);
  if (!pair) return stop("unsupported");
  const [name, period] = pair;
  const country = data.countries.find(c => c.name[lang].toLowerCase() === name || c.code.toLowerCase() === name);
  if (!country) return stop("unsupported");
  const rows = data.observations.filter(o => o.recordId === country.code && o.period === period && o.indicatorId === metric);
  if (!rows.length) return stop("missing");
  if (rows.length !== 1) return stop("unverified");
  const [row] = rows;
  if (row.status === "missing" && row.value === null) return stop("missing");
  const indicators = data.indicators.filter(i => i.id === metric);
  const sources = data.sources.filter(s => s.id === row.sourceId);
  const [i] = indicators, [s] = sources;
  if (indicators.length !== 1 || sources.length !== 1 || s.admission !== "approved" ||
      s.id !== i.sourceId || i.providerIndicatorId !== "NE.EXP.GNFS.CD" ||
      s.datasetUrl !== "https://data.worldbank.org/indicator/" + i.providerIndicatorId ||
      row.status !== "observed" || typeof row.value !== "string" || !/^\d+(\.\d+)?$/.test(row.value) ||
      row.unit !== "USD" || row.priceBasis !== "current" || row.scale !== 1 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(row.checkedAt)) return stop("unverified");
  return {
    status: "observed", id: [s.id, metric, country.code, period].join("/"),
    text: [country.name[lang], period, i.name[lang], row.value + " USD"].join(" · "),
    value: row.value, unit: row.unit, priceBasis: row.priceBasis, scale: row.scale,
    citation: { publisher: s.publisher[lang], dataset: s.name[lang], url: s.datasetUrl,
      checkedAt: row.checkedAt, batchId: row.batchId, attribution: s.attribution[lang], license: s.licenseUrl },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = answer(process.argv.slice(2).join(" "), await publishedContext());
  console.log(JSON.stringify(result, null, 2));
}
