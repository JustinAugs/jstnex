# TASK 12.00 / 12.01 · Offline retrieval baseline

Branch from v1.2.0 (1505640). No web route, model, external request, user history or new dependency. Use the project Node 22.22.2 runtime from the repository root. The standalone process maps the Next server marker only for the existing snapshot reader. Application imports stay unchanged.

## 12.00.1 Evidence
Only readPublishedMetrics() supplies numbers. Do not read the mutable mirror. One approved World Bank WDI series (NE.EXP.GNFS.CD) covers CN and US in 2022–2024. Values are current USD, not physical cargo or forecasts. Six other country profiles have no published observations. The 8 profiles, 13 companies and 14 concepts have no individual external provenance. Only concept IDs and titles are used for directory navigation.

## 12.00.2–3 Evaluation
Run `node scripts/check-retrieval.mjs` to emit the paired questions, expectations and actual responses. Each language checks six exact decimal strings and their source IDs, dates, links and batches, then tests missing country coverage, year outside coverage, unsupported metric, ranking, curated navigation and fabricated citations. Additional checks use isolated in-memory mutations, equivalent wording, ambiguous questions and missing versus zero. Fixtures target the original batch. Review new evidence before changing expectations.

## 12.01 CLI
```sh
node scripts/retrieval.mjs '2024 年中国的货物与服务出口额是多少？'
node scripts/retrieval.mjs 'What were exports of goods and services from the United States in 2023?'
node scripts/retrieval.mjs 'Find EOQ'
```
One question per invocation. Observations include source attribution and a batch ID. Navigation links to the concept library without an external citation. Missing, unsupported, refused and unverified responses carry no number. Snapshot integrity or lock failures terminate the process. Retry after the publication transaction finishes. No fallback to raw records.

## 12.02 Proposed
Offer country and year selectors with the exact answer and attribution in a preview. Keep unsupported comparisons and rankings out of scope. Add independent paraphrase trials before considering a language model. The fixed cases demonstrate regression coverage only.
