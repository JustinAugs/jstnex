import AnalyticsView from "@/components/analytics/AnalyticsView";
import { COUNTRIES } from "@/lib/data";
import { buildAnalytics } from "@/lib/data/analytics";
import { readPublishedMetrics } from "@/lib/data/published-snapshot";
import { buildMetadata } from "@/lib/seo";
import "./analytics.css";

export const metadata = buildMetadata({
  title: "Export trends",
  description: "Compare annual exports of goods and services for China and the United States and inspect the World Bank source.",
  path: "/analytics",
});

export default function AnalyticsPage() {
  return <AnalyticsView snapshot={buildAnalytics(readPublishedMetrics(), COUNTRIES)} />;
}
