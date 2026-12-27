"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import SegmentedControl from "@/components/ui/SegmentedControl";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { formatMetricExact } from "@/lib/format-metric";
import { pick } from "@/lib/i18n";
import type { AnalyticsSnapshot } from "@/lib/data/analytics";
import ExportChart from "./ExportChart";
import CoverageMap from "./CoverageMap";

export default function AnalyticsView({ snapshot }: { snapshot: AnalyticsSnapshot }) {
  const { years, economies, coverage, metric } = snapshot;
  const { dict, language } = useLanguage();
  const t = dict.analytics;
  const meta = dict.countryMetrics;
  const locale = language === "zh" ? "zh-CN" : "en-US";
  const [year, setYear] = useState(years.at(-1) ?? "");
  const selected = years.indexOf(year);
  const valueText = (value: string | null) => value === null ? meta.missing : formatMetricExact(value, locale);

  return (
    <div className="interior-atlas atlas-workspace container-page analytics-page">
      <header className="analytics-header">
        <Link href="/global#country-directory" className="analytics-link">{t.back}</Link>
        <h1>{t.title}</h1>
        <p>{metric ? pick(metric.definition, language) : t.empty}</p>
      </header>

      {metric && <>
        <section className="analytics-trend" aria-labelledby="analytics-trend-title">
          <div className="analytics-trend-heading">
            <div>
              <h2 id="analytics-trend-title">{t.trend}</h2>
              <p>{pick(metric.name, language)} · {years[0]}–{years.at(-1)}</p>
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
              <h3>{year} · {t.comparison}</h3>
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
            <caption>{t.tableCaption}</caption>
            <thead><tr>
              <th scope="col">{meta.year}</th>
              {economies.map(({ code, name }) => <th key={code} scope="col">
                <Link href={`/global/${code.toLowerCase()}`} className="analytics-link">{pick(name, language)}</Link>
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
          </a></p>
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
        <CoverageMap coverage={coverage} year={year} amountFor={code => {
          const value = economies.find(economy => economy.code === code)?.values[selected];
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
