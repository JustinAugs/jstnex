"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { AnalyticsSnapshot } from "@/lib/data/analytics";
import { pick } from "@/lib/i18n";
import mapData from "./coverage-map-data.json";

const panels = ["world", "eastAsia"] as const;

export default function CoverageMap({ coverage, year, measure, amountFor }: {
  coverage: AnalyticsSnapshot["coverage"];
  year: string; measure: string;
  amountFor: (code: string) => string;
}) {
  const { dict, language } = useLanguage();
  const t = dict.analytics;
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const selected = coverage.find(({ code }) => code === selectedCode);
  const statusLabel = (status: AnalyticsSnapshot["coverage"][number]["status"]) =>
    status === "covered" ? t.covered : t.directoryOnly;

  return (
    <div className="coverage-map">
      <p>{t.mapNote}</p>
      <ul className="coverage-map-legend">
        <li><span data-covered="true" aria-hidden="true" />{t.covered} <strong>{coverage.filter(item => item.status === "covered").length}</strong></li>
        <li><span data-covered="false" aria-hidden="true" />{t.directoryOnly} <strong>{coverage.filter(item => item.status === "directoryOnly").length}</strong></li>
      </ul>
      <div className="coverage-map-panels">
        {panels.map((panel) => {
          const data = mapData[panel];
          const failed = unavailable.includes(panel);
          return (
            <figure key={panel}>
              <figcaption>{t[panel]}</figcaption>
              {failed ? <p className="coverage-map-unavailable">{t.mapUnavailable}</p> :
                <div className="coverage-map-frame">
                  <Image src={data.src} width={data.width} height={data.height} alt="" unoptimized
                    onError={() => setUnavailable((previous) => [...previous, panel])} />
                  {data.markers.map(({ code, x, y }) => {
                    const country = coverage.find((entry) => entry.code === code);
                    if (!country) return null;
                    return (
                      <button key={code} type="button" className="coverage-map-marker"
                        style={{ left: `${x}%`, top: `${y}%` }}
                        aria-label={`${pick(country.name, language)} · ${statusLabel(country.status)}`}
                        aria-pressed={selectedCode === code}
                        data-covered={country.status === "covered"}
                        onClick={() => setSelectedCode(code)}>
                        <span aria-hidden="true">{code}</span>
                      </button>
                    );
                  })}
                </div>}
            </figure>
          );
        })}
      </div>
      <div className="coverage-map-selection" aria-live="polite">
        {selected ? <>
          <p>{pick(selected.name, language)} · {statusLabel(selected.status)}</p>
          {selected.status === "covered" && year && (
            <strong className="map-amount">{year} · {measure} · {amountFor(selected.code)}</strong>
          )}
          <Link className="analytics-link" href={`/global/${selected.code.toLowerCase()}`}>{t.mapOpen}</Link>
        </> : <p>{t.mapPrompt}</p>}
      </div>
      <p className="analytics-batch">
        <a className="analytics-link" href="https://www.naturalearthdata.com/about/terms-of-use/">{t.mapCredit}</a>
      </p>
    </div>
  );
}
