import type { MetricSnapshot } from "./data/published-snapshot";
import type { Concept, Country } from "./data/types";

export type LookupData = {
  countries: Pick<Country, "name" | "code">[];
  concepts: Pick<Concept, "id" | "title" | "definition">[];
  observations: Pick<MetricSnapshot["observations"][number], "recordId" | "period" | "indicatorId" | "sourceId" | "value" | "status" | "unit" | "priceBasis" | "scale" | "checkedAt" | "batchId">[];
  indicators: Pick<MetricSnapshot["indicators"][number], "id" | "name" | "sourceId" | "providerIndicatorId">[];
  sources: Pick<MetricSnapshot["sources"][number], "id" | "publisher" | "name" | "admission" | "datasetUrl" | "licenseUrl" | "attribution">[];
};


const messages = {
  unsupported: ["请查询单个经济体一年的进出口额、贸易差额、进出口同比，或查找概念。", "Ask for one economy’s annual exports, imports, balance or YoY change, or find a concept."],
  missing: ["该国家或年份没有已发布的观测值。", "No published observation for this country or year."],
  unverified: ["无法确认唯一且获准的记录和来源。", "Could not verify a unique approved record and source."],
  refused: ["不能编造数据或引用。", "Cannot invent data or citations."],
};

export type QueryContext = { code?: string; period?: string; exports?: boolean; imports?: boolean; pending?: boolean };
const aliases: Record<string, string[]> = {
  CN: ["prc","chn","中国大陆","中华人民共和国"], US: ["usa","u.s.","u.s.a.","united states of america","美利坚合众国"],
  DE: ["deu"], JP: ["jpn"], SG: ["sgp"], IN: ["ind"], KR: ["kor","korea"], VN: ["vnm","viet nam"],
};
const glossary: Record<string, string[]> = {
  eoq: ["经济订货批量","经济订购量","economic order quantity"],
  "just-in-time": ["jit","准时制","just in time"],
  "reorder-point": ["rop","补货点"],
  "make-to-order-vs-make-to-stock": ["mto","mts","按单生产","备货生产"],
  "inventory-turnover": ["库存周转","存货周转率"],
  "bullwhip-effect": ["长鞭效应"],
};
const clean = (text: string) => text.normalize("NFKC").toLowerCase().replace(/[?。！!.]+$/u,"").trim();
const conceptKey = (s: string) => clean(s).replace(/[\s-]+/g,"");

// Consume a bounded grammar. Any leftover qualifier, second country or second year fails closed.
function parseTrade(q: string, data: LookupData, previous: QueryContext) {
  const incoming = /进口|\bimports?\b/.test(q);
  if (incoming && /出口|\bexports?\b/.test(q)) return;
  if (incoming) q = q.replace("进口","出口").replace(/\bimport(s?)\b/,"export$1");
  const follow = /^(?:那|换成|改成|换到|再看|what about |how about |and |switch to |change to )|呢$/.test(q);
  let text = q.replace(/^(?:请问|帮我查一下|帮我查|查一下|查询|看看|请查|show me |tell me |what were |what are |what was |how much did |how much were )/,"")
    .replace(/^(?:那|换成|改成|换到|再看|what about |how about |and |switch to |change to )/,"")
    .replace(/(?:是多少|为多少|了多少|多少|呢)$/,"").replace(/[’']/g,"'").trim();
  if (/出口|\bexports?\b/.test(text)) {
    text = text.replace(/(?:\s+in current usd|\s+usd|(?:是|为)?多少美元|\(美元\))$/,"").replace(/^(\d{4})年的/,"$1年");
  }
  const dates = text.match(/\d{4}/g) ?? [];
  if (dates.length > 1) return;
  if (dates.length) text = text.replace(/(?<!\d)(?:in |for )?\d{4}(?!\d)\s*年?/," ");
  const measure = /(?:货物[与和及]服务)?出口(?:总额|额|了多少|多少)?(?:\(当年美元\))?|\bexports?(?: in| of)? goods and services(?: in current usd)?\b|\bexports?\b/;
  const explicit = measure.test(text);
  text = text.replace(measure," ").replace(/\s+/g," ").trim()
    .replace(/^(?:from |for |of |the )/,"").replace(/^the /,"").replace(/(?:'s|'|的)$/,"").trim();
  const country = data.countries.find(c => [c.name.en,c.name.zh,c.code,...(aliases[c.code] ?? [])]
    .some(n => clean(n) === clean(text) && text.length));
  if ((text && !country) || (!explicit && !country && !dates.length)) return;
  const inherit = previous.pending || (follow && !country && !dates.length) || (!explicit && (follow || !country || !dates.length));
  return {
    code: country?.code ?? (inherit ? previous.code : undefined),
    period: dates[0] ?? (inherit ? previous.period : undefined),
    exports: explicit ? !incoming : !!(inherit && previous.exports),
    imports: explicit ? incoming : !!(inherit && previous.imports),
  };
}

export function answer(input: string, data: LookupData, previous: QueryContext = {}, locale?: "zh" | "en") {
  // Preserve the uppercase country code before lowercasing English prepositions.
  const q = clean(input.trim().replace(/^IN(?=\s+\d{4}\b)/, "India")).replace(/\s+/g," ");
  const zh = locale ? locale === "zh" : /[\u3400-\u9fff]/u.test(q);
  const lang = zh ? "zh" : "en";
  const stop = (status: keyof typeof messages) => ({ status, text: messages[status][zh ? 0 : 1] });
  if (!q || q.length > 220) return stop("unsupported");
  if (/编造|虚构|伪造|\b(?:invent|fabricate|make up|fake)\b/.test(q)) return stop("refused");
  const key = conceptKey(q.replace(/^(?:查找|查看|解释一下|解释|什么是|find |look up |define |what is |explain )/,"").replace(/(?:是什么|是什么意思)$/,""));
  const concept = data.concepts.find(c => [c.id,...Object.values(c.title),...(glossary[c.id] ?? [])]
    .some(t => conceptKey(t) === key || conceptKey(t) === conceptKey(q)));
  if (concept) return {
    status: "navigation" as const, id: concept.id, url: "/supply-chain#concept-" + concept.id,
    text: (zh ? "站内人工整理 · " : "Curated guide · ") + concept.title[lang], definition: concept.definition[lang],
  };
  const parsed = parseTrade(q, data, previous);
  if (!parsed) return stop("unsupported");
  const {period,code} = parsed;
  const country = data.countries.find(c => c.code === code);
  if (code && !data.observations.some(o => o.recordId === code)) return stop("missing");
  if (period && !data.observations.some(o => o.period === period)) {
    const years = data.observations.map(o => o.period).sort();
    if (!years.length || (period >= years[0] && period <= years.at(-1)!)) return stop("missing");
    return {...stop("missing"), text: zh ? "年份超出已发布范围，请从列表中选择。" : "Outside the published range. Choose a year from the list."};
  }
  if (!country || !period || (!parsed.exports && !parsed.imports)) {
    const need = !country ? "country" : !period ? "year" : "metric";
    const prompts = {
      country: ["想查哪个国家？","Which country?"],
      year: ["想查哪一年？","Which year?"],
      metric: ["要查进口额还是出口额？","Choose imports or exports."],
    };
    return {status:"clarify" as const, need, context:{...parsed,pending:true}, text:prompts[need][zh ? 0 : 1]};
  }
  const metric = parsed.imports ? "imports-goods-services-current-usd" : "exports-goods-services-current-usd";
  if (!data.indicators.some(i => i.id === metric)) return stop("unsupported");
  const rows = data.observations.filter(o => o.recordId === country.code && o.period === period && o.indicatorId === metric);
  if (!rows.length) return stop("missing");
  if (rows.length !== 1) return stop("unverified");
  const [row] = rows;
  if (row.status === "missing" && row.value === null) return stop("missing");
  const indicators = data.indicators.filter(i => i.id === metric);
  const sources = data.sources.filter(s => s.id === row.sourceId);
  const [i] = indicators, [s] = sources;
  if (indicators.length !== 1 || sources.length !== 1 || s.admission !== "approved" ||
      s.id !== i.sourceId || i.providerIndicatorId !== (parsed.imports ? "NE.IMP.GNFS.CD" : "NE.EXP.GNFS.CD") ||
      s.datasetUrl !== "https://data.worldbank.org/indicator/" + i.providerIndicatorId ||
      row.status !== "observed" || typeof row.value !== "string" || !/^(?:0|[1-9]\d*)(\.\d+)?$/.test(row.value) ||
      row.unit !== "USD" || row.priceBasis !== "current" || row.scale !== 1 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(row.checkedAt)) return stop("unverified");
  return {
    status: "observed" as const, country, period, imports: parsed.imports, series: i.providerIndicatorId, label: i.name[lang], id: [s.id, metric, country.code, period].join("/"),
    text: [country.name[lang], period, i.name[lang], row.value + " USD"].join(" · "),
    value: row.value, unit: row.unit, priceBasis: row.priceBasis, scale: row.scale,
    citation: { publisher: s.publisher[lang], dataset: s.name[lang], url: s.datasetUrl,
      checkedAt: row.checkedAt, batchId: row.batchId, attribution: s.attribution[lang], license: s.licenseUrl },
  };
}

type DerivedKind = import("./data/trade-derived").DerivedKind;
type Calculator = ReturnType<typeof import("./data/trade-derived").createTradeCalculator>;
export type PairQuery = { a:string; b:string; year?:string; kind?:DerivedKind };
type Follow = QueryContext & { analysis?: DerivedKind | "growth"; pair?: PairQuery };

function pairQuestion(q:string, data:LookupData, prior:PairQuery|undefined, zh:boolean) {
  const stop = (cn:string,en:string) => ({status:"unsupported" as const,text:zh?cn:en});
  const reject = () => stop("请指定两个经济体、一个年份和一项指标。","Choose two economies, one year and one metric.");
  if (/双边|中美贸易额|之间的贸易额|对.+的(?:出口|进口)额|\bbilateral\b|trade (?:volume )?between\b/.test(q))
    return stop("只能比较两国各自对全球的指标，暂无双边贸易数据。","Only worldwide totals can be compared. Bilateral flows are unavailable.");
  const names = new Map<string,string>();
  for (const c of data.countries) {
    for (const name of [c.name.zh,c.name.en,c.code,...(aliases[c.code]??[])]) {
      if (name!=="IN") names.set(name.toLowerCase(),c.code);
    }
  }
  const choices=[...names.keys()].sort((a,b)=>b.length-a.length).map(name=>{
    const literal=name.replace(/[^\p{L}\d ]/gu,"\\$&");
    return /^[a-z]/.test(name) ? "(?<![a-z])"+literal+"(?![a-z])" : literal;
  });
  const codes:string[]=[];
  let rest=q.replace(new RegExp(choices.join("|"),"g"),name=>{
    codes.push(names.get(name)!);
    return "@";
  }).replace(/\bthe @/g,"@").replace(/\s+/g," ").trim();
  if (codes.length>2 || q.includes("@")) return reject();
  if (codes.length===2 && /@\s*(?:对|向|从|exports? to|imports? from)/.test(rest))
    return stop("暂不支持双边贸易查询。","Bilateral trade queries are unavailable.");
  let a=prior?.a, b=prior?.b, year=prior?.year, kind=prior?.kind;
  if (prior && /^(?:把@换成@|将@换成@|replace @ with @|change @ to @)$/.test(rest)) {
    if (codes[0]===a) a=codes[1];
    else if (codes[0]===b) b=codes[1];
    else return reject();
  } else if (prior && /^(?:交换(?:顺序|两国)?|对调|swap(?: countries| economies| order)?|reverse(?: order)?)$/.test(rest)) {
    [a,b]=[b,a];
  } else {
    const pair=codes.length===2;
    if (!pair && (!prior || codes.length)) return;
    if (pair) {
      [a,b]=codes;
      year=undefined;
      kind=undefined;
      const joined=/@\s*(?:和|与|、|相比|对比|vs\.?|versus|and|with)\s*@/;
      if (!joined.test(rest)) return reject();
      rest=rest.replace(joined," ");
    }
    const dates=rest.match(/(?<!\d)\d{4}(?!\d)/g)??[];
    if (dates.length>1) return reject();
    if (dates.length) {
      year=dates[0];
      rest=rest.replace(/(?:\b(?:in|for) )?\d{4}年?/," ");
    }
    const metrics: [DerivedKind,RegExp][]=[
      ["balance",/贸易差额|\btrade balances?\b/],
      ["exportYoY",/出口(?:额)?同比(?:增长率|增速|增长)?|\b(?:year[- ]over[- ]year )?exports? (?:yoy|growth(?: rates?)?)\b/],
      ["importYoY",/进口(?:额)?同比(?:增长率|增速|增长)?|\b(?:year[- ]over[- ]year )?imports? (?:yoy|growth(?: rates?)?)\b/],
    ];
    const found=metrics.find(([,re])=>re.test(rest));
    if (found) {
      kind=found[0];
      rest=rest.replace(found[1]," ");
    }
    if (!pair && !dates.length && !found) return;
    if (kind==="balance" && /百分点|percentage points/.test(q)) return reject();
    rest=rest.replace(/\s+/g," ").trim()
      .replace(/^(?:请问|请|帮我)?(?:比较一下|比较|对比|换成|改查|改成|那)?\s*的?\s*/,"")
      .replace(/(?:相差多少(?:个百分点|美元)?|差多少(?:个百分点|美元)?|有何差异|有何区别|差异|呢)$/,"").trim()
      .replace(/^(?:compare|what about|how about|switch to|change to)\b/,"").trim()
      .replace(/^(?:between|for|of)$/,"");
    if (rest || (kind!=="balance" && /美元/.test(q))) return reject();
  }
  if (!a || !b) return reject();
  if (a===b) return stop("请选择两个不同的经济体。","Choose two different economies.");
  if (year && !data.observations.some(r=>r.period===year))
    return stop("年份超出已发布范围。","Year outside the published range.");
  const context={pair:{a,b,year,kind}};
  if (!year || !kind) return {status:"pairPrompt" as const,context,
    text:!year ? (zh?"要比较哪一年？":"Which year should we compare?") :
      (zh?"比较贸易差额、出口同比还是进口同比？":"Compare trade balances, export YoY or import YoY?")};
  return {status:"pair" as const,context,a,b,year,kind};
}

// Keep the original single-observation grammar for countries, dates and unsupported qualifiers.
export function lookupAnswer(input:string, data:LookupData, previous:Follow, locale:"zh"|"en", calculate:Calculator) {
  const raw = () => answer(input,data,previous,locale);
  const q = clean(input.trim().replace(/^IN(?=\s+(?:\d{4}\b|vs\b|and\b))/,"India")
    .replace(/\b(vs\.?|and|with) IN\b/gi,(match,join)=>match.endsWith("IN") ? join+" India" : match)).replace(/\s+/g," ");
  if (!q || q.length>220 || /编造|虚构|伪造|\b(?:invent|fabricate|make up|fake)\b/.test(q)) return raw();
  const pairText=q
    .replace(/^(?:what (?:is|was) the (?:gap|difference) (?:in|between) )/,"compare ")
    .replace(/(imports?|exports?) (?:yoy|year[- ]over[- ]year) growth(?: rate)?\b/g,"$1 growth")
    .replace(/(\d{4})\s+年/g,"$1年").replace(/(?<=[\u3400-\u9fff])\s+(?=[\u3400-\u9fff])/g,"");
  const comparison = pairQuestion(pairText,data,previous.pair,locale==="zh");
  if (comparison) return comparison;
  const balance = /(?:货物与服务)?贸易(?:差额|顺差|逆差)|顺差|逆差|\btrade (?:balance|surplus|deficit)\b/;
  const growth = /同比(?:增长率|增速|变化率|增长)?|增长率|\b(?:yoy|year[- ]over[- ]year)(?: growth(?: rate)?)?\b|\bgrowth(?: rate)?\b/;
  const isBalance = balance.test(q), isGrowth = growth.test(q);
  const direction = /进口|出口|\b(?:imports?|exports?)\b/.test(q);
  const reject = () => ({status:"unsupported" as const,text:locale==="zh" ?
    "请指定一个经济体和年份，查询贸易差额、出口同比或进口同比。" :
    "Choose one economy and year for a trade balance, export YoY or import YoY."});
  if (isBalance && (isGrowth || direction)) return reject();
  const follow = /^(?:那|换成|改成|改查|换到|再看|what about |how about |and |switch to |change to )|呢$/.test(q);
  const inherited = previous.analysis;
  // A percentage cannot answer a request for an absolute dollar amount.
  if ((isGrowth || (!isBalance && inherited==="growth")) && /美元|\busd\b/.test(q)) return reject();
  if (!isBalance && !isGrowth && (!inherited || (direction && inherited !== "growth"))) return raw();
  let text = q.replace(/^改查/,"换成").replace(/^what is /,"what was ")
    .replace(/^what was the /,"what was ").replace(/(\d{4}年)的/g,"$1");
  if (isBalance) text = text.replace(balance,"出口额");
  if (isGrowth) text = text
    .replace(/\b(?:yoy|year[- ]over[- ]year) (imports?|exports?) growth(?: rate)?\b/, "$1 growth")
    .replace(growth,direction ? "" : "出口额").replace(/\s+/g," ").trim();
  const metricOnly = !/\d/.test(q) && /^(?:进口|出口|贸易差额|贸易逆差|贸易顺差|同比|imports?|exports?|trade balance|yoy)/.test(q);
  const ctx = {...previous,pending:!!previous.pending || follow || (metricOnly && !!previous.code)};
  if (isGrowth) text=text.replace(/\s+(?:of|for)\s+(?=imports?|exports?)/," ").replace(/^(imports?|exports?) (?:of|for) /,"$1 ");
  const parsed = parseTrade(text,data,ctx);
  if (!parsed) return isBalance || isGrowth ? reject() : raw();
  const kind: DerivedKind|"growth" = isBalance ? "balance" :
    (isGrowth || inherited==="growth") ? (direction ? (parsed.imports ? "importYoY" : "exportYoY") : "growth") :
    inherited!;
  const {code,period}=parsed;
  if (period && !data.observations.some(o=>o.period===period))
    return {status:"missing" as const,text:locale==="zh"?"年份超出发布范围。":"Outside the published range."};
  const context: Follow = {code,period,analysis:kind,pending:true};
  if (!code || !period || kind==="growth") {
    const need = !code ? "country" : !period ? "year" : "metric";
    return {status:"clarify" as const,need,context,text:locale==="zh"?"请补充查询条件。":"Complete the query."};
  }
  return {status:"derived" as const,context:{code,period,analysis:kind},result:calculate(code,period,kind)};
}
