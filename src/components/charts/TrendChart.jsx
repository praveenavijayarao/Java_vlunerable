import { memo, useId, useMemo, useRef, useState } from 'react';
import { formatShortDate } from '../../utils/format';

const WIDTH = 760;
const HEIGHT = 220;
const PAD = { top: 16, right: 14, bottom: 24, left: 32 };

function TrendChart({ points, label = 'Risk score' }) {
  const gradientId = useId().replace(/:/g, '');
  const [hovered, setHovered] = useState(null);
  const svgRef = useRef(null);
  const rectRef = useRef(null);

  const geometry = useMemo(() => {
    if (!Array.isArray(points) || points.length < 2) return null;

    const values = points.map((point) => point.value);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const top = Math.ceil((max + 2) / 10) * 10;
    const bottom = Math.max(0, Math.floor((min - 4) / 10) * 10);
    const plotWidth = WIDTH - PAD.left - PAD.right;
    const plotHeight = HEIGHT - PAD.top - PAD.bottom;

    const x = (index) => PAD.left + (plotWidth * index) / (points.length - 1);
    const y = (value) => PAD.top + plotHeight - ((value - bottom) / (top - bottom)) * plotHeight;

    const line = points
      .map((point, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)} ${y(point.value).toFixed(1)}`)
      .join(' ');
    const area = `${line} L${x(points.length - 1).toFixed(1)} ${(PAD.top + plotHeight).toFixed(1)} L${x(0).toFixed(1)} ${(PAD.top + plotHeight).toFixed(1)} Z`;

    const ticks = [0, 0.5, 1].map((ratio) => ({
      y: PAD.top + plotHeight * ratio,
      value: Math.round(top - (top - bottom) * ratio),
    }));

    return { x, y, line, area, ticks, plotWidth, top, bottom };
  }, [points]);

  if (!geometry || points.length < 2) return null;

  const active = hovered === null ? null : points[hovered];
  const last = points[points.length - 1];

  const handlePointerMove = (event) => {
    const svg = svgRef.current;
    if (!svg) return;

    if (!rectRef.current) rectRef.current = svg.getBoundingClientRect();
    const ratio = (event.clientX - rectRef.current.left) / rectRef.current.width;
    const rawIndex = Math.round(((ratio * WIDTH - PAD.left) / geometry.plotWidth) * (points.length - 1));
    const index = Math.min(points.length - 1, Math.max(0, rawIndex));

    setHovered((current) => (current === index ? current : index));
  };

  const handlePointerLeave = () => {
    rectRef.current = null;
    setHovered(null);
  };

  return (
    <div className="chart" onPointerLeave={handlePointerLeave}>
      <svg
        ref={svgRef}
        className="chart__svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${label}: ${points[0].value} on ${formatShortDate(points[0].date)} to ${last.value} on ${formatShortDate(last.date)}`}
        onPointerMove={handlePointerMove}
      >
        <defs>
          <linearGradient id={`trend-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.32" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {geometry.ticks.map((tick) => (
          <g key={tick.y}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={tick.y} y2={tick.y} className="chart__grid" />
            <text x={PAD.left - 8} y={tick.y + 3.2} textAnchor="end" className="chart__axis">
              {tick.value}
            </text>
          </g>
        ))}

        <path d={geometry.area} fill={`url(#trend-${gradientId})`} />
        <path d={geometry.line} className="chart__line" />

        <circle cx={geometry.x(points.length - 1)} cy={geometry.y(last.value)} r="3" className="chart__dot" />

        {active ? (
          <>
            <line x1={geometry.x(hovered)} x2={geometry.x(hovered)} y1={PAD.top} y2={HEIGHT - PAD.bottom} className="chart__cursor" />
            <circle cx={geometry.x(hovered)} cy={geometry.y(active.value)} r="4.2" className="chart__dot" />
          </>
        ) : null}

        <text x={PAD.left} y={HEIGHT - 5} className="chart__axis">
          {formatShortDate(points[0].date)}
        </text>
        <text x={WIDTH / 2} y={HEIGHT - 5} textAnchor="middle" className="chart__axis">
          {formatShortDate(points[Math.floor(points.length / 2)].date)}
        </text>
        <text x={WIDTH - PAD.right} y={HEIGHT - 5} textAnchor="end" className="chart__axis">
          {formatShortDate(last.date)}
        </text>
      </svg>

      {active ? (
        <div className="chart__tip" style={{ left: `${(geometry.x(hovered) / WIDTH) * 100}%` }}>
          <span>{formatShortDate(active.date)}</span>
          <strong>{active.value}</strong>
        </div>
      ) : null}
    </div>
  );
}

export default memo(TrendChart);

export function Sparkline({ values, stroke = 'var(--accent)' }) {
  const path = useMemo(() => {
    if (!Array.isArray(values) || values.length < 2) return '';

    const max = Math.max(...values);
    const min = Math.min(...values);
    const span = max - min || 1;

    return values
      .map((value, index) => {
        const x = (index / (values.length - 1)) * 108;
        const y = 29 - ((value - min) / span) * 24;
        return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [values]);

  return (
    <svg className="spark" viewBox="0 0 108 32" preserveAspectRatio="none" aria-hidden="true">
      <path
        d={path}
        fill="none"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
