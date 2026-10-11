function ActivityChart() {
  type Point = { x: number; y: number };

  const points: Point[] = [
    { x: 10, y: 65 },
    { x: 100, y: 30 },
    { x: 200, y: 90 },
    { x: 290, y:4 }, 
  ];

  function smoothPath(pts: Point[]): string {
    let d = `M ${pts[0].x} ${pts[0].y}`;

    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] ?? pts[i];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2] ?? p2;

      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = p1.y + (p2.y - p0.y) / 6;

      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
    }

    return d;
  }

  const linePath = smoothPath(points);
  const last = points[points.length - 1];

  const areaPath = `${linePath} L ${last.x} 80 L ${points[0].x} 80 Z`;

  return (
    <svg
      className="h-full w-full overflow-visible [--chart-line:#4f46e5] [--chart-point:#ffffff] dark:[--chart-line:#818cf8] dark:[--chart-point:#1e293b]"
      viewBox="0 0 300 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--chart-line)" stopOpacity="0.15" />
          <stop offset="100%" stopColor="var(--chart-line)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path d={areaPath} fill="url(#chartGradient)" />

      <path
        d={linePath}
        stroke="var(--chart-line)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {points.map((p, i) => {
        const isLast = i === points.length - 1;

        return (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={isLast ? 4.5 : 3.5}
            fill={isLast ? "var(--chart-line)" : "var(--chart-point)"}
            stroke={isLast ? "var(--chart-point)" : "var(--chart-line)"}
            strokeWidth="2"
          />
        );
      })}
    </svg>
  );
}

export default ActivityChart;