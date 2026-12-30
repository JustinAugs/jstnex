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
      const {recordId,indicatorId,sourceId,status,unit,priceBasis,scale,checkedAt,batchId} = rows[0];
      return {
        fields: {recordId,indicatorId,sourceId,status,unit,priceBasis,scale,checkedAt,batchId},
        values: periods.map(period => {
          const row = byPeriod.get(period);
          if (!row) throw new Error("Unexpected trade period");
          return row.value;
        }),
      };
    })),
    indicators: indicators.map(({id,name,sourceId,providerIndicatorId}) => ({id,name,sourceId,providerIndicatorId})),
    sources: sources.filter(s => s.admission === "approved").map(({id,publisher,name,admission,datasetUrl,licenseUrl,attribution}) =>
      ({id,publisher,name,admission,datasetUrl,licenseUrl,attribution})),
  };
}
