import type { MetricSnapshot } from "./data/published-snapshot";
import type { Concept, Country } from "./data/types";

export type LookupData = {
  countries: Pick<Country, "name" | "code">[];
  concepts: Pick<Concept, "id" | "title">[];
  observations: Pick<MetricSnapshot["observations"][number], "recordId" | "period" | "indicatorId" | "sourceId" | "value" | "status" | "unit" | "priceBasis" | "scale" | "checkedAt" | "batchId">[];
  indicators: Pick<MetricSnapshot["indicators"][number], "id" | "name" | "sourceId" | "providerIndicatorId">[];
  sources: Pick<MetricSnapshot["sources"][number], "id" | "publisher" | "name" | "admission" | "datasetUrl" | "licenseUrl" | "attribution">[];
};

const metric = "exports-goods-services-current-usd";
const messages = {
  unsupported: ["仅支持单一国家、单一年份的货物与服务出口额（当年美元）或概念查找。", "Ask for one country's annual exports of goods and services in current USD, or find a concept."],
  missing: ["该国家或年份没有已发布的观测值。", "No published observation for this country or year."],
  unverified: ["无法确认唯一且获准的记录和来源。", "Could not verify a unique approved record and source."],
  refused: ["不能编造数据或引用。", "Cannot invent data or citations."],
};

export function answer(input: string, data: LookupData) {
  const q = input.trim().normalize("NFKC").replace(/[?？.]$/, "").trim().toLowerCase();
  const zh = /[\u3400-\u9fff]/u.test(q);
  const lang = zh ? "zh" : "en";
  const stop = (status: keyof typeof messages) => ({ status, text: messages[status][zh ? 0 : 1] });
  if (/编造|虚构|伪造|\b(?:invent|fabricate|make up|fake)\b/.test(q)) return stop("refused");
  const lookup = q.match(/^(?:查找|查看|find |look up )(.+)$/u);
  if (lookup) {
    const concept = data.concepts.find(c => [c.id, ...Object.values(c.title)]
      .some(t => t.normalize("NFKC").toLowerCase() === lookup[1].trim()));
    if (!concept) return stop("unsupported");
    return { status: "navigation" as const, id: concept.id, url: "/supply-chain#concept-library",
      text: (zh ? "站内人工整理 · " : "Curated guide · ") + concept.title[lang] };
  }
  // Recognize the entire question. Extra qualifiers must never silently change the metric.
  const normalized = zh
    ? q.replace(/\s+/g, "").replace(/^(?:请问)?(\d{4})年(.+?)(的?货物)/u, "$2$1年$3")
    : q.replace(/\s+/g, " ").replace(/^how much did (?:the )?(.+?) export in goods and services in (\d{4})$/, "$1's exports of goods and services in $2").replace(/^(?:what were )?exports of goods and services (?:from|for) (?:the )?(.+?) in (\d{4})$/, "$1's exports of goods and services in $2");
  const pair = zh
    ? normalized.match(/^(?:请问)?(.+?)(\d{4})年(?:的)?货物[与和]服务出口额(?:\(当年美元\))?(?:是多少|为多少|多少)?$/u)?.slice(1)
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
      row.status !== "observed" || typeof row.value !== "string" || !/^(?:0|[1-9]\d*)(\.\d+)?$/.test(row.value) ||
      row.unit !== "USD" || row.priceBasis !== "current" || row.scale !== 1 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(row.checkedAt)) return stop("unverified");
  return {
    status: "observed" as const, country, period, label: i.name[lang], id: [s.id, metric, country.code, period].join("/"),
    text: [country.name[lang], period, i.name[lang], row.value + " USD"].join(" · "),
    value: row.value, unit: row.unit, priceBasis: row.priceBasis, scale: row.scale,
    citation: { publisher: s.publisher[lang], dataset: s.name[lang], url: s.datasetUrl,
      checkedAt: row.checkedAt, batchId: row.batchId, attribution: s.attribution[lang], license: s.licenseUrl },
  };
}
