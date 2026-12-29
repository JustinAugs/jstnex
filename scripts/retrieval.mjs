// TASK 12.01 — offline, single-observation lookup. No model or network.
import { answer } from "../lib/retrieval.ts";
export { answer };
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const reader = new URL("../lib/data/published-snapshot.ts", import.meta.url);
// Resolve Next's marker only for the server reader in this standalone Node process.
export async function publishedContext(pilot = false) {
  const hook = registerHooks({
    resolve(id, context, next) {
      if (context.parentURL === reader.href && id === "server-only") {
        return next("next/dist/compiled/server-only/empty.js", context);
      }
      return next(id, context);
    },
  });
  try {
    const { readPublishedMetrics, readTradeMetrics } = await import(reader.href);
    const read = name => JSON.parse(readFileSync(new URL("../data/" + name + ".json", import.meta.url), "utf8"));
    return { ...(pilot ? readPublishedMetrics() : readTradeMetrics()), countries: read("countries"), concepts: read("concepts") };
  } finally {
    hook.deregister();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = answer(process.argv.slice(2).join(" "), await publishedContext());
  console.log(JSON.stringify(result, null, 2));
}
