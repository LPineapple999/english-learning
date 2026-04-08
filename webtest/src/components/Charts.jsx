export function BarChart({ data, width = 320, height = 140 }) {
  if (!data.length) return null;
  const max = Math.max(...data.map((d) => d.value), 1);
  const barW = Math.min(32, (width - 40) / data.length - 6);
  const chartH = height - 30;

  return (
    <svg width={width} height={height} className="chart-container">
      {data.map((d, i) => {
        const barH = (d.value / max) * (chartH - 10);
        const x = 20 + i * ((width - 40) / data.length) + barW * 0.3;
        return (
          <g key={i}>
            <rect className="chart-bar" x={x} y={chartH - barH} width={barW} height={barH} />
            <text className="chart-label" x={x + barW / 2} y={chartH + 14}>{d.label}</text>
            {d.value > 0 && (
              <text className="chart-label" x={x + barW / 2} y={chartH - barH - 4} style={{ fontSize: 10 }}>
                {d.value}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function LineChart({ data, width = 320, height = 140 }) {
  if (data.length < 2) return null;
  const max = Math.max(...data.map((d) => d.value), 1);
  const chartH = height - 30;
  const padX = 25;
  const stepX = (width - padX * 2) / (data.length - 1);

  const points = data.map((d, i) => ({
    x: padX + i * stepX,
    y: 10 + (chartH - 10) * (1 - d.value / max),
  }));

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");

  return (
    <svg width={width} height={height} className="chart-container">
      <line className="chart-grid" x1={padX} y1={chartH} x2={width - padX} y2={chartH} />
      <path className="chart-line" d={pathD} />
      {points.map((p, i) => (
        <g key={i}>
          <circle className="chart-dot" cx={p.x} cy={p.y} r={4} />
          <text className="chart-label" x={p.x} y={chartH + 14}>{data[i].label}</text>
        </g>
      ))}
    </svg>
  );
}

export function DonutChart({ value, max, label, size = 100 }) {
  const pct = max > 0 ? Math.min(1, value / max) : 0;
  const r = (size - 20) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct);

  return (
    <svg width={size} height={size + 20} style={{ display: "block", margin: "0 auto" }}>
      <circle className="donut-ring" cx={size / 2} cy={size / 2} r={r} />
      <circle
        className="donut-segment"
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="var(--accent)"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text className="donut-text" x={size / 2} y={size / 2}>
        {Math.round(pct * 100)}%
      </text>
      <text className="donut-label" x={size / 2} y={size + 12}>
        {label}
      </text>
    </svg>
  );
}
