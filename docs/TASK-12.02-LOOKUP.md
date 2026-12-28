# TASK 12.02 · Data and concept lookup

Open the search control in the site header or press Command/Control + K. Escape closes the native dialog. The initial selection is China in 2024. Country and year controls retrieve an exact value. A submitted question replaces the selection. Closing clears the question. Source details include the provider, series, date checked and license. Links lead to the comparison table or the concept library.

## Evidence and limits

The server projects public fields from the verified snapshot and directory into the layout. The client and CLI share lib/retrieval.ts. Questions stay in component state. No query API, external model, local history or external font is required. External source links open only on request. Only goods and services exports in current USD are supported for CN and US in 2022–2024. Concept navigation accepts the ID or complete localized title with Find or 查找. Unsupported questions do not produce estimates. This is bounded matching, not unrestricted language generation.

## Reproduction

Use the same Node runtime as TASK 12.01. Run node scripts/check-retrieval.mjs, npm run lint and a preview build. Start the preview locally. Provide JSTNEX_TEST_URL, JSTNEX_PLAYWRIGHT_MODULE and PLAYWRIGHT_BROWSERS_PATH as for the release tests. Run node scripts/check-lookup.mjs with Chrome, Firefox and WebKit installed. JSTNEX_BROWSER_OUTPUT optionally selects an existing evidence directory. QUICK=1 runs Chrome alone. Check all widths from 320 to 1440, both languages, focus return, unsupported inputs, source expansion and navigation. The isolated screenshot has an h2 because the parent page owns the h1. Check fonts on the real origin.

## Follow-up

Collect independent queries and prioritize missing evidence. Add direct concept targeting and clarification options before broadening free-text matching. Keep new metrics out of the answer set until their scope, license, source and dates have passed review.
