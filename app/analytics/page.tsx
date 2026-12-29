import AnalyticsView from "@/components/analytics/AnalyticsView";
import { COUNTRIES } from "@/lib/data";
import { buildAnalytics } from "@/lib/data/analytics";
import { readTradeMetrics } from "@/lib/data/published-snapshot";
import { buildMetadata } from "@/lib/seo";
import "./analytics.css";

export const metadata = buildMetadata({
  title: "Trade trends",
  description: "Compare annual imports and exports of goods and services across eight economies and inspect the World Bank source.",
  path: "/analytics",
});

export default function AnalyticsPage() {
  const data = readTradeMetrics();
  return <AnalyticsView snapshot={buildAnalytics(data, COUNTRIES)} imports={buildAnalytics(data, COUNTRIES, "imports")} />;
}
