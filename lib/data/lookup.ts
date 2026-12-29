import "server-only";
import { readPublishedMetrics } from "./published-snapshot";
import { COUNTRIES, CONCEPTS } from "./index";
import type { LookupData } from "../retrieval";

// Send only public fields. No client request, mutable observation mirror or raw manifests.
export function lookupData(): LookupData {
  const { observations, indicators, sources } = readPublishedMetrics();
  return {
    countries: COUNTRIES.map(({code,name}) => ({code,name})),
    concepts: CONCEPTS.map(({id,title,definition}) => ({id,title,definition})),
    observations: observations.map(({recordId,period,indicatorId,sourceId,value,status,unit,priceBasis,scale,checkedAt,batchId}) =>
      ({recordId,period,indicatorId,sourceId,value,status,unit,priceBasis,scale,checkedAt,batchId})),
    indicators: indicators.map(({id,name,sourceId,providerIndicatorId}) => ({id,name,sourceId,providerIndicatorId})),
    sources: sources.filter(s => s.admission === "approved").map(({id,publisher,name,admission,datasetUrl,licenseUrl,attribution}) =>
      ({id,publisher,name,admission,datasetUrl,licenseUrl,attribution})),
  };
}
