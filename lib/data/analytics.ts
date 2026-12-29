import type { MetricSnapshot } from "./published-snapshot";
import type { Country } from "./types";

type DirectoryCountry = Pick<Country, "code" | "name">;
export type Coverage = "covered" | "directoryOnly" | "outsideDirectory";

export function analyticsCoverage(
  code: string,
  directory: readonly DirectoryCountry[],
  coveredCodes: ReadonlySet<string>,
): Coverage {
  if (!directory.some((country) => country.code === code)) return "outsideDirectory";
  return coveredCodes.has(code) ? "covered" : "directoryOnly";
}

export function buildAnalytics(snapshot: MetricSnapshot, directory: readonly DirectoryCountry[], flow = "exports") {
  const indicator = snapshot.indicators.find((item) => item.id === flow + "-goods-services-current-usd");
  const source = snapshot.sources.find((item) => item.id === indicator?.sourceId && item.admission === "approved");
  const rows = snapshot.observations.filter((row) => row.indicatorId === indicator?.id && row.sourceId === source?.id);
  const first = rows[0];
  const years = [...(indicator?.allowedYears ?? [])].sort();
  const coveredCodes = new Set(rows.map((row) => row.recordId));
  const coverage = directory.map((country) => ({
    ...country, status: analyticsCoverage(country.code, directory, coveredCodes),
  }));
  const economies = coverage.filter((country) => country.status === "covered").map(({ code, name }) => ({
    code, name,
    values: years.map((year) => rows.find((row) => row.recordId === code && row.period === year)?.value ?? null),
  }));
  const metric = indicator && source && first && years.length && economies.length ? {
    name: indicator.name,
    definition: indicator.definition,
    source: {
      name: source.name, publisher: source.publisher, datasetUrl: source.datasetUrl,
      licenseId: source.licenseId, licenseUrl: source.licenseUrl, termsUrl: source.termsUrl,
      attribution: source.attribution,
    },
    batchId: first.batchId,
    retrievedAt: first.retrievedAt,
    checkedAt: first.checkedAt,
    upstreamDatasetUpdatedAt: first.upstreamDatasetUpdatedAt,
  } : null;

  return { coverage, economies, years, metric };
}

export type AnalyticsSnapshot = ReturnType<typeof buildAnalytics>;
