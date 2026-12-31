"use client";

import { Fragment, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import SegmentedControl from "@/components/ui/SegmentedControl";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { formatMetricExact } from "@/lib/format-metric";
import { pick } from "@/lib/i18n";
import type { AnalyticsSnapshot } from "@/lib/data/analytics";
import PairInsights from "./PairInsights";
import {pairKinds} from "./PairSummary";
import TradeInsights from "./TradeInsights";
import ExportChart from "./ExportChart";
import CoverageMap from "./CoverageMap";

type TradeProps = { snapshot: AnalyticsSnapshot; imports: AnalyticsSnapshot };
const subscribe = (notify: () => void) => {
  window.addEventListener("popstate", notify);
  return () => window.removeEventListener("popstate", notify);
};

export default function AnalyticsView(props: TradeProps) {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  return <TradeComparison key={search} {...props} params={new URLSearchParams(search)} />;
}

function TradeComparison({ snapshot, imports, params }: TradeProps & {params: URLSearchParams}) {
  const initial = snapshot.economies.find(e => e.code === params.get("country"))?.code ?? "CN";
  const [left, setLeft] = useState(initial);
  const partner=snapshot.economies.find(e=>e.code===params.get("compare") && e.code!==initial);
  const [right, setRight] = useState(partner?.code ?? (initial === "US" ? "CN" : "US"));
  const invalidPair=params.has("compare") && (!partner || params.get("country")!==initial ||
    ["country","compare","year","metric","span","flow"].some(key=>params.getAll(key).length>1) ||
    (params.has("flow") && !["exports","imports"].includes(params.get("flow")!)) ||
    (params.has("span") && !["5","10","20","all"].includes(params.get("span")!)) ||
    (params.has("year") && !snapshot.years.includes(params.get("year")!)) ||
    (params.has("metric") && !pairKinds.some(k=>k===params.get("metric"))));
  const [pair,setPair]=useState(!!partner && !invalidPair);
  const [kind,setKind]=useState(pairKinds.find(k=>k===params.get("metric"))??"balance");
  const [mode, setMode] = useState(params.get("flow") === "imports" ? "imports" : "exports");
  const active = mode === "imports" ? imports : snapshot;
  const { years, coverage, metric } = active;
  const { dict, language } = useLanguage();
  const t = dict.analytics;
  const dual = mode === "both";
  const series = (source: AnalyticsSnapshot, code: string) => source.economies.find(e => e.code === code)!;
  const economies = !metric ? [] : dual
    ? [snapshot, imports].map((source, index) => ({
        ...series(source, left), code: left + "-" + index,
        name: {en: index ? "Imports" : "Exports", zh: index ? "进口额" : "出口额"},
      }))
    : [series(active, left), series(active, right)];
  const label = dual ? pick(series(active,left).name, language) + " · " + t.both : metric && pick(metric.name, language);
  const choose = (value: string, change: (v: string) => void, title: string) =>
    <label>{title}<select value={value} onChange={e => change(e.target.value)}>
      {active.economies.map(e => <option key={e.code} value={e.code}>{pick(e.name,language)}</option>)}
    </select></label>;
  const meta = dict.countryMetrics;
  const locale = language === "zh" ? "zh-CN" : "en-US";
  const [year, setYear] = useState(years.find(y => y === params.get("year")) ?? years.at(-1) ?? "");
  const requested=params.get("span");
  const [span,setSpan] = useState(requested && ["5","10","20","all"].includes(requested) &&
    (requested==="all" || years.slice(-Number(requested)).includes(year)) ? requested :
    years.slice(-10).includes(year) ? "10" : "all");
  const visible = useMemo(()=>span === "all" ? years : years.slice(-Number(span)), [span,years]);
  const offset = years.length - visible.length;
  const selected = years.indexOf(year);
  function chooseSpan(next: string) {
    setSpan(next);
    if (next !== "all" && !years.slice(-Number(next)).includes(year)) setYear(years.at(-1)!);
  }
  function chooseYear(next: string) {
    if (!visible.includes(next)) setSpan("all");
    setYear(next);
  }
  const plot = economies.map(e => ({...e,values:e.values.slice(offset)}));
  const zh = language === "zh";
  const range = years[0] + "–" + years.at(-1);
  const valueText = (value: string | null) => value === null ? meta.missing : formatMetricExact(value, locale);

  return (
    <div className="interior-atlas atlas-workspace container-page analytics-page">
      <header className="analytics-header">
        <Link href="/global#country-directory" className="analytics-link">{t.back}</Link>
        <h1>{t.title}</h1>
        <p>{metric ? t.scope.replace("{range}",range) : t.empty}</p>
      </header>

      {params.has("year") && !years.includes(params.get("year")!) && <p role="status">
        {zh ? `请求年份超出 ${range}，当前显示 ${year} 年。` : `Year outside ${range}. Showing ${year}.`}
      </p>}
      {metric && <>
        <div className="trade-choices">
          <SegmentedControl label={t.measure} value={mode} onChange={v=>{setMode(v);if(v==="both") setPair(false);}} options={[
            {value:"exports",label:t.outbound},{value:"imports",label:t.inbound},{value:"both",label:t.both}
          ]}/>
          {choose(left, v => { if (v === right) setRight(left); setLeft(v); },t.first)}
          {!dual && choose(right, v => { if (v === left) setLeft(right); setRight(v); },t.second)}
          {!dual && <button className="pair-toggle" aria-pressed={pair} onClick={()=>setPair(!pair)}>
            {pair ? (zh?"返回单国分析":"Single economy") : (zh?"比较差额与增速":"Compare balance & growth")}
          </button>}
        </div>
        {invalidPair && !pair &&
          <p role="status">{zh?"比较链接无效，请重新选择经济体和指标。":"Invalid comparison link. Select two economies and a metric."}</p>}
        {pair && !dual ? <PairInsights a={left} b={right} kind={kind} setKind={setKind} year={year}
          years={visible} setYear={chooseYear} span={span} setSpan={chooseSpan} flow={mode} swap={()=>{setLeft(right);setRight(left);}}/> :
        <TradeInsights code={left} year={year} years={visible} initial={kind} onKind={setKind} onYear={chooseYear} />}
        <section className="analytics-trend" aria-labelledby="analytics-trend-title">
          <div className="analytics-trend-heading">
            <div>
              <h2 id="analytics-trend-title">{t.trend}</h2>
              <p>{label} · {visible[0]}–{years.at(-1)}</p>
            </div>
            <div className="history-controls">
              <SegmentedControl label={zh ? "时间范围" : "Time range"} value={span}
                options={["5","10","20","all"].map(value => ({value,label:value === "all" ?
                  (zh ? "全部" : "All") : value + (zh ? "年" : "Y")}))}
                onChange={chooseSpan} />
              <select aria-label={t.selectYear} value={year} onChange={e => chooseYear(e.target.value)}
                onKeyDown={e => {
                  if (e.altKey || e.ctrlKey || e.metaKey || !["ArrowUp","ArrowDown"].includes(e.key)) return;
                  e.preventDefault();
                  const next = years[selected + (e.key === "ArrowUp" ? 1 : -1)];
                  if (next) chooseYear(next);
                }}>
                {years.slice().reverse().map(y => <option key={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div className="analytics-plot">
            <figure aria-labelledby="analytics-chart-caption">
              <figcaption id="analytics-chart-caption">{t.chartUnit}</figcaption>
              <ExportChart economies={plot} years={visible} selectedYear={selected-offset} locale={locale}
                onSelect={setYear} label={dict.workshop.select} />
              <ul className="analytics-legend">
                {economies.map(({ code, name }, index) => <li key={code}>
                  <span aria-hidden="true" className={index === 0 ? "legend-a" : "legend-b"} />
                  {pick(name, language)}
                </li>)}
              </ul>
            </figure>
            <div className="analytics-year" aria-live="polite">
              <h3>{year} · {dual ? t.both : t.comparison}</h3>
              <dl>
                {economies.map(({ code, name, values }) => <div key={code}>
                  <dt>{pick(name, language)}</dt>
                  <dd>{valueText(values[selected] ?? null)}{values[selected] != null && <small> USD</small>}</dd>
                </div>)}
              </dl>
              <a className="analytics-link" href={`#trade-${year}`}>{t.exact} · {year}</a>
            </div>
          </div>
        </section>

        <section id="exact-values" className="analytics-records" aria-labelledby="analytics-records-title">
          <h2 id="analytics-records-title">{t.exact}</h2>
          <table>
            <caption>{label} · {t.tableCaption}</caption>
            <thead><tr>
              <th scope="col">{meta.year}</th>
              {economies.map(({ code, name }) => <th key={code} scope="col">
                <Link href={`/global/${(dual ? left : code).toLowerCase()}`} className="analytics-link">{pick(name, language)}</Link>
              </th>)}
            </tr></thead>
            <tbody>{visible.map((period, index) => (
              <tr id={`trade-${period}`} tabIndex={-1} style={{scrollMarginTop:"6rem"}} key={period} data-selected={period === year}>
                <th scope="row">{period}</th>
                {economies.map(({ code, values }) => <td key={code}>
                  {valueText(values[index+offset]).split(",").map((part, partIndex) => <Fragment key={partIndex}>
                    {partIndex > 0 && <>,<wbr /></>}{part}
                  </Fragment>)}
                </td>)}
              </tr>
            ))}</tbody>
          </table>
        </section>

        <section className="analytics-source" aria-labelledby="analytics-source-title">
          <h2 id="analytics-source-title">{t.source}</h2>
          <p><a className="analytics-link" href={metric.source.datasetUrl}>
            {pick(metric.source.publisher, language)} · {pick(metric.source.name, language)}
            {" · "}{mode === "imports" ? t.inbound : t.outbound}
          </a></p>
          {dual && imports.metric && <><a className="analytics-link" href={imports.metric.source.datasetUrl}>{t.inbound} · {imports.metric.retrievedAt}</a>
            <p className="analytics-batch">{t.batch} <span>{imports.metric.batchId}</span></p></>}
          <dl>
            <div><dt>{meta.retrieved}</dt><dd><time dateTime={metric.retrievedAt}>{metric.retrievedAt.slice(0, 10)} UTC</time></dd></div>
            <div><dt>{meta.checked}</dt><dd><time dateTime={metric.checkedAt}>{metric.checkedAt}</time></dd></div>
            <div><dt>{t.upstream}</dt><dd>{metric.upstreamDatasetUpdatedAt
              ? <time dateTime={metric.upstreamDatasetUpdatedAt}>{metric.upstreamDatasetUpdatedAt}</time>
              : meta.missing}</dd></div>
            <div><dt>{meta.license}</dt><dd>
              <a className="analytics-link" href={metric.source.licenseUrl}>{metric.source.licenseId}</a>
              {" · "}<a className="analytics-link" href={metric.source.termsUrl}>{meta.terms}</a>
            </dd></div>
          </dl>
          <p>{pick(metric.source.attribution, language)}</p>
          <p className="analytics-batch">{t.batch} <span>{metric.batchId}</span></p>
        </section>
      </>}

      <section id="coverage-map" className="analytics-coverage" aria-labelledby="analytics-coverage-title">
        <h2 id="analytics-coverage-title">{t.coverage}</h2>
        <CoverageMap coverage={coverage} year={year} measure={dual ? t.both : mode === "imports" ? t.inbound : t.outbound} amountFor={code => {
          if (dual) return [snapshot, imports].map((s,i) => (i ? t.inbound : t.outbound) + " " + valueText(series(s,code).values[selected]) + " USD").join(" · ");
          const value = active.economies.find(economy => economy.code === code)?.values[selected];
          return value == null ? meta.missing : valueText(value) + " USD";
        }} />
        <p>{t.outside}</p>
        <ul className="analytics-directory">{coverage.map(({ code, name, status }) => <li key={code}>
          <Link className="analytics-link" href={`/global/${code.toLowerCase()}`}>{pick(name, language)}</Link>
          <span>{status === "covered" ? t.covered : t.directoryOnly}</span>
        </li>)}</ul>
      </section>
    </div>
  );
}
