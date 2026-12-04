import { useState } from 'react';

/**
 * Segmented donut drawn with strokes — no chart library, no layout thrash.
 * Hover state is a single string so re-renders stay cheap.
 */
export default function Donut({ items, total, caption = 'Open findings', size = 172 }) {
  const [active, setActive] = useState(null);
  const stroke = 15;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const sum = items.reduce((accumulator, item) => accumulator + item.value, 0);

  const lengths = items.map((item) => (sum > 0 ? (item.value / sum) * circumference : 0));
  const segments = items.map((item, index) => ({
    ...item,
    length: lengths[index],
    offset: lengths.slice(0, index).reduce((total, value) => total + value, 0),
  }));

  return (
    <div className="donut">
      <div className="donut__viz" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label={`${total ?? sum} ${caption.toLowerCase()} by severity`}>
          <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
            {segments.map((segment) => (
              <circle
                key={segment.key}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={active === segment.key ? stroke + 4 : stroke}
                strokeDasharray={`${segment.length} ${circumference - segment.length}`}
                strokeDashoffset={-segment.offset}
                style={{ transition: 'stroke-width .15s ease' }}
                onPointerEnter={() => setActive(segment.key)}
                onPointerLeave={() => setActive(null)}
              />
            ))}
          </g>
        </svg>
        <div className="donut__center">
          <strong>{total ?? sum}</strong>
          <span>{caption}</span>
        </div>
      </div>

      <ul className="legend">
        {segments.map((segment) => (
          <li
            key={segment.key}
            className={active === segment.key ? 'is-active' : undefined}
            onPointerEnter={() => setActive(segment.key)}
            onPointerLeave={() => setActive(null)}
          >
            <span className="legend__dot" style={{ background: segment.color }} />
            <span className="legend__label">{segment.label}</span>
            <span className="legend__value">{segment.value}</span>
            <span className="legend__pct">{sum > 0 ? Math.round((segment.value / sum) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
