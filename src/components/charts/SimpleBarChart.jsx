// A single-hue bar chart (vertical for time trends, horizontal for category
// breakdowns) - plain SVG, no charting library. Follows the dataviz skill's mark
// specs: thin bars capped at 24px, 4px rounded data-end/square baseline, a 2px
// surface gap between bars, value labeled at the tip, hairline baseline, native
// <title> tooltip on hover/focus. Single series -> one hue, no legend needed.
const BAR_COLOR = "#2a78d6"; // categorical slot 1 / sequential default hue
const TEXT_MUTED = "#898781";
const TEXT_SECONDARY = "#52514e";
const BASELINE = "#c3c2b7";

export default function SimpleBarChart({ data, orientation = "vertical", height = 220, emptyLabel = "No data yet" }) {
  if (!data || data.length === 0) {
    return <p className="text-muted small mb-0">{emptyLabel}</p>;
  }

  const maxValue = Math.max(1, ...data.map((d) => d.value));

  if (orientation === "horizontal") {
    const rowHeight = 28;
    const chartHeight = data.length * rowHeight;
    const labelWidth = 140;
    const width = 480;
    const plotWidth = width - labelWidth - 40;

    return (
      <svg
        viewBox={`0 0 ${width} ${chartHeight}`}
        width="100%"
        height={chartHeight}
        role="img"
        aria-label="Bar chart by category"
      >
        {data.map((d, i) => {
          const barWidth = Math.max(2, (d.value / maxValue) * plotWidth);
          const y = i * rowHeight;
          const barThickness = Math.min(20, rowHeight - 8);
          return (
            <g key={d.label} transform={`translate(0, ${y})`}>
              <title>{`${d.label}: ${d.value}`}</title>
              <text
                x={labelWidth - 8}
                y={rowHeight / 2}
                textAnchor="end"
                dominantBaseline="middle"
                fontSize="12"
                fill={TEXT_SECONDARY}
              >
                {d.label.length > 22 ? `${d.label.slice(0, 21)}…` : d.label}
              </text>
              <rect x={labelWidth} y={(rowHeight - barThickness) / 2} width={2} height={barThickness} fill={BASELINE} />
              <rect
                x={labelWidth + 2}
                y={(rowHeight - barThickness) / 2}
                width={barWidth}
                height={barThickness}
                rx={4}
                fill={BAR_COLOR}
              />
              <text
                x={labelWidth + 2 + barWidth + 6}
                y={rowHeight / 2}
                dominantBaseline="middle"
                fontSize="12"
                fontWeight="600"
                fill={TEXT_SECONDARY}
              >
                {d.value}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  // Vertical (monthly trend)
  const width = Math.max(280, data.length * 56);
  const plotHeight = height - 30;
  const barSlot = width / data.length;
  const barThickness = Math.min(24, barSlot - 8);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} role="img" aria-label="Bar chart over time">
      <line x1={0} y1={plotHeight} x2={width} y2={plotHeight} stroke={BASELINE} strokeWidth={1} />
      {data.map((d, i) => {
        const barHeight = Math.max(2, (d.value / maxValue) * (plotHeight - 24));
        const x = i * barSlot + (barSlot - barThickness) / 2;
        const y = plotHeight - barHeight;
        return (
          <g key={d.label}>
            <title>{`${d.label}: ${d.value}`}</title>
            <text x={x + barThickness / 2} y={y - 6} textAnchor="middle" fontSize="12" fontWeight="600" fill={TEXT_SECONDARY}>
              {d.value}
            </text>
            <rect x={x} y={y} width={barThickness} height={barHeight} rx={4} fill={BAR_COLOR} />
            <text x={x + barThickness / 2} y={plotHeight + 16} textAnchor="middle" fontSize="11" fill={TEXT_MUTED}>
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
