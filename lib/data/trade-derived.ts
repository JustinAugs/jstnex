import type { MetricSnapshot } from "./published-snapshot";
import type { Observation } from "./acquisition";

export const derivedLabels = {
  balance: { zh: "货物与服务贸易差额", en: "Trade balance in goods and services" },
  exportYoY: { zh: "出口额同比", en: "Exports YoY" },
  importYoY: { zh: "进口额同比", en: "Imports YoY" },
  surplus: { zh: "顺差", en: "Surplus" },
  deficit: { zh: "逆差", en: "Deficit" },
  balanced: { zh: "平衡", en: "Balanced" },
  noPreviousYear: { zh: "无上年数据", en: "Previous year unavailable" },
  zeroBase: { zh: "上年值为零", en: "Previous value is zero" },
  missing: { zh: "缺少观测值", en: "Missing observation" },
  duplicate: { zh: "观测值重复", en: "Duplicate observation" },
  unverified: { zh: "来源或批次未通过核验", en: "Unverified source or batch" },
  incompatible: { zh: "统计口径不一致", en: "Incompatible measurement basis" },
  invalid: { zh: "数据格式异常", en: "Invalid observation" },
  calculated: { zh: "本站计算", en: "Calculated by JSTNEX" },
} as const;

export type DerivedKind = "balance" | "exportYoY" | "importYoY";
type Flow = "exports" | "imports";
const zero = BigInt(0);
const hundred = BigInt(100);
const indicatorId = (flow: Flow) => flow + "-goods-services-current-usd";
const sourceId = (flow: Flow) => flow === "exports" ? "world-bank-wdi" : "world-bank-wdi-imports";
const provider = (flow: Flow) => flow === "exports" ? "NE.EXP.GNFS.CD" : "NE.IMP.GNFS.CD";

function scaled(value: string, places: number) {
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole + fraction.padEnd(places, "0"));
}

// Round the absolute ratio once, half away from zero. Never emit negative zero.
function display(n: bigint, d: bigint) {
  const magnitude = n < zero ? -n : n;
  const units = (magnitude * hundred + d / BigInt(2)) / d;
  const sign = n < zero && units !== zero ? "-" : "";
  return sign + String(units / hundred) + "." + String(units % hundred).padStart(2, "0");
}

function sameBasis(item: Pick<Observation,"unit"|"currency"|"priceBasis"|"scale">) {
  return item.currency === "USD" && item.unit === "USD" && item.priceBasis === "current" && item.scale === 1;
}

/** Use a verified readTradeMetrics snapshot. Build once before filtering the chart window. */
export function createTradeCalculator(data: MetricSnapshot) {
  const index = new Map<string, Observation[]>();
  for (const row of data.observations) {
    const key = [row.recordId, row.period, row.indicatorId].join("/");
    const group = index.get(key);
    if (group) group.push(row);
    else index.set(key, [row]);
  }

  function input(country: string, year: string, flow: Flow) {
    const rows = index.get([country, year, indicatorId(flow)].join("/"));
    if (!rows) return "missing";
    if (rows.length !== 1) return "duplicate";
    const row = rows[0];
    const indicators = data.indicators.filter(i => i.id === row.indicatorId);
    const sources = data.sources.filter(s => s.id === row.sourceId);
    const [i] = indicators;
    const [s] = sources;
    if (indicators.length !== 1 || sources.length !== 1 || s.admission !== "approved" ||
        s.datasetCode !== "2" || s.id !== sourceId(flow) || i.sourceId !== s.id ||
        i.providerIndicatorId !== provider(flow) || s.datasetUrl !== "https://data.worldbank.org/indicator/" + provider(flow) ||
        s.licenseId !== "CC-BY-4.0" || s.licenseUrl !== "https://creativecommons.org/licenses/by/4.0/" ||
        !/^wdi-[a-f0-9]{64}$/.test(row.batchId) ||
        !row.upstreamDatasetUpdatedAt || i.countryMapping[country] !== row.countryIso3 ||
        !i.allowedYears.includes(year)) return "unverified";
    if (!sameBasis(row) || !sameBasis(i) || i.frequency !== "annual") return "incompatible";
    if (row.status === "missing" && row.value === null) return "missing";
    if (row.status !== "observed" || row.providerObservationStatus !== "" || typeof row.value !== "string" ||
        !/^(0|[1-9]\d*)(\.\d+)?$/.test(row.value)) return "invalid";
    return { ...row, value: row.value, providerIndicatorId: i.providerIndicatorId,
      url: s.datasetUrl, license: s.licenseUrl };
  }

  return function calculate(country: string, year: string, kind: DerivedKind) {
    const key = { country, year, kind };
    if (!/^[A-Z]{2}$/.test(country) || !/^[1-9]\d{3}$/.test(year) ||
        !["balance","exportYoY","importYoY"].includes(kind)) return { ...key, status: "invalid" } as const;
    const balance = kind === "balance";
    const flow = kind === "importYoY" ? "imports" : "exports";
    const a = input(country, year, flow);
    if (typeof a === "string") return { ...key, status: a } as const;
    const b = balance ? input(country, year, "imports") : input(country, String(Number(year)-1), flow);
    if (typeof b === "string") {
      return { ...key, status: !balance && b === "missing" ? "noPreviousYear" : b } as const;
    }
    if (a.countryIso3 !== b.countryIso3 || a.upstreamDatasetUpdatedAt !== b.upstreamDatasetUpdatedAt ||
        (!balance && a.batchId !== b.batchId)) return { ...key, status: "unverified" } as const;
    const places = Math.max(...[a,b].map(r => r.value.split(".")[1]?.length ?? 0));
    const base = scaled(b.value, places);
    if (!balance && base === zero) return { ...key, status: "zeroBase" } as const;
    const delta = scaled(a.value, places) - base;
    const n = balance ? delta : delta * hundred;
    const d = balance ? BigInt("1" + "0".repeat(places)) : base;
    return {
      ...key, status: "calculated", unit: balance ? "USD" : "%",
      direction: !balance ? null : delta > zero ? "surplus" : delta < zero ? "deficit" : "balanced",
      exact: { numerator: String(n), denominator: String(d) },
      display: display(n,d), inputs: [a,b],
    } as const;
  };
}

export const comparisonLabels = {
  sameEconomy: { zh: "请选择两个不同的经济体", en: "Choose two different economies" },
  unavailable: { zh: "缺少可比较的数值", en: "Comparable values unavailable" },
  incompatible: { zh: "两组数据的来源批次或更新时间不一致", en: "Source batches or update dates differ" },
  pp: { zh: "个百分点", en: "percentage points" },
} as const;

/** Compare two economies' worldwide totals or rates, never bilateral trade. */
export function compareTrade(
  calculate: ReturnType<typeof createTradeCalculator>,
  leftCode: string, rightCode: string, year: string, kind: DerivedKind,
) {
  const key = { leftCode, rightCode, year, kind };
  if (leftCode === rightCode) return { ...key, status: "sameEconomy" } as const;
  const left = calculate(leftCode, year, kind);
  const right = calculate(rightCode, year, kind);
  if (left.status !== "calculated" || right.status !== "calculated")
    return { ...key, status: "unavailable", left, right } as const;

  // Match the respective export/import batches, which are distinct from each other.
  if (left.inputs.some((row, i) => row.batchId !== right.inputs[i].batchId ||
      row.upstreamDatasetUpdatedAt !== right.inputs[i].upstreamDatasetUpdatedAt))
    return { ...key, status: "incompatible", left, right } as const;

  const a = left.exact, b = right.exact;
  const ad = BigInt(a.denominator), bd = BigInt(b.denominator);
  const n = BigInt(a.numerator) * bd - BigInt(b.numerator) * ad;
  const d = ad * bd;
  return {
    ...key, status: "calculated", left, right, unit: kind === "balance" ? "USD" : "pp",
    direction: n > zero ? "higher" : n < zero ? "lower" : "equal",
    exact: { numerator: String(n), denominator: String(d) },
    display: display(n, d),
  } as const;
}
