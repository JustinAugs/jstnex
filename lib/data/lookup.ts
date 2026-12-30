import "server-only";
import { readTradeMetrics } from "./published-snapshot";
import { COUNTRIES, CONCEPTS } from "./index";
export type LookupPayload = ReturnType<typeof lookupData>;

// Send only public fields. No client request, mutable observation mirror or raw manifests.
export function lookupData() {
  const { observations, indicators, sources } = readTradeMetrics();
  return {
    countries: COUNTRIES.map(({code,name}) => ({code,name})),
    concepts: CONCEPTS.map(({id,title,definition}) => ({id,title,definition})),
    // Invariant fields are verified by the pinned build. Send them once per series.
    series: indicators.flatMap(i => COUNTRIES.map(c => {
      const rows = observations.filter(r => r.recordId === c.code && r.indicatorId === i.id);
      const {recordId,indicatorId,sourceId,status,unit,priceBasis,scale,checkedAt,batchId} = rows[0];
      return {
        fields: {recordId,indicatorId,sourceId,status,unit,priceBasis,scale,checkedAt,batchId},
        points: rows.map(({period,value}) => ({period,value})),
      };
    })),
    indicators: indicators.map(({id,name,sourceId,providerIndicatorId}) => ({id,name,sourceId,providerIndicatorId})),
    sources: sources.filter(s => s.admission === "approved").map(({id,publisher,name,admission,datasetUrl,licenseUrl,attribution}) =>
      ({id,publisher,name,admission,datasetUrl,licenseUrl,attribution})),
  };
}
