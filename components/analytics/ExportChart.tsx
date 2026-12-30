import type { AnalyticsSnapshot } from "@/lib/data/analytics";

const WIDTH = 480;
const HEIGHT = 214;
const LEFT = 52;
const RIGHT = 32;
const TOP = 12;
const BOTTOM = 30;
const TRILLION = 1e12;

export default function ExportChart({
  economies, years, selectedYear, locale, onSelect, label,
}: {
  economies: AnalyticsSnapshot["economies"];
  years: string[];
  selectedYear: number;
  locale: string;
  onSelect: (year: string) => void;
  label: string;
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

  // Stable axis anchors, with room for the active year between them.
  const anchors = new Set(Array.from({length:5}, (_,i) => Math.round(i*(years.length-1)/4)));
  const mark = (i: number) => i === selectedYear ||
    (anchors.has(i) && Math.abs(x(i)-x(selectedYear)) >= 72);
  const path = (series: (number|null)[]) => series.map((value,i) => {
    if (value == null || !Number.isFinite(value)) return "";
    const pen = Number.isFinite(series[i-1]) ? "L" : "M";
    return pen + x(i).toFixed(2) + " " + y(value).toFixed(2);
  }).join(" ");
  return (
    <div className="chart-interactive">
    <svg className="export-chart" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
      <line className="export-chart-selected" x1={x(selectedYear)} x2={x(selectedYear)} y1={TOP} y2={y(0)} />
      {[0, 1, 2, 3, 4].map((index) => {
        const value = index * step;
        return <g key={index}>
          <line className="export-chart-rule" x1={LEFT} x2={WIDTH - RIGHT} y1={y(value)} y2={y(value)} />
          <text x={LEFT - 8} y={y(value)} textAnchor="end" dominantBaseline="middle">{tick.format(value)}</text>
        </g>;
      })}
      {years.map((year, index) => mark(index) && (
        <text key={year} x={x(index)} y={HEIGHT - 5} textAnchor="middle"
          className={index === selectedYear ? "export-chart-current" : undefined}>{year}</text>
      ))}
      {values.map((series, seriesIndex) => (
        <g key={economies[seriesIndex].code} className={seriesIndex === 0 ? "export-series-a" : "export-series-b"}>
          <path className="export-series-line" d={path(series)} fill="none" />
          {series.map((value, index) => {
            if (value === null || !Number.isFinite(value)) return null;
            if (index !== selectedYear && years.length > 10) return null;
            const radius = index === selectedYear ? 5.5 : 3.5;
            return <g key={years[index]}>
              {index === selectedYear && <circle cx={x(index)} cy={y(value)} r="11" fill="currentColor" opacity=".14" />}
              {seriesIndex === 0
                ? <circle className="export-series-point" cx={x(index)} cy={y(value)} r={radius} />
                : <rect className="export-series-point" x={x(index) - radius} y={y(value) - radius}
                    width={radius * 2} height={radius * 2} />}
            </g>;
          })}
        </g>
      ))}
    </svg>
    <div className="year-targets" aria-hidden="true"
      style={{left: LEFT / WIDTH * 100 + "%", right: RIGHT / WIDTH * 100 + "%"}}
      onPointerMove={event => {
        if (event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        const index = Math.round((event.clientX - box.left) / box.width * (years.length-1));
        if (years[index] && selectedYear !== index) onSelect(years[index]);
      }}
      onClick={event => {
        const box = event.currentTarget.getBoundingClientRect();
        const index = Math.round((event.clientX - box.left) / box.width * (years.length-1));
        if (years[index]) onSelect(years[index]);
      }} title={label}>
    </div>
    </div>
  );
}
