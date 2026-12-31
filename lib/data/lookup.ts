import "server-only";
import { readTradeMetrics } from "./published-snapshot";
import { COUNTRIES, CONCEPTS } from "./index";
export type LookupPayload = ReturnType<typeof lookupData>;

// Send only public fields. No client request, mutable observation mirror or raw manifests.
export function lookupData() {
  const { observations, indicators, sources } = readTradeMetrics();
  const periods = indicators[0].allowedYears;
  return {
    periods,
    countries: COUNTRIES.map(({code,name}) => ({code,name})),
    concepts: CONCEPTS.map(({id,title,definition}) => ({id,title,definition})),
    // Invariant fields are verified by the pinned build. Send them once per series.
    series: indicators.flatMap(i => COUNTRIES.map(c => {
      const rows = observations.filter(r => r.recordId === c.code && r.indicatorId === i.id);
      const byPeriod = new Map(rows.map(row => [row.period,row]));
      if (byPeriod.size !== periods.length || rows.length !== periods.length) throw new Error("Incomplete trade series");
      const {recordId,countryIso3,indicatorId,sourceId,status,unit,currency,priceBasis,scale,
        checkedAt,batchId,retrievedAt,upstreamDatasetUpdatedAt,sourcePublishedAt,sourceRevisedAt,providerObservationStatus} = rows[0];
      const fields = {recordId,countryIso3,indicatorId,sourceId,status,unit,currency,priceBasis,scale,
        checkedAt,batchId,retrievedAt,upstreamDatasetUpdatedAt,sourcePublishedAt,sourceRevisedAt,providerObservationStatus};
      if (rows.some(row => Object.entries(fields).some(([k,v]) => row[k as keyof typeof fields] !== v))) {
        throw new Error("Inconsistent trade metadata");
      }
      return {
        fields,
        values: periods.map(period => {
          const row = byPeriod.get(period);
          if (!row) throw new Error("Unexpected trade period");
          return row.value;
        }),
      };
    })),
    indicators,
    sources: sources.filter(s => s.admission === "approved"),
  };
}
