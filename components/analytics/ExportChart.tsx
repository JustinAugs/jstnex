import type { AnalyticsSnapshot } from "@/lib/data/analytics";

const WIDTH = 480;
const HEIGHT = 214;
const LEFT = 44;
const RIGHT = 24;
const TOP = 12;
const BOTTOM = 30;
const TRILLION = 1e12;

export default function ExportChart({
  economies, years, selectedYear, locale,
}: {
  economies: AnalyticsSnapshot["economies"];
  years: string[];
  selectedYear: number;
  locale: string;
}) {
  // Binary floats are used only to position the chart marks. Tables use the source strings.
  const values = economies.map((economy) => economy.values.map((value) => value === null ? null : Number(value) / TRILLION));
  const finite = values.flat().filter((value): value is number => value !== null && Number.isFinite(value));
  const max = Math.max(0, ...finite);
  const magnitude = max > 0 ? 10 ** Math.floor(Math.log10(max / 4)) : 1;
  const step = Math.ceil(max / (4 * magnitude)) * magnitude || 1;
  const ceiling = step * 4;
  const tick = new Intl.NumberFormat(locale, { maximumSignificantDigits: 3 });
  const x = (index: number) => LEFT + (WIDTH - LEFT - RIGHT) * (
    years.length > 1 ? index / (years.length - 1) : 0.5
  );
  const y = (value: number) => TOP + HEIGHT - TOP - BOTTOM - (HEIGHT - TOP - BOTTOM) * (value / ceiling);

  return (
    <svg className="export-chart" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
      <line className="export-chart-selected" x1={x(selectedYear)} x2={x(selectedYear)} y1={TOP} y2={y(0)} />
      {[0, 1, 2, 3, 4].map((index) => {
        const value = index * step;
        return <g key={index}>
          <line className="export-chart-rule" x1={LEFT} x2={WIDTH - RIGHT} y1={y(value)} y2={y(value)} />
          <text x={LEFT - 8} y={y(value)} textAnchor="end" dominantBaseline="middle">{tick.format(value)}</text>
        </g>;
      })}
      {years.map((year, index) => (
        <text key={year} x={x(index)} y={HEIGHT - 7} textAnchor="middle"
          className={index === selectedYear ? "export-chart-current" : undefined}>{year}</text>
      ))}
      {values.map((series, seriesIndex) => (
        <g key={economies[seriesIndex].code} className={seriesIndex === 0 ? "export-series-a" : "export-series-b"}>
          {series.map((value, index) => {
            if (value === null || !Number.isFinite(value)) return null;
            const previous = series[index - 1];
            const radius = index === selectedYear ? 4.8 : 3.4;
            return <g key={years[index]}>
              {previous != null && Number.isFinite(previous) && (
                <line className="export-series-line" x1={x(index - 1)} x2={x(index)}
                  y1={y(previous)} y2={y(value)} />
              )}
              {seriesIndex === 0
                ? <circle className="export-series-point" cx={x(index)} cy={y(value)} r={radius} />
                : <rect className="export-series-point" x={x(index) - radius} y={y(value) - radius}
                    width={radius * 2} height={radius * 2} />}
            </g>;
          })}
        </g>
      ))}
    </svg>
  );
}
