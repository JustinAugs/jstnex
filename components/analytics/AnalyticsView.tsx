"use client";

import { Fragment, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import SegmentedControl from "@/components/ui/SegmentedControl";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { formatMetricExact } from "@/lib/format-metric";
import { pick } from "@/lib/i18n";
import type { AnalyticsSnapshot } from "@/lib/data/analytics";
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
  const [right, setRight] = useState(initial === "US" ? "CN" : "US");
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
  const selected = years.indexOf(year);
  const valueText = (value: string | null) => value === null ? meta.missing : formatMetricExact(value, locale);

  return (
    <div className="interior-atlas atlas-workspace container-page analytics-page">
      <header className="analytics-header">
        <Link href="/global#country-directory" className="analytics-link">{t.back}</Link>
        <h1>{t.title}</h1>
        <p>{metric ? t.scope : t.empty}</p>
      </header>

      {metric && <>
        <div className="trade-choices">
          <SegmentedControl label={t.measure} value={mode} onChange={setMode} options={[
            {value:"exports",label:t.outbound},{value:"imports",label:t.inbound},{value:"both",label:t.both}
          ]}/>
          {choose(left, v => { if (v === right) setRight(left); setLeft(v); },t.first)}
          {!dual && choose(right, v => { if (v === left) setLeft(right); setRight(v); },t.second)}
        </div>
        <section className="analytics-trend" aria-labelledby="analytics-trend-title">
          <div className="analytics-trend-heading">
            <div>
              <h2 id="analytics-trend-title">{t.trend}</h2>
              <p>{label} · {years[0]}–{years.at(-1)}</p>
            </div>
            <SegmentedControl label={t.selectYear}
              options={years.map((value) => ({ value, label: value }))} value={year} onChange={setYear} />
          </div>
          <div className="analytics-plot">
            <figure aria-labelledby="analytics-chart-caption">
              <figcaption id="analytics-chart-caption">{t.chartUnit}</figcaption>
              <ExportChart economies={economies} years={years} selectedYear={selected} locale={locale}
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
              <a className="analytics-link" href="#exact-values">{t.exact}</a>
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
            <tbody>{years.map((period, index) => (
              <tr key={period} data-selected={period === year}>
                <th scope="row">{period}</th>
                {economies.map(({ code, values }) => <td key={code}>
                  {valueText(values[index]).split(",").map((part, partIndex) => <Fragment key={partIndex}>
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
